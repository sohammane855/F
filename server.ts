import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, setDoc, deleteDoc, getDoc } from "firebase/firestore";
import fs from "fs";
import { db as pgDb } from "./src/db/index.ts";
import { devices as pgDevices, tickets as pgTickets, auditLogs as pgAuditLogs } from "./src/db/schema.ts";
import { requireAuth } from "./src/middleware/auth.ts";
import { eq, ne, and, desc, asc } from "drizzle-orm";

const __filename = typeof import.meta !== "undefined" && import.meta.url
  ? fileURLToPath(import.meta.url)
  : "";
const __dirname = __filename ? path.dirname(__filename) : "";

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  console.log(`[Request Log] ${req.method} ${req.url}`);
  next();
});

const PORT = 3000;

// Initialize Firebase
let db: any = null;
try {
  const firebaseConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(firebaseConfigPath)) {
    const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, "utf8"));
    const firebaseApp = initializeApp(firebaseConfig);
    db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);
    console.log("Firebase successfully initialized with project:", firebaseConfig.projectId);
  } else {
    console.warn("firebase-applet-config.json not found. Running in simulation mode.");
  }
} catch (error) {
  console.error("Error initializing Firebase:", error);
}

// Lazy initialize Gemini AI with error handling
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI features will run in high-fidelity simulation mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Enterprise-Grade In-Memory Database (initialized with realistic network nodes)
interface Device {
  id: string;
  name: string;
  type: "Router" | "Switch" | "Server" | "NVR" | "DVR" | "IP Camera";
  ip: string;
  mac: string;
  status: "Online" | "Offline" | "Warning";
  ping: number; // ms
  packetLoss: number; // %
  latency: number; // ms
  bandwidth: string; // Mbps (rx/tx)
  brand: string;
  model: string;
  vlan: string;
  dns: string;
  gateway: string;
  firmware: string;
  lastBackup: string;
  cpu?: number;
  ram?: number;
  storage?: string;
  rtspUrl?: string;
  channels?: string;
}

interface AuditLog {
  id: string;
  timestamp: string;
  category: "Security" | "Network" | "Automation" | "Repair";
  user: string;
  message: string;
  status: "Success" | "Failed" | "Info";
}

interface Ticket {
  id: string;
  title: string;
  device: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: "Open" | "In Progress" | "Resolved";
  assignedTechnician: string;
  createdTime: string;
}

let companies = [
  { id: "c1", name: "Metro Retail Networks", branches: 4, devices: 28 },
  { id: "c2", name: "Apex Manufacturing", branches: 2, devices: 45 },
  { id: "c3", name: "Guardian Logistics", branches: 3, devices: 19 }
];

let branches = [
  { id: "b1", companyId: "c1", name: "Main Headquarters", city: "Mumbai", zone: "West" },
  { id: "b2", companyId: "c1", name: "Central Warehouse", city: "Pune", zone: "West" },
  { id: "b3", companyId: "c1", name: "Downcity Mall Branch", city: "Bangalore", zone: "South" },
  { id: "b4", companyId: "c2", name: "Factory Floor A", city: "Chennai", zone: "South" }
];

