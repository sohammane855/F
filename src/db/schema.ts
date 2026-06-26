import { pgTable, text, integer, real, timestamp, serial, varchar } from "drizzle-orm/pg-core";

// Users Table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(), // Firebase Auth UID
  email: text("email").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Devices Table
export const devices = pgTable("devices", {
  id: varchar("id", { length: 128 }).primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  ip: text("ip").notNull(),
  mac: text("mac").notNull(),
  status: text("status").notNull(),
  ping: integer("ping").notNull(),
  packetLoss: real("packet_loss").notNull(),
  latency: integer("latency").notNull(),
  bandwidth: text("bandwidth").notNull(),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  vlan: text("vlan").notNull(),
  dns: text("dns").notNull(),
  gateway: text("gateway").notNull(),
  firmware: text("firmware").notNull(),
  lastBackup: text("last_backup").notNull(),
  cpu: integer("cpu"),
  ram: integer("ram"),
  storage: text("storage"),
  rtspUrl: text("rtsp_url"),
  channels: text("channels"),
});

// Tickets Table
export const tickets = pgTable("tickets", {
  id: varchar("id", { length: 128 }).primaryKey(),
  title: text("title").notNull(),
  device: text("device").notNull(),
  priority: text("priority").notNull(),
  status: text("status").notNull(),
  assignedTechnician: text("assigned_technician").notNull(),
  createdTime: text("created_time").notNull(),
});

// Audit Logs Table
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id", { length: 128 }).primaryKey(),
  timestamp: text("timestamp").notNull(),
  category: text("category").notNull(),
  user: text("user").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull(),
});
