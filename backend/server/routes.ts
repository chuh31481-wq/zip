import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./supabaseAuth";
import { encrypt } from "./encryption";
import { 
  insertApiKeySchema, 
  updateApiKeySchema,
  insertTaskSchema,
  updateTaskSchema,
  insertToolSchema,
  updateToolSchema
} from "@shared/schema";
import { z } from "zod";
import { createExecutionPlan, executeStep, generateCode, type AgentUpdate } from "./gemini";
import { apiKeyManager } from "./apiKeyRotation";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);
  
  // Middleware for JSON parsing
  app.use(express.json());


  // Client operations
  app.get('/api/client', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(404).json({ message: "Client not found" });
      }
      const client = await storage.getClient(user.clientId);
      res.json(client);
    } catch (error) {
      console.error("Error fetching client:", error);
      res.status(500).json({ message: "Failed to fetch client" });
    }
  });

  // API Keys routes
  app.get('/api/api-keys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const apiKeys = await storage.getApiKeysByClient(user.clientId);
      const sanitized = apiKeys.map(key => ({
        ...key,
        encryptedKey: '***' // Don't send actual key to frontend
      }));
      res.json(sanitized);
    } catch (error) {
      console.error("Error fetching API keys:", error);
      res.status(500).json({ message: "Failed to fetch API keys" });
    }
  });

  app.post('/api/api-keys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const validation = insertApiKeySchema.parse(req.body);
      const encryptedKey = encrypt(validation.key);
      
      const apiKey = await storage.createApiKey({
        serviceName: validation.serviceName,
        clientId: user.clientId,
        encryptedKey: encryptedKey,
        isConnected: validation.isConnected || false,
      } as any);
      
      res.json({
        ...apiKey,
        encryptedKey: '***'
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request", errors: error.errors });
      }
      console.error("Error creating API key:", error);
      res.status(500).json({ message: "Failed to create API key" });
    }
  });

  app.put('/api/api-keys/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const apiKey = await storage.getApiKey(req.params.id);
      if (!apiKey || apiKey.clientId !== user.clientId) {
        return res.status(404).json({ message: "API key not found" });
      }
      
      const validation = updateApiKeySchema.parse(req.body);
      const updates: any = { ...validation };
      if (validation.key) {
        updates.encryptedKey = encrypt(validation.key);
        delete updates.key;
      }
      
      const updated = await storage.updateApiKey(req.params.id, updates);
      res.json({
        ...updated,
        encryptedKey: '***'
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request", errors: error.errors });
      }
      console.error("Error updating API key:", error);
      res.status(500).json({ message: "Failed to update API key" });
    }
  });

  app.delete('/api/api-keys/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const apiKey = await storage.getApiKey(req.params.id);
      if (!apiKey || apiKey.clientId !== user.clientId) {
        return res.status(404).json({ message: "API key not found" });
      }
      
      await storage.deleteApiKey(req.params.id);
      res.json({ message: "API key deleted successfully" });
    } catch (error) {
      console.error("Error deleting API key:", error);
      res.status(500).json({ message: "Failed to delete API key" });
    }
  });

  // Tasks routes
  app.get('/api/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const tasks = await storage.getTasksByClient(user.clientId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.get('/api/tasks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const task = await storage.getTask(req.params.id);
      if (!task || task.clientId !== user.clientId) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      console.error("Error fetching task:", error);
      res.status(500).json({ message: "Failed to fetch task" });
    }
  });

  app.post('/api/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const validation = insertTaskSchema.omit({ clientId: true, userId: true }).parse(req.body);
      const task = await storage.createTask({
        ...validation,
        clientId: user.clientId,
        userId: userId,
      });
      
      res.json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request", errors: error.errors });
      }
      console.error("Error creating task:", error);
      res.status(500).json({ message: "Failed to create task" });
    }
  });

  app.put('/api/tasks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const task = await storage.getTask(req.params.id);
      if (!task || task.clientId !== user.clientId) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      const validation = updateTaskSchema.parse(req.body);
      const updated = await storage.updateTask(req.params.id, validation);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request", errors: error.errors });
      }
      console.error("Error updating task:", error);
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  // AI Agent routes
  app.post('/api/tasks/:id/analyze', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const task = await storage.getTask(req.params.id);
      if (!task || task.clientId !== user.clientId) {
        return res.status(404).json({ message: "Task not found" });
      }

      // Get available tools for this client
      const [globalTools, privateTools] = await Promise.all([
        storage.getGlobalTools(),
        storage.getToolsByClient(user.clientId),
      ]);
      const availableTools = [...globalTools, ...privateTools].map(t => t.name);

      // Update task status
      await storage.updateTask(req.params.id, { 
        status: 'running' 
      });

      // Create broadcast function for this user
      const broadcast = (httpServer as any).broadcastToUser;
      
      // Create execution plan with CEO agent
      const plan = await createExecutionPlan(
        task.prompt,
        availableTools,
        (update: AgentUpdate) => {
          // Broadcast progress to connected WebSocket clients
          broadcast(userId, {
            type: 'agent_update',
            taskId: task.id,
            update
          });
        }
      );

      // Update task with execution plan stored in result
      const updated = await storage.updateTask(req.params.id, {
        status: 'pending',
        result: { type: 'plan', plan }
      });

      res.json({ task: updated, plan });
    } catch (error) {
      console.error("Error analyzing task:", error);
      
      // Update task status to failed
      await storage.updateTask(req.params.id, { 
        status: 'failed',
        result: { type: 'error', message: error instanceof Error ? error.message : 'Unknown error' }
      });
      
      res.status(500).json({ message: "Failed to analyze task" });
    }
  });

  app.post('/api/tasks/:id/trigger-workflow', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const task = await storage.getTask(req.params.id);
      if (!task || task.clientId !== user.clientId) {
        return res.status(404).json({ message: "Task not found" });
      }

      // Trigger GitHub workflow
      const githubToken = process.env.GITHUB_TOKEN;
      const githubRepo = process.env.GITHUB_REPOSITORY; // format: "owner/repo"
      
      if (!githubToken || !githubRepo) {
        return res.status(500).json({ message: "GitHub integration not configured" });
      }

      try {
        const response = await fetch(
          `https://api.github.com/repos/${githubRepo}/dispatches`,
          {
            method: 'POST',
            headers: {
              'Accept': 'application/vnd.github+json',
              'Authorization': `Bearer ${githubToken}`,
              'X-GitHub-Api-Version': '2022-11-28',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              event_type: 'execute-task',
              client_payload: {
                task_id: task.id,
                prompt: task.prompt,
                client_id: task.clientId,
                user_id: task.userId,
              },
            }),
          }
        );

        if (!response.ok) {
          throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
        }

        await storage.updateTask(req.params.id, {
          status: 'running',
        });

        res.json({ 
          success: true, 
          message: 'GitHub workflow triggered successfully',
          taskId: task.id
        });
      } catch (error) {
        console.error('Error triggering GitHub workflow:', error);
        return res.status(500).json({ 
          message: 'Failed to trigger GitHub workflow',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    } catch (error) {
      console.error("Error in trigger-workflow:", error);
      res.status(500).json({ message: "Failed to trigger workflow" });
    }
  });

  app.post('/api/tasks/:id/execute', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const task = await storage.getTask(req.params.id);
      if (!task || task.clientId !== user.clientId) {
        return res.status(404).json({ message: "Task not found" });
      }

      // Check if task has execution plan
      if (!task.result || typeof task.result !== 'object' || (task.result as any).type !== 'plan') {
        return res.status(400).json({ message: "Task must be analyzed first" });
      }

      // Update task status
      await storage.updateTask(req.params.id, { 
        status: 'running' 
      });

      // Get API keys for this client (only pass service names to LLM, not actual keys)
      const apiKeys = await storage.getApiKeysByClient(user.clientId);
      const availableApiKeys: Record<string, string> = {};
      apiKeys.forEach(key => {
        availableApiKeys[key.serviceName] = key.serviceName; // Only pass service name, not the key
      });

      const plan = (task.result as any).plan;
      const broadcast = (httpServer as any).broadcastToUser;

      // Execute each step sequentially
      const results = [];
      for (const step of plan.steps) {
        const result = await executeStep(
          step,
          {
            clientId: user.clientId,
            taskId: task.id,
            availableApiKeys
          },
          (update: AgentUpdate) => {
            // Broadcast progress
            broadcast(userId, {
              type: 'agent_update',
              taskId: task.id,
              step: step.stepNumber,
              update
            });
          }
        );
        
        results.push(result);
        
        // Stop execution if step failed
        if (!result.success) {
          await storage.updateTask(req.params.id, {
            status: 'failed',
            result: { type: 'execution_error', error: result.error, completedSteps: results }
          });
          
          return res.json({ 
            success: false, 
            error: result.error,
            completedSteps: results 
          });
        }
      }

      // Mark task as completed
      await storage.updateTask(req.params.id, {
        status: 'completed',
        result: { type: 'execution_complete', results }
      });

      res.json({ success: true, results });
    } catch (error) {
      console.error("Error executing task:", error);
      
      await storage.updateTask(req.params.id, { 
        status: 'failed',
        result: { type: 'error', message: error instanceof Error ? error.message : 'Unknown error' }
      });
      
      res.status(500).json({ message: "Failed to execute task" });
    }
  });

  app.post('/api/generate-code', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { specification, language, frameworks, apiKeys } = req.body;
      if (!specification || !language) {
        return res.status(400).json({ message: "Specification and language are required" });
      }

      const result = await generateCode(
        specification,
        language,
        { frameworks, apiKeys },
        (update: AgentUpdate) => {
          const broadcast = (httpServer as any).broadcastToUser;
          broadcast(userId, {
            type: 'code_generation_update',
            update
          });
        }
      );

      res.json(result);
    } catch (error) {
      console.error("Error generating code:", error);
      res.status(500).json({ message: "Failed to generate code" });
    }
  });

  // Tools routes
  app.get('/api/tools', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const [globalTools, privateTools] = await Promise.all([
        storage.getGlobalTools(),
        storage.getToolsByClient(user.clientId),
      ]);
      
      res.json({ globalTools, privateTools });
    } catch (error) {
      console.error("Error fetching tools:", error);
      res.status(500).json({ message: "Failed to fetch tools" });
    }
  });

  app.get('/api/tools/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const tool = await storage.getTool(req.params.id);
      if (!tool) {
        return res.status(404).json({ message: "Tool not found" });
      }
      
      // Check access: global or owned by client
      if (!tool.isGlobal && tool.clientId !== user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      res.json(tool);
    } catch (error) {
      console.error("Error fetching tool:", error);
      res.status(500).json({ message: "Failed to fetch tool" });
    }
  });

  app.post('/api/tools', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const validation = insertToolSchema.omit({ clientId: true }).parse(req.body);
      
      // Only admins can create global tools
      if (validation.isGlobal && user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can create global tools" });
      }
      
      const tool = await storage.createTool({
        ...validation,
        clientId: validation.isGlobal ? null : user.clientId,
      });
      
      res.json(tool);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request", errors: error.errors });
      }
      console.error("Error creating tool:", error);
      res.status(500).json({ message: "Failed to create tool" });
    }
  });

  app.put('/api/tools/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const tool = await storage.getTool(req.params.id);
      if (!tool) {
        return res.status(404).json({ message: "Tool not found" });
      }
      
      // Check permissions
      if (tool.isGlobal && user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can update global tools" });
      }
      if (!tool.isGlobal && tool.clientId !== user.clientId) {
        return res.status(404).json({ message: "Tool not found" });
      }
      
      const validation = updateToolSchema.parse(req.body);
      const updated = await storage.updateTool(req.params.id, validation);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request", errors: error.errors });
      }
      console.error("Error updating tool:", error);
      res.status(500).json({ message: "Failed to update tool" });
    }
  });

  app.delete('/api/tools/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const tool = await storage.getTool(req.params.id);
      if (!tool) {
        return res.status(404).json({ message: "Tool not found" });
      }
      
      // Check permissions
      if (tool.isGlobal && user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can delete global tools" });
      }
      if (!tool.isGlobal && tool.clientId !== user.clientId) {
        return res.status(404).json({ message: "Tool not found" });
      }
      
      await storage.deleteTool(req.params.id);
      res.json({ message: "Tool deleted successfully" });
    } catch (error) {
      console.error("Error deleting tool:", error);
      res.status(500).json({ message: "Failed to delete tool" });
    }
  });

  // API Key Status route (admin only)
  app.get('/api/admin/api-key-status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const status = apiKeyManager.getStatus();
      res.json(status);
    } catch (error) {
      console.error("Error fetching API key status:", error);
      res.status(500).json({ message: "Failed to fetch API key status" });
    }
  });

  // Agent logs routes
  app.get('/api/tasks/:taskId/logs', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user || !user.clientId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const task = await storage.getTask(req.params.taskId);
      if (!task || task.clientId !== user.clientId) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      const logs = await storage.getAgentLogsByTask(req.params.taskId);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching agent logs:", error);
      res.status(500).json({ message: "Failed to fetch agent logs" });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket server for real-time agent progress updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store client connections with their userId
  const clients = new Map<string, Set<WebSocket>>();
  
  wss.on('connection', (ws: WebSocket, req) => {
    let userId: string | null = null;
    
    ws.on('message', async (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Handle authentication
        if (data.type === 'auth' && data.userId) {
          const authUserId = data.userId as string;
          userId = authUserId;
          
          // Verify user exists
          const user = await storage.getUser(authUserId);
          if (!user) {
            ws.send(JSON.stringify({ type: 'error', message: 'Invalid user' }));
            ws.close();
            return;
          }
          
          // Add client to user's connections
          if (!clients.has(authUserId)) {
            clients.set(authUserId, new Set());
          }
          clients.get(authUserId)!.add(ws);
          
          ws.send(JSON.stringify({ type: 'authenticated', userId: authUserId }));
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      if (userId && clients.has(userId)) {
        clients.get(userId)!.delete(ws);
        if (clients.get(userId)!.size === 0) {
          clients.delete(userId);
        }
      }
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });
  
  // Export broadcast function for use in other routes
  (httpServer as any).broadcastToUser = (userId: string, message: any) => {
    if (clients.has(userId)) {
      const userClients = clients.get(userId)!;
      const messageStr = JSON.stringify(message);
      userClients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(messageStr);
        }
      });
    }
  };
  
  return httpServer;
}