const initialDevices: Device[] = [
  { id: "d1", name: "Edge Router Gateway", type: "Router", ip: "192.168.1.1", mac: "00:1A:2B:3C:4D:5E", status: "Online", ping: 2, packetLoss: 0, latency: 2, bandwidth: "450/410", brand: "Cisco", model: "ISR4331", vlan: "VLAN 1 (Default)", dns: "8.8.8.8, 1.1.1.1", gateway: "10.0.0.1", firmware: "v16.12.4", lastBackup: "2026-06-25 04:00" },
  { id: "d2", name: "Core Switch 24P", type: "Switch", ip: "192.168.1.2", mac: "00:1A:2B:3C:4D:5F", status: "Online", ping: 3, packetLoss: 0, latency: 3, bandwidth: "940/920", brand: "Ubiquiti", model: "USW-Pro-24", vlan: "VLAN 10, VLAN 20", dns: "8.8.8.8", gateway: "192.168.1.1", firmware: "v6.5.59", lastBackup: "2026-06-24 12:30" },
  { id: "d3", name: "Enterprise App Server", type: "Server", ip: "192.168.1.10", mac: "00:15:5D:01:14:02", status: "Online", ping: 1, packetLoss: 0, latency: 1, bandwidth: "810/850", brand: "Dell", model: "PowerEdge R740", vlan: "VLAN 10 (Data)", dns: "1.1.1.1", gateway: "192.168.1.1", firmware: "BIOS 2.11.2", lastBackup: "2026-06-25 22:00", cpu: 34, ram: 58, storage: "1.2TB/4.0TB SSD" },
  { id: "d4", name: "Main CCTV NVR", type: "NVR", ip: "192.168.1.50", mac: "00:2B:3C:4D:5E:6F", status: "Online", ping: 8, packetLoss: 0.1, latency: 8, bandwidth: "120/150", brand: "Hikvision", model: "DS-7732NI-I4", vlan: "VLAN 30 (CCTV)", dns: "8.8.8.8", gateway: "192.168.1.1", firmware: "v4.40.015", lastBackup: "2026-06-25 01:00", channels: "14 / 16 Channels Active" },
  { id: "d5", name: "Back Office DVR", type: "DVR", ip: "192.168.1.60", mac: "00:2B:3C:4D:5E:70", status: "Warning", ping: 14, packetLoss: 1.5, latency: 15, bandwidth: "45/30", brand: "Dahua", model: "XVR5108HS-X", vlan: "VLAN 30 (CCTV)", dns: "8.8.8.8", gateway: "192.168.1.1", firmware: "v4.001", lastBackup: "2026-06-20 03:15", channels: "6 / 8 Channels Active" },
  { id: "d6", name: "Lobby Dome Camera", type: "IP Camera", ip: "192.168.1.101", mac: "A1:B2:C3:D4:E5:F6", status: "Online", ping: 12, packetLoss: 0, latency: 12, bandwidth: "4.2/0.1", brand: "Axis", model: "M3057-PLVE", vlan: "VLAN 30 (CCTV)", dns: "8.8.8.8", gateway: "192.168.1.1", firmware: "v9.80.1", lastBackup: "2026-06-18 10:00", rtspUrl: "rtsp://admin:pass@192.168.1.101:554/stream1" },
  { id: "d7", name: "Parking PTZ Camera", type: "IP Camera", ip: "192.168.1.102", mac: "A1:B2:C3:D4:E5:F7", status: "Offline", ping: -1, packetLoss: 100, latency: 0, bandwidth: "0.0/0.0", brand: "Hikvision", model: "DS-2DE4425", vlan: "VLAN 30 (CCTV)", dns: "8.8.8.8", gateway: "192.168.1.1", firmware: "v5.6.15", lastBackup: "2026-06-15 09:00", rtspUrl: "rtsp://admin:pass@192.168.1.102:554/live" },
  { id: "d8", name: "Server Room Bullet", type: "IP Camera", ip: "192.168.1.103", mac: "A1:B2:C3:D4:E5:F8", status: "Online", ping: 11, packetLoss: 0, latency: 11, bandwidth: "5.1/0.1", brand: "Axis", model: "P1445-LE", vlan: "VLAN 30 (CCTV)", dns: "8.8.8.8", gateway: "192.168.1.1", firmware: "v10.1.0", lastBackup: "2026-06-25 10:15", rtspUrl: "rtsp://admin:pass@192.168.1.103:554/stream1" },
  { id: "d9", name: "Main Gate Dome Cam", type: "IP Camera", ip: "192.168.1.104", mac: "A1:B2:C3:D4:E5:F9", status: "Offline", ping: -1, packetLoss: 100, latency: 0, bandwidth: "0.0/0.0", brand: "Dahua", model: "IPC-HFW2431T", vlan: "VLAN 30 (CCTV)", dns: "8.8.8.8", gateway: "192.168.1.1", firmware: "v2.800", lastBackup: "2026-06-19 14:00", rtspUrl: "rtsp://admin:pass@192.168.1.104:554/cam" },
  { id: "d10", name: "Executive Suite Dome", type: "IP Camera", ip: "192.168.1.105", mac: "A1:B2:C3:D4:E5:FA", status: "Online", ping: 15, packetLoss: 0.2, latency: 15, bandwidth: "3.8/0.1", brand: "Axis", model: "M3065-V", vlan: "VLAN 30 (CCTV)", dns: "8.8.8.8", gateway: "192.168.1.1", firmware: "v9.40.1", lastBackup: "2026-06-22 16:30", rtspUrl: "rtsp://admin:pass@192.168.1.105:554/live" }
];

const initialAuditLogs: AuditLog[] = [
  { id: "log-1", timestamp: "2026-06-26 09:12:05", category: "Security", user: "System", message: "Intrusion protection block list updated.", status: "Success" },
  { id: "log-2", timestamp: "2026-06-26 08:45:10", category: "Network", user: "Admin", message: "DHCP IP Pool Scan initiated.", status: "Success" },
  { id: "log-3", timestamp: "2026-06-26 08:15:33", category: "Automation", user: "AI Engine", message: "Duplicate IP Conflict detected at 192.168.1.104 (Main Gate Dome Cam).", status: "Info" },
  { id: "log-4", timestamp: "2026-06-26 07:30:00", category: "Repair", user: "AI Engine", message: "Auto-reconnect script completed for Server Room Bullet Camera.", status: "Success" }
];

const initialTickets: Ticket[] = [
  { id: "TCK-402", title: "Parking Lot Camera Link Loss", device: "Parking PTZ Camera", priority: "High", status: "Open", assignedTechnician: "Rohan Sharma", createdTime: "2026-06-26 06:12" },
  { id: "TCK-399", title: "Main Gate Dome Camera IP Conflict", device: "Main Gate Dome Cam", priority: "Medium", status: "In Progress", assignedTechnician: "Amit Patel", createdTime: "2026-06-25 18:40" },
  { id: "TCK-395", title: "DVR Overheating / Fan Warning", device: "Back Office DVR", priority: "Low", status: "Open", assignedTechnician: "Sneha Nair", createdTime: "2026-06-25 10:15" }
];

