import {
  users,
  clients,
  apiKeys,
  tasks,
  agentLogs,
  tools,
  type User,
  type UpsertUser,
  type Client,
  type InsertClient,
  type ApiKey,
  type InsertApiKey,
  type Task,
  type InsertTask,
  type AgentLog,
  type InsertAgentLog,
  type Tool,
  type InsertTool,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Client operations
  getClient(id: string): Promise<Client | undefined>;
  getClientBySlug(slug: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, data: Partial<InsertClient>): Promise<Client>;
  
  // API Key operations
  getApiKeysByClient(clientId: string): Promise<ApiKey[]>;
  getApiKey(id: string): Promise<ApiKey | undefined>;
  createApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
  updateApiKey(id: string, data: Partial<InsertApiKey>): Promise<ApiKey>;
  deleteApiKey(id: string): Promise<void>;
  
  // Task operations
  getTasksByClient(clientId: string): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, data: Partial<InsertTask>): Promise<Task>;
  
  // Agent Log operations
  getAgentLogsByTask(taskId: string): Promise<AgentLog[]>;
  createAgentLog(log: InsertAgentLog): Promise<AgentLog>;
  updateAgentLog(id: string, data: Partial<InsertAgentLog>): Promise<AgentLog>;
  
  // Tool operations
  getToolsByClient(clientId: string): Promise<Tool[]>;
  getGlobalTools(): Promise<Tool[]>;
  getTool(id: string): Promise<Tool | undefined>;
  createTool(tool: InsertTool): Promise<Tool>;
  updateTool(id: string, data: Partial<InsertTool>): Promise<Tool>;
  deleteTool(id: string): Promise<void>;
  incrementToolUsage(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Client operations
  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async getClientBySlug(slug: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.slug, slug));
    return client;
  }

  async createClient(clientData: InsertClient): Promise<Client> {
    const [client] = await db.insert(clients).values(clientData).returning();
    return client;
  }

  async updateClient(id: string, data: Partial<InsertClient>): Promise<Client> {
    const [client] = await db
      .update(clients)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return client;
  }

  // API Key operations
  async getApiKeysByClient(clientId: string): Promise<ApiKey[]> {
    return await db.select().from(apiKeys).where(eq(apiKeys.clientId, clientId));
  }

  async getApiKey(id: string): Promise<ApiKey | undefined> {
    const [apiKey] = await db.select().from(apiKeys).where(eq(apiKeys.id, id));
    return apiKey;
  }

  async createApiKey(apiKeyData: InsertApiKey): Promise<ApiKey> {
    const [apiKey] = await db.insert(apiKeys).values(apiKeyData).returning();
    return apiKey;
  }

  async updateApiKey(id: string, data: Partial<InsertApiKey>): Promise<ApiKey> {
    const [apiKey] = await db
      .update(apiKeys)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(apiKeys.id, id))
      .returning();
    return apiKey;
  }

  async deleteApiKey(id: string): Promise<void> {
    await db.delete(apiKeys).where(eq(apiKeys.id, id));
  }

  // Task operations
  async getTasksByClient(clientId: string): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.clientId, clientId))
      .orderBy(desc(tasks.createdAt));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async createTask(taskData: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(taskData).returning();
    return task;
  }

  async updateTask(id: string, data: Partial<InsertTask>): Promise<Task> {
    const [task] = await db
      .update(tasks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  // Agent Log operations
  async getAgentLogsByTask(taskId: string): Promise<AgentLog[]> {
    return await db
      .select()
      .from(agentLogs)
      .where(eq(agentLogs.taskId, taskId))
      .orderBy(agentLogs.stepNumber);
  }

  async createAgentLog(logData: InsertAgentLog): Promise<AgentLog> {
    const [log] = await db.insert(agentLogs).values(logData).returning();
    return log;
  }

  async updateAgentLog(id: string, data: Partial<InsertAgentLog>): Promise<AgentLog> {
    const [log] = await db
      .update(agentLogs)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(agentLogs.id, id))
      .returning();
    return log;
  }

  // Tool operations
  async getToolsByClient(clientId: string): Promise<Tool[]> {
    return await db
      .select()
      .from(tools)
      .where(eq(tools.clientId, clientId))
      .orderBy(desc(tools.createdAt));
  }

  async getGlobalTools(): Promise<Tool[]> {
    return await db
      .select()
      .from(tools)
      .where(eq(tools.isGlobal, true))
      .orderBy(desc(tools.usageCount));
  }

  async getTool(id: string): Promise<Tool | undefined> {
    const [tool] = await db.select().from(tools).where(eq(tools.id, id));
    return tool;
  }

  async createTool(toolData: InsertTool): Promise<Tool> {
    const [tool] = await db.insert(tools).values(toolData).returning();
    return tool;
  }

  async updateTool(id: string, data: Partial<InsertTool>): Promise<Tool> {
    const [tool] = await db
      .update(tools)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tools.id, id))
      .returning();
    return tool;
  }

  async deleteTool(id: string): Promise<void> {
    await db.delete(tools).where(eq(tools.id, id));
  }

  async incrementToolUsage(id: string): Promise<void> {
    await db
      .update(tools)
      .set({ usageCount: sql`${tools.usageCount} + 1` })
      .where(eq(tools.id, id));
  }
}

export const storage = new DatabaseStorage();
