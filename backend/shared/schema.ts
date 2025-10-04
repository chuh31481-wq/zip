import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  clientId: varchar("client_id").references(() => clients.id, { onDelete: "cascade" }),
  role: varchar("role", { enum: ["admin", "member"] }).notNull().default("member"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Clients table for multi-tenant architecture
export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// API Keys table with encryption support
export const apiKeys = pgTable("api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  serviceName: varchar("service_name", { length: 100 }).notNull(),
  encryptedKey: text("encrypted_key").notNull(),
  isConnected: boolean("is_connected").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_api_keys_client_id").on(table.clientId),
  uniqueIndex("idx_api_keys_unique_per_client").on(table.clientId, table.serviceName),
]);

// Task status enum
export const taskStatusEnum = pgEnum("task_status", ["pending", "running", "completed", "failed"]);

// Tasks table
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  prompt: text("prompt").notNull(),
  status: taskStatusEnum("status").notNull().default("pending"),
  executionTime: varchar("execution_time"),
  githubActionUrl: text("github_action_url"),
  result: jsonb("result"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_tasks_client_id").on(table.clientId),
  index("idx_tasks_user_id").on(table.userId),
  index("idx_tasks_status").on(table.status),
]);

// Agent logs for real-time progress tracking
export const agentLogs = pgTable("agent_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  stepNumber: integer("step_number").notNull(),
  stepTitle: text("step_title").notNull(),
  status: varchar("status", { enum: ["pending", "running", "completed", "failed"] }).notNull(),
  logs: text("logs").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_agent_logs_task_id").on(table.taskId),
]);

// Tools table (both global and private)
export const tools = pgTable("tools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").references(() => clients.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isGlobal: boolean("is_global").notNull().default(false),
  code: text("code").notNull(),
  usageCount: integer("usage_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_tools_client_id").on(table.clientId),
  index("idx_tools_is_global").on(table.isGlobal),
]);

// Relations
export const clientsRelations = relations(clients, ({ many }) => ({
  users: many(users),
  apiKeys: many(apiKeys),
  tasks: many(tasks),
  tools: many(tools),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  client: one(clients, {
    fields: [users.clientId],
    references: [clients.id],
  }),
  tasks: many(tasks),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  client: one(clients, {
    fields: [tasks.clientId],
    references: [clients.id],
  }),
  user: one(users, {
    fields: [tasks.userId],
    references: [users.id],
  }),
  agentLogs: many(agentLogs),
}));

export const agentLogsRelations = relations(agentLogs, ({ one }) => ({
  task: one(tasks, {
    fields: [agentLogs.taskId],
    references: [tasks.id],
  }),
}));

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  client: one(clients, {
    fields: [apiKeys.clientId],
    references: [clients.id],
  }),
}));

export const toolsRelations = relations(tools, ({ one }) => ({
  client: one(clients, {
    fields: [tools.clientId],
    references: [clients.id],
  }),
}));

// Zod schemas for validation
export const insertClientSchema = createInsertSchema(clients).omit({ id: true, createdAt: true, updatedAt: true });
export const insertApiKeySchema = createInsertSchema(apiKeys).omit({ id: true, createdAt: true, updatedAt: true, encryptedKey: true }).extend({
  key: z.string().min(1, "API key is required"),
});
export const updateApiKeySchema = z.object({
  serviceName: z.string().min(1).optional(),
  key: z.string().min(1).optional(),
  isConnected: z.boolean().optional(),
});
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true, updatedAt: true });
export const updateTaskSchema = createInsertSchema(tasks).pick({
  title: true,
  prompt: true,
  status: true,
  executionTime: true,
  githubActionUrl: true,
  result: true,
}).partial();
export const insertAgentLogSchema = createInsertSchema(agentLogs).omit({ id: true, createdAt: true, updatedAt: true });
export const insertToolSchema = createInsertSchema(tools).omit({ id: true, createdAt: true, updatedAt: true });
export const updateToolSchema = createInsertSchema(tools).pick({
  name: true,
  description: true,
  code: true,
}).partial();

export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  clientId: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;
export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type AgentLog = typeof agentLogs.$inferSelect;
export type InsertAgentLog = z.infer<typeof insertAgentLogSchema>;
export type Tool = typeof tools.$inferSelect;
export type InsertTool = z.infer<typeof insertToolSchema>;