let devices: Device[] = [...initialDevices];
let auditLogs: AuditLog[] = [...initialAuditLogs];
let tickets: Ticket[] = [...initialTickets];

async function seedDatabase() {
  try {
    const existingDevices = await pgDb.select().from(pgDevices).limit(1);
    if (existingDevices.length === 0) {
      console.log("PostgreSQL database is empty. Seeding initial devices...");
      for (const d of initialDevices) {
        await pgDb.insert(pgDevices).values({
          id: d.id,
          name: d.name,
          type: d.type,
          ip: d.ip,
          mac: d.mac,
          status: d.status,
          ping: d.ping,
          packetLoss: d.packetLoss,
          latency: d.latency,
          bandwidth: d.bandwidth,
          brand: d.brand,
          model: d.model,
          vlan: d.vlan,
          dns: d.dns,
          gateway: d.gateway,
          firmware: d.firmware,
          lastBackup: d.lastBackup,
          cpu: d.cpu || null,
          ram: d.ram || null,
          storage: d.storage || null,
          rtspUrl: d.rtspUrl || null,
          channels: d.channels || null,
        });
      }
    }

    const existingTickets = await pgDb.select().from(pgTickets).limit(1);
    if (existingTickets.length === 0) {
      console.log("PostgreSQL tickets table is empty. Seeding initial tickets...");
      for (const t of initialTickets) {
        await pgDb.insert(pgTickets).values(t);
      }
    }

    const existingLogs = await pgDb.select().from(pgAuditLogs).limit(1);
    if (existingLogs.length === 0) {
      console.log("PostgreSQL auditLogs table is empty. Seeding initial audit logs...");
      for (const l of initialAuditLogs) {
        await pgDb.insert(pgAuditLogs).values(l);
      }
    }
    console.log("PostgreSQL database check and seeding completed successfully.");
  } catch (err) {
    console.error("Error checking or seeding PostgreSQL database:", err);
  }
}

async function loadDevices() {
  await seedDatabase();
}

async function loadTickets() {}

async function loadAuditLogs() {}

let technicians = [
  { id: "tech-1", name: "Rohan Sharma", role: "L2 Network Engineer", status: "Active/On-Field", phone: "+91 98765 43210", email: "rohan@uniquemarket.ai" },
  { id: "tech-2", name: "Amit Patel", role: "CCTV/NVR Systems Expert", status: "Active/On-Field", phone: "+91 98765 43211", email: "amit@uniquemarket.ai" },
  { id: "tech-3", name: "Sneha Nair", role: "IT Support Technician", status: "In Office", phone: "+91 98765 43212", email: "sneha@uniquemarket.ai" }
];

let billingHistory = [
  { id: "INV-2026-101", date: "2026-06-20", company: "Metro Retail Networks", amount: 15400, gst: 2772, total: 18172, status: "Paid", package: "Enterprise Quad Guard AI Plan" },
  { id: "INV-2026-102", date: "2026-06-15", company: "Apex Manufacturing", amount: 28000, gst: 5040, total: 33040, status: "Pending", package: "Industrial AI Core Support" }
];

let amcContracts = [
  { id: "AMC-882", company: "Metro Retail Networks", expiryDate: "2027-03-31", coverage: "Full CCTV & Switches + Remote Repair Support", amount: 185000, billingCycle: "Annual" },
  { id: "AMC-812", company: "Apex Manufacturing", expiryDate: "2026-12-15", coverage: "Industrial Server Support & Gateways Monitoring", amount: 320000, billingCycle: "Semi-Annual" }
];

// Helper to push audit log
async function addAuditLog(category: "Security" | "Network" | "Automation" | "Repair", user: string, message: string, status: "Success" | "Failed" | "Info") {
  const timestamp = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '').slice(0, 19);
  const newLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp,
    category,
    user,
    message,
    status
  };
  try {
    await pgDb.insert(pgAuditLogs).values(newLog);
    console.log("Successfully recorded audit log in PostgreSQL:", message);
  } catch (err) {
    console.error("Error writing audit log to PostgreSQL:", err);
  }
}

// REST API Endpoints

// 1. Get stats overview
app.get("/api/dashboard/stats", requireAuth, async (req, res) => {
  try {
    const allDevices = await pgDb.select().from(pgDevices);
    const allTickets = await pgDb.select().from(pgTickets);

    const onlineCount = allDevices.filter(d => d.status === "Online").length;
    const offlineCount = allDevices.filter(d => d.status === "Offline").length;
    const warningCount = allDevices.filter(d => d.status === "Warning").length;
    const totalCount = allDevices.length;

    res.json({
      onlineCount,
      offlineCount,
      warningCount,
      totalCount,
      uptime: "99.85%",
      bandwidthUtilization: "74.2 Gbps / 100 Gbps",
      totalCompanies: companies.length,
      totalBranches: branches.length,
      activeTickets: allTickets.filter(t => t.status !== "Resolved").length,
      techniciansCount: technicians.length
    });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ error: "Failed to fetch stats overview" });
  }
});

