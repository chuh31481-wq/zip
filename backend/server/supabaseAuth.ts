import type { Express, RequestHandler } from "express";
import { createClient } from '@supabase/supabase-js';
import { storage } from "./storage";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.warn("Supabase credentials not provided. Authentication will not work.");
}

const supabase = supabaseUrl && supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null;

async function upsertUser(supabaseUser: any) {
  const user = await storage.upsertUser({
    id: supabaseUser.id,
    email: supabaseUser.email,
    firstName: supabaseUser.user_metadata?.first_name || supabaseUser.user_metadata?.full_name?.split(' ')[0] || null,
    lastName: supabaseUser.user_metadata?.last_name || supabaseUser.user_metadata?.full_name?.split(' ')[1] || null,
    profileImageUrl: supabaseUser.user_metadata?.avatar_url || null,
  });
  
  if (!user.clientId && user.email) {
    const slug = user.email.split('@')[0] + '-' + Date.now();
    const newClient = await storage.createClient({
      name: `${user.firstName || 'User'}'s Organization`,
      slug,
    });
    
    await storage.upsertUser({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
      clientId: newClient.id,
    });
  }
}

export async function setupAuth(app: Express) {
  app.get('/api/auth/user', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (!supabase) {
        return res.status(500).json({ message: "Supabase not configured" });
      }

      const token = authHeader.substring(7);
      const { data: { user: supabaseUser }, error } = await supabase.auth.getUser(token);

      if (error || !supabaseUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      await upsertUser(supabaseUser);
      const user = await storage.getUser(supabaseUser.id);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    res.json({ message: "Logged out successfully" });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!supabase) {
      return res.status(500).json({ message: "Supabase not configured" });
    }

    const token = authHeader.substring(7);
    const { data: { user: supabaseUser }, error } = await supabase.auth.getUser(token);

    if (error || !supabaseUser) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    (req as any).user = {
      claims: {
        sub: supabaseUser.id,
        email: supabaseUser.email,
      }
    };

    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(401).json({ message: "Unauthorized" });
  }
};