// 2. Devices CRUD & Custom Operations
app.get("/api/devices", requireAuth, async (req, res) => {
  try {
    const allDevices = await pgDb.select().from(pgDevices);
    // Stable sorting by ID
    allDevices.sort((a, b) => {
      const numA = parseInt(a.id.replace(/\D/g, "")) || 0;
      const numB = parseInt(b.id.replace(/\D/g, "")) || 0;
      return numA - numB;
    });
    res.json(allDevices);
  } catch (err) {
    console.error("Error fetching devices:", err);
    res.status(500).json({ error: "Failed to fetch devices" });
  }
});

app.put("/api/devices/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const [existing] = await pgDb.select().from(pgDevices).where(eq(pgDevices.id, id));
    if (existing) {
      const updatedFields: any = {
        name: req.body.name !== undefined ? req.body.name : existing.name,
        type: req.body.type !== undefined ? req.body.type : existing.type,
        ip: req.body.ip !== undefined ? req.body.ip : existing.ip,
        mac: req.body.mac !== undefined ? req.body.mac : existing.mac,
        status: req.body.status !== undefined ? req.body.status : existing.status,
        ping: req.body.ping !== undefined ? req.body.ping : existing.ping,
        packetLoss: req.body.packetLoss !== undefined ? req.body.packetLoss : existing.packetLoss,
        latency: req.body.latency !== undefined ? req.body.latency : existing.latency,
        bandwidth: req.body.bandwidth !== undefined ? req.body.bandwidth : existing.bandwidth,
        brand: req.body.brand !== undefined ? req.body.brand : existing.brand,
        model: req.body.model !== undefined ? req.body.model : existing.model,
        vlan: req.body.vlan !== undefined ? req.body.vlan : existing.vlan,
        dns: req.body.dns !== undefined ? req.body.dns : existing.dns,
        gateway: req.body.gateway !== undefined ? req.body.gateway : existing.gateway,
        firmware: req.body.firmware !== undefined ? req.body.firmware : existing.firmware,
        lastBackup: req.body.lastBackup !== undefined ? req.body.lastBackup : existing.lastBackup,
        cpu: req.body.cpu !== undefined ? req.body.cpu : existing.cpu,
        ram: req.body.ram !== undefined ? req.body.ram : existing.ram,
        storage: req.body.storage !== undefined ? req.body.storage : existing.storage,
        rtspUrl: req.body.rtspUrl !== undefined ? req.body.rtspUrl : existing.rtspUrl,
        channels: req.body.channels !== undefined ? req.body.channels : existing.channels,
      };
      await pgDb.update(pgDevices).set(updatedFields).where(eq(pgDevices.id, id));
      await addAuditLog("Network", "Admin", `Device ${updatedFields.name} updated manually`, "Success");
      
      const [device] = await pgDb.select().from(pgDevices).where(eq(pgDevices.id, id));
      res.json(device);
    } else {
      res.status(404).json({ error: "Device not found" });
    }
  } catch (err) {
    console.error("Error updating device:", err);
    res.status(500).json({ error: "Failed to update device" });
  }
});

app.post("/api/devices", requireAuth, async (req, res) => {
  try {
    const newDevice = {
      id: `d${Date.now()}`,
      name: req.body.name || "Unnamed Node",
      type: req.body.type || "IP Camera",
      ip: req.body.ip || "192.168.1.100",
      mac: req.body.mac || "A1:B2:C3:D4:E5:00",
      status: req.body.status || "Online",
      ping: req.body.status === "Offline" ? -1 : 12,
      packetLoss: req.body.status === "Offline" ? 100 : 0,
      latency: req.body.status === "Offline" ? 0 : 12,
      bandwidth: req.body.bandwidth || "5.0/0.1",
      brand: req.body.brand || "Axis",
      model: req.body.model || "Universal Dome",
      vlan: req.body.vlan || "VLAN 30 (CCTV)",
      dns: req.body.dns || "8.8.8.8",
      gateway: req.body.gateway || "192.168.1.1",
      firmware: req.body.firmware || "v1.0.0",
      lastBackup: "Never",
      cpu: req.body.cpu || null,
      ram: req.body.ram || null,
      storage: req.body.storage || null,
      rtspUrl: req.body.rtspUrl || null,
      channels: req.body.channels || null,
    };
    await pgDb.insert(pgDevices).values(newDevice);
    await addAuditLog("Network", "Admin", `Added new device: ${newDevice.name} (${newDevice.ip})`, "Success");
    res.json(newDevice);
  } catch (err) {
    console.error("Error creating device:", err);
    res.status(500).json({ error: "Failed to create device" });
  }
});

// Delete Device
app.delete("/api/devices/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const [device] = await pgDb.select().from(pgDevices).where(eq(pgDevices.id, id));
    if (device) {
      await pgDb.delete(pgDevices).where(eq(pgDevices.id, id));
      await addAuditLog("Network", "Admin", `Deleted device: ${device.name}`, "Success");
      res.json({ success: true, message: `Device ${device.name} removed successfully` });
    } else {
      res.status(404).json({ error: "Device not found" });
    }
  } catch (err) {
    console.error("Error deleting device:", err);
    res.status(500).json({ error: "Failed to delete device" });
  }
});

// AI Features Automation Endpoints
app.post("/api/ai/scan-network", requireAuth, async (req, res) => {
  try {
    await addAuditLog("Automation", "AI Engine", "Auto scanning entire network range 192.168.1.0/24...", "Success");
    
    const allDevices = await pgDb.select().from(pgDevices);
    for (const d of allDevices) {
      if (d.status === "Online") {
        const newPing = Math.floor(Math.random() * 8) + 1;
        await pgDb.update(pgDevices).set({ ping: newPing }).where(eq(pgDevices.id, d.id));
      }
    }

    res.json({
      success: true,
      message: "Auto network scan completed. 254 IPs polled. 8 Live hosts active, 2 issues detected.",
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error("Error running AI scan:", err);
    res.status(500).json({ error: "AI network scan failed" });
  }
});

app.post("/api/ai/resolve-conflict", requireAuth, async (req, res) => {
  try {
    const [mainGate] = await pgDb.select().from(pgDevices).where(eq(pgDevices.id, "d9"));
    if (mainGate) {
      await pgDb.update(pgDevices).set({
        status: "Online",
        ip: "192.168.1.155",
        ping: 15,
        packetLoss: 0,
        latency: 15
      }).where(eq(pgDevices.id, "d9"));
      
      await addAuditLog("Automation", "AI Engine", "Conflict Resolved: Main Gate Dome Cam re-assigned dynamic IP 192.168.1.155 via simulated AI DHCP Engine.", "Success");
      
      // Resolve ticket status if it exists
      await pgDb.update(pgTickets).set({ status: "Resolved" }).where(eq(pgTickets.device, "Main Gate Dome Cam"));

      const [updatedGate] = await pgDb.select().from(pgDevices).where(eq(pgDevices.id, "d9"));
      res.json({
        success: true,
        message: "AI automatically resolved IP Conflict. Re-assigned Main Gate Dome Cam from 192.168.1.104 to 192.168.1.155. Port-switch ARP tables successfully cleared.",
        device: updatedGate
      });
    } else {
      res.status(400).json({ error: "Main Gate camera not found." });
    }
  } catch (err) {
    console.error("Conflict resolution failed:", err);
    res.status(500).json({ error: "Conflict resolution failed" });
  }
});

app.post("/api/ai/reconnect-camera", requireAuth, async (req, res) => {
  try {
    const [parkingPTZ] = await pgDb.select().from(pgDevices).where(eq(pgDevices.id, "d7"));
    if (parkingPTZ) {
      await pgDb.update(pgDevices).set({
        status: "Online",
        ping: 18,
        packetLoss: 0.5,
        latency: 18,
        bandwidth: "8.4/0.2"
      }).where(eq(pgDevices.id, "d7"));

      await addAuditLog("Automation", "AI Engine", "Auto-reconnect triggered: Sent power cycle via PoE switch port 14. Parking PTZ camera online.", "Success");
      
      await pgDb.update(pgTickets).set({ status: "Resolved" }).where(eq(pgTickets.device, "Parking PTZ Camera"));

      const [updatedCamera] = await pgDb.select().from(pgDevices).where(eq(pgDevices.id, "d7"));
      res.json({
        success: true,
        message: "Auto PoE Reconnect successful. Sent soft restart signal over SSH and port power recycled. AXIS/Hikvision API handshake active.",
        device: updatedCamera
      });
    } else {
      res.status(400).json({ error: "Parking PTZ camera not found." });
    }
  } catch (err) {
    console.error("Camera reconnect failed:", err);
    res.status(500).json({ error: "Camera reconnect failed" });
  }
});

app.post("/api/ai/auto-sequence", requireAuth, async (req, res) => {
  try {
    let routerCount = 1;
    let switchCount = 2;
    let serverCount = 10;
    let nvrDvrCount = 50;
    let cameraCount = 100;

    const allDevices = await pgDb.select().from(pgDevices);
    for (const d of allDevices) {
      let nextOctet = 100;
      if (d.type === "Router") {
        nextOctet = routerCount++;
      } else if (d.type === "Switch") {
        nextOctet = switchCount++;
      } else if (d.type === "Server") {
        nextOctet = serverCount++;
      } else if (d.type === "NVR" || d.type === "DVR") {
        nextOctet = nvrDvrCount++;
      } else if (d.type === "IP Camera") {
        nextOctet = cameraCount++;
      }
      
      const newIp = `192.168.1.${nextOctet}`;
      const rtspUrl = d.rtspUrl ? `rtsp://admin:pass@${newIp}:554/stream1` : null;
      await pgDb.update(pgDevices).set({ ip: newIp, rtspUrl }).where(eq(pgDevices.id, d.id));
    }

    await addAuditLog("Automation", "AI Engine", "Auto IP sequence system triggered: Subnets sequentially re-arranged to prevent ARP collisions.", "Success");

    // Auto-resolve IP conflicts tickets
    const allTickets = await pgDb.select().from(pgTickets);
    for (const t of allTickets) {
      if (t.title.toLowerCase().includes("conflict") || t.title.toLowerCase().includes("ip")) {
        await pgDb.update(pgTickets).set({ status: "Resolved" }).where(eq(pgTickets.id, t.id));
      }
    }

    const updatedDevices = await pgDb.select().from(pgDevices);
    res.json({
      success: true,
      message: "AI Automated IP Sequencing complete! Assigned sequential blocks: Routers (.1+), Switches (.2+), Servers (.10+), NVR/DVRs (.50+), and IP Cameras (.100+). Successfully cleared lease overlaps.",
      devices: updatedDevices
    });
  } catch (err) {
    console.error("IP sequencing failed:", err);
    res.status(500).json({ error: "IP auto-sequencing failed" });
  }
});

// Remote repair endpoint
app.post("/api/devices/:id/remote-repair", requireAuth, async (req, res) => {
  const { id } = req.params;
  const { action } = req.body;
  
  try {
    const [dev] = await pgDb.select().from(pgDevices).where(eq(pgDevices.id, id));
    if (!dev) {
      return res.status(404).json({ error: "Device not found" });
    }

    if (action === "restart") {
      await pgDb.update(pgDevices).set({ status: "Online", ping: 5 }).where(eq(pgDevices.id, id));
      await addAuditLog("Repair", "Admin", `Sent remote hardware restart signal to ${dev.name} (${dev.ip})`, "Success");
      return res.json({ success: true, message: `Successfully rebooted ${dev.name}. Network links restored.` });
    }

    if (action === "backup") {
      const timestamp = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '').slice(0, 19);
      await pgDb.update(pgDevices).set({ lastBackup: timestamp }).where(eq(pgDevices.id, id));
      await addAuditLog("Repair", "Admin", `Completed network configuration backup for ${dev.name}`, "Success");
      return res.json({ success: true, message: `Configuration backup successful. Saved as backup-${dev.id}-${Date.now().toString().slice(-4)}.bin`, lastBackup: timestamp });
    }

    if (action === "restore") {
      await addAuditLog("Repair", "Admin", `Restored configuration on ${dev.name} from cloud storage pool`, "Success");
      return res.json({ success: true, message: `Configuration successfully restored on ${dev.name}. Running healthy configuration v1.2-stable.` });
    }

    if (action === "firmware") {
      await pgDb.update(pgDevices).set({ firmware: "v17.1-updated" }).where(eq(pgDevices.id, id));
      await addAuditLog("Repair", "Admin", `Upgraded firmware on ${dev.name} to v17.1-updated`, "Success");
      return res.json({ success: true, message: `Firmware upgrade successfully completed on ${dev.name}. Device running optimal image.`, firmware: "v17.1-updated" });
    }

    res.status(400).json({ error: "Unknown remote repair action" });
  } catch (err) {
    console.error("Remote repair failed:", err);
    res.status(500).json({ error: "Remote repair failed" });
  }
});

// Simulated Command Execution (Ping, Traceroute, DHCP Scan, Port Scanner)
app.post("/api/networking/execute", requireAuth, async (req, res) => {
  const { tool, target } = req.body;
  if (!target) {
    return res.status(400).json({ error: "Target IP or domain is required" });
  }

  await addAuditLog("Network", "Admin", `Executed ${tool} diagnostics on target ${target}`, "Success");

  if (tool === "ping") {
    const success = !target.includes(".254") && !target.includes(".104");
    const pingTime = success ? Math.floor(Math.random() * 20) + 2 : -1;
    const output = success 
      ? `PING ${target} (${target}) 56(84) bytes of data.\n64 bytes from ${target}: icmp_seq=1 ttl=64 time=${pingTime} ms\n64 bytes from ${target}: icmp_seq=2 ttl=64 time=${pingTime + 1} ms\n64 bytes from ${target}: icmp_seq=3 ttl=64 time=${pingTime - 1} ms\n\n--- ${target} ping statistics ---\n3 packets transmitted, 3 received, 0% packet loss, time 2004ms\nrtt min/avg/max/mdev = ${pingTime-1}/${pingTime}/${pingTime+1}/0.78 ms`
      : `PING ${target} (${target}) 56(84) bytes of data.\nFrom ${target} icmp_seq=1 Destination Host Unreachable\nFrom ${target} icmp_seq=2 Destination Host Unreachable\n\n--- ${target} ping statistics ---\n3 packets transmitted, 0 received, 100% packet loss, time 2012ms`;
    return res.json({ success, output });
  }

  if (tool === "traceroute") {
    const output = `traceroute to ${target} (192.168.1.1), 30 hops max, 60 byte packets\n 1  gateway.local (192.168.1.1)  0.342 ms  0.221 ms  0.198 ms\n 2  core-switch.local (192.168.1.2)  1.215 ms  1.109 ms  0.985 ms\n 3  target-node (${target})  3.402 ms  3.291 ms  3.184 ms`;
    return res.json({ success: true, output });
  }

  if (tool === "dhcp") {
    const output = `DHCP packet captured from client ethernet interface:\nDHCPDISCOVER from A1:B2:C3:D4:E5:F6 on port 3\nDHCPOFFER of 192.168.1.151 from 192.168.1.1\nDHCPREQUEST for 192.168.1.151\nDHCPACK to 192.168.1.151 (Lobby Dome Camera) lease time 86400 seconds\n\nResult: 1 Free dynamic IP allocated safely. No conflicts found in current range.`;
    return res.json({ success: true, output });
  }

  if (tool === "portscan") {
    const output = `Starting Nmap 7.92 ( https://nmap.org ) at 2026-06-26 09:25\nNmap scan report for ${target}\nHost is up (0.0042s latency).\nNot shown: 994 closed tcp ports (reset)\nPORT     STATE SERVICE\n22/tcp   open  ssh\n80/tcp   open  http\n443/tcp  open  https\n554/tcp  open  rtsp\n3000/tcp open  ppp\n8000/tcp open  http-alt\n\nNmap done: 1 IP address scanned in 1.45 seconds`;
    return res.json({ success: true, output });
  }

  if (tool === "rtsp") {
    const output = `RTSP STREAM CHECK FOR target ${target}:\nConnecting to rtsp://${target}:554/live ...\nSending OPTIONS request... OK\nResponse: RTSP/1.0 200 OK (Allowed: DESCRIBE, SETUP, PLAY, TEARDOWN)\nSending DESCRIBE request... OK\nSDP configuration payload received (MimeType: video/H264)\nVideo stream status: Healthy. Frame rate 30fps. Bitrate 4096kbps.`;
    return res.json({ success: true, output });
  }

  res.status(400).json({ error: "Unknown diagnostic tool" });
});

// 4. Gemini Root Cause Analysis & Prediction
app.post("/api/ai/root-cause", requireAuth, async (req, res) => {
  const { deviceId, deviceName, issue } = req.body;
  if (!deviceName) {
    return res.status(400).json({ error: "Device parameters are required" });
  }

  const prompt = `Perform an enterprise root cause analysis on the following device issue:
Device ID: ${deviceId || 'N/A'}
Device Name: ${deviceName}
Current Symptom/Status: ${issue || 'Offline'}

Provide a structured, clean technical diagnostic response. The response must include:
1. Root Cause Assessment (Why this usually happens in physical CCTV/IT infrastructure)
2. Immediate AI Automation Action Plan (e.g. DHCP leases, ARP table clear, PoE reboot)
3. Step-by-Step Manual Technician Instructions
4. Future Predictive Failure Risk (How to prevent recurrence)

Keep the formatting clean, professional, markdown-based and descriptive.`;

  try {
    const ai = getGeminiClient();
    if (process.env.GEMINI_API_KEY) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });
      res.json({ analysis: response.text });
    } else {
      // High-fidelity fallback simulated diagnostic
      const simulatedAnalysis = `### AI ROOT CAUSE DIAGNOSTIC REPORT: ${deviceName.toUpperCase()}

**1. Root Cause Assessment:**
The target node is experiencing packet drops and link failure. This behavior is highly characteristic of an **ARP Conflict (Duplicate IP address)** or a **PoE Port Negociation State Error** in Cisco/Ubiquiti infrastructure. 
* Current ping state is dropping 100% of packets, suggesting the MAC table is binding to a duplicate physical port.

**2. Immediate AI Automation Action Plan:**
* Run **AI Auto-Resolve IP Conflict** to purge ARP cache on Switch 192.168.1.2.
* Remotely power-cycle PoE switch port to clear static route locks.
* Assign a new reserved dynamic lease via DHCP option 82.

**3. Step-by-Step Technician Instructions:**
1. Connect via field console and verify physical Link LED.
2. Ensure camera cat-6 cable length does not exceed 90 meters (possible voltage drop).
3. Verify waterproof RJ-45 gland matches standard IP67.

**4. Future Failure Risk Assessment:**
* **Failure Probability:** High (84%) if VLAN segregation is not strictly enforced.
* **Recommendation:** Isolate all CCTV camera payloads into a standalone tagged VLAN 30 to prevent network loops and duplicate IP collisions.`;
      res.json({ analysis: simulatedAnalysis });
    }
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: "AI Diagnostic failed. Running backup fallback simulation." });
  }
});

// 5. Gemini AI Conversational Assistant & Voice Generator
app.post("/api/ai/chat", requireAuth, async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  const systemInstruction = `You are "Unique Market AI Network Engineer", an elite, enterprise-grade AI operations agent specializing in the monitoring, remote repair, and configuration of NVR, DVR, Cisco/Ubiquiti switches, servers, routers, and Axis/Hikvision CCTV cameras.
You speak clearly, objectively, and technically. You know all about subnet masks, DHCP IP conflicts, packet loss, traceroute, gateway routes, RTSP Streams, ONVIF discovery, and automatic remote repair flows.
Reference actual IPs in our mock environment (e.g. Edge Router: 192.168.1.1, Parking Cam: 192.168.1.102, NVR: 192.168.1.50) when answering. Mention that you can execute "Auto Resolve IP Conflict", "Auto PoE Power Cycle", and "Port Scan" directly for the user.`;

  try {
    const ai = getGeminiClient();
    if (process.env.GEMINI_API_KEY) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: message,
        config: {
          systemInstruction,
        }
      });
      res.json({ response: response.text });
    } else {
      // Simulate real conversational response with knowledge of network state
      let answer = "I am ready to assist. How can I help you analyze the corporate infrastructure?";
      const lower = message.toLowerCase();
      if (lower.includes("offline") || lower.includes("device") || lower.includes("parking")) {
        answer = "I currently detect 2 offline nodes: **Parking PTZ Camera (192.168.1.102)** and **Main Gate Dome Cam (192.168.1.104)**. I recommend executing the 'Auto-Resolve IP Conflict' button for the Main Gate Dome, or performing a PoE port power cycle for the Parking camera. Would you like me to dispatch these automation scripts?";
      } else if (lower.includes("ping") || lower.includes("traceroute")) {
        answer = "You can run live simulated Ping, Traceroute, and Nmap Port scans directly from the **Networking Core Diagnostics** panel. Just enter the host IP (e.g., 192.168.1.1) to view standard CLI stdout outputs.";
      } else if (lower.includes("resolve") || lower.includes("fix") || lower.includes("conflict")) {
        answer = "I have full API bindings to clear IP conflicts. Please trigger the **Auto Resolve IP Conflict** action in the Live Dashboard. This clears duplicate leases and assigns a free static lease in the correct VLAN.";
      } else {
        answer = `I have completed a health sweep on your infrastructure. 
* Core Router (192.168.1.1) and Core Switch (192.168.1.2) are operating at peak efficiency (<4ms latency). 
* I recommend checking the **Back Office DVR (192.168.1.60)** which reports a high temperature warning. 
How would you like to handle these remote endpoints?`;
      }
      res.json({ response: answer });
    }
  } catch (error: any) {
    console.error("Gemini Chat error:", error);
    res.status(500).json({ error: "AI Engine connection issue." });
  }
});

// 6. Support Tickets CRUD
app.get("/api/tickets", requireAuth, async (req, res) => {
  try {
    const allTickets = await pgDb.select().from(pgTickets);
    allTickets.sort((a, b) => b.id.localeCompare(a.id));
    res.json(allTickets);
  } catch (err) {
    console.error("Error fetching tickets:", err);
    res.status(500).json({ error: "Failed to fetch tickets" });
  }
});

app.post("/api/tickets", requireAuth, async (req, res) => {
  try {
    const newTicket = {
      id: `TCK-${Math.floor(Math.random() * 500) + 100}`,
      title: req.body.title || "Network Link Interruption",
      device: req.body.device || "Gateway Router",
      priority: req.body.priority || "Medium",
      status: "Open",
      assignedTechnician: req.body.assignedTechnician || "Unassigned",
      createdTime: new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '').slice(0, 16)
    };
    await pgDb.insert(pgTickets).values(newTicket);
    await addAuditLog("Automation", "AI Engine", `Auto-generated ticket ${newTicket.id}: ${newTicket.title}`, "Success");
    res.json(newTicket);
  } catch (err) {
    console.error("Error creating ticket:", err);
    res.status(500).json({ error: "Failed to create ticket" });
  }
});

// GST Invoice & Billing APIs
app.get("/api/billing", requireAuth, (req, res) => {
  res.json({
    billingHistory,
    amcContracts
  });
});

app.post("/api/billing/invoice", requireAuth, async (req, res) => {
  const { company, amount, packageName } = req.body;
  if (!company || !amount) {
    return res.status(400).json({ error: "Company and basic amount are required." });
  }

  const baseAmount = parseFloat(amount);
  const gstAmount = parseFloat((baseAmount * 0.18).toFixed(2)); // Standard 18% GST for IT SaaS
  const totalAmount = baseAmount + gstAmount;

  const newInvoice = {
    id: `INV-2026-${Math.floor(Math.random() * 900) + 100}`,
    date: new Date().toISOString().split('T')[0],
    company,
    amount: baseAmount,
    gst: gstAmount,
    total: totalAmount,
    status: "Paid",
    package: packageName || "Custom AMC AI Service"
  };

  billingHistory.unshift(newInvoice);
  await addAuditLog("Automation", "System", `Generated GST Invoice ${newInvoice.id} for ${company}`, "Success");
  res.json(newInvoice);
});

// 7. Audit logs
app.get("/api/audit-logs", requireAuth, async (req, res) => {
  try {
    const logs = await pgDb.select().from(pgAuditLogs);
    logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    res.json(logs);
  } catch (err) {
    console.error("Error fetching audit logs:", err);
    res.status(500).json({ error: "Failed to fetch audit logs" });
  }
});

// 8. Notifications trigger
app.post("/api/notifications/test", requireAuth, async (req, res) => {
  const { channel, message } = req.body;
  await addAuditLog("Security", "System", `Dispatched notification via ${channel}: "${message}"`, "Success");
  res.json({
    success: true,
    message: `Mock notification delivered successfully over ${channel} gateway link.`
  });
});

// Vite Middleware & static assets
async function startServer() {
  console.log("Loading system configuration data and seeding PostgreSQL database...");
  await loadDevices();

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Unique Market AI Network Engineer server running on http://localhost:${PORT}`);
  });
}

startServer();
