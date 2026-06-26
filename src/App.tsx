/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Activity,
  Cpu,
  Database,
  Network,
  Server,
  Camera,
  Layers,
  Settings,
  Terminal,
  ShieldCheck,
  MessageSquare,
  AlertTriangle,
  RefreshCw,
  Search,
  Plus,
  Trash2,
  FileText,
  User,
  Users,
  Building,
  HelpCircle,
  Play,
  CheckCircle,
  XCircle,
  ArrowRight,
  PhoneCall,
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  Send,
  Volume2,
  Lock,
  Compass,
  MapPin,
  Map,
  Filter,
  Keyboard
} from "lucide-react";

import CommandPalette from "./components/CommandPalette";
import ShortcutsHelpModal from "./components/ShortcutsHelpModal";
import { useAuth } from "./context/AuthContext.tsx";

// Types corresponding to server
interface Device {
  id: string;
  name: string;
  type: "Router" | "Switch" | "Server" | "NVR" | "DVR" | "IP Camera";
  ip: string;
  mac: string;
  status: "Online" | "Offline" | "Warning";
  ping: number;
  packetLoss: number;
  latency: number;
  bandwidth: string;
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

interface Stats {
  onlineCount: number;
  offlineCount: number;
  warningCount: number;
  totalCount: number;
  uptime: string;
  bandwidthUtilization: string;
  totalCompanies: number;
  totalBranches: number;
  activeTickets: number;
  techniciansCount: number;
}

export default function App() {
  const { user, loading, token, loginWithGoogle, logout } = useAuth();

  // Navigation & Tabs
  // Views: 'dashboard' | 'devices' | 'diagnostics' | 'business' | 'security' | 'reports' | 'chat'
  const [activeTab, setActiveTab] = useState<"dashboard" | "devices" | "diagnostics" | "business" | "security" | "reports" | "chat">("dashboard");
  
  // Keyboard Shortcut & Command Palette States
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);
  
  // Security & Audit Logs Filtering States
  const [auditSearch, setAuditSearch] = useState("");
  const [auditStartDate, setAuditStartDate] = useState("");
  const [auditEndDate, setAuditEndDate] = useState("");
  
  // Real-Time States
  const [devices, setDevices] = useState<Device[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [billing, setBilling] = useState<{ billingHistory: any[]; amcContracts: any[] }>({ billingHistory: [], amcContracts: [] });
  const [technicians, setTechnicians] = useState([
    { id: "tech-1", name: "Rohan Sharma", role: "L2 Network Engineer", status: "Active/On-Field", phone: "+91 98765 43210", email: "rohan@uniquemarket.ai" },
    { id: "tech-2", name: "Amit Patel", role: "CCTV/NVR Systems Expert", status: "Active/On-Field", phone: "+91 98765 43211", email: "amit@uniquemarket.ai" },
    { id: "tech-3", name: "Sneha Nair", role: "IT Support Technician", status: "In Office", phone: "+91 98765 43212", email: "sneha@uniquemarket.ai" }
  ]);
  const [selectedCompany, setSelectedCompany] = useState<string>("c1");
  const [selectedBranch, setSelectedBranch] = useState<string>("b1");

  // Selection states & form states
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [isAddingDevice, setIsAddingDevice] = useState(false);
  const [newDevice, setNewDevice] = useState({
    name: "",
    type: "IP Camera" as any,
    ip: "192.168.1.110",
    mac: "00:A0:C9:14:18:23",
    brand: "Axis",
    model: "M1135",
    vlan: "VLAN 30 (CCTV)",
    gateway: "192.168.1.1",
    dns: "8.8.8.8"
  });

  // Diagnostic states
  const [diagTool, setDiagTool] = useState<"ping" | "traceroute" | "dhcp" | "portscan" | "rtsp">("ping");
  const [diagTarget, setDiagTarget] = useState("192.168.1.101");
  const [diagOutput, setDiagOutput] = useState("");
  const [isDiagnosing, setIsDiagnosing] = useState(false);

  // AI Chat & Speech States
  const [chatMessage, setChatMessage] = useState("");
  const [chatLogs, setChatLogs] = useState<{ sender: "user" | "ai"; text: string; timestamp: string }[]>([
    { sender: "ai", text: "Unique Market AI Network Engineer online. Subnets mapped. How can I help you automate CCTV repair, diagnose DHCP conflicts, or inspect your devices today?", timestamp: "Just now" }
  ]);
  const [isChatting, setIsChatting] = useState(false);
  const [isListening, setIsListening] = useState(false); // Voice assistant simulation

  // Root cause states
  const [rcaAnalysis, setRcaAnalysis] = useState<string | null>(null);
  const [rcaTargetDevice, setRcaTargetDevice] = useState<Device | null>(null);
  const [isAnalyzingRca, setIsAnalyzingRca] = useState(false);

  // GST Invoice generation states
  const [billingCompany, setBillingCompany] = useState("Metro Retail Networks");
  const [billingAmount, setBillingAmount] = useState("15000");
  const [billingPackage, setBillingPackage] = useState("Annual AI Enterprise Shield");
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);

  // Ticket creation states
  const [newTicketTitle, setNewTicketTitle] = useState("");
  const [newTicketDevice, setNewTicketDevice] = useState("Parking PTZ Camera");
  const [newTicketPriority, setNewTicketPriority] = useState<"Low" | "Medium" | "High" | "Critical">("High");
  const [assignedTech, setAssignedTech] = useState("Rohan Sharma");

  // Filter device list state
  const [deviceFilter, setDeviceFilter] = useState<string>("All");

  // Global Refresh Timer state for simulated real-time updates
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    const headers = {
      ...(options.headers || {}),
      "Content-Type": "application/json",
    } as Record<string, string>;
    
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    
    return fetch(url, {
      ...options,
      headers,
    });
  };

  // Fetch initial data with individual endpoint guards and retries
  const fetchData = async (retryCount = 0) => {
    let success = true;

    // Helper for safe fetching
    const safeFetch = async <T,>(url: string, fallback: T): Promise<T> => {
      try {
        const res = await fetchWithAuth(url);
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error(`Expected JSON response, but got: ${contentType || "unknown"}`);
        }
        return await res.json();
      } catch (err) {
        console.warn(`[Fetch Warning] Failed to load ${url}:`, err);
        success = false;
        return fallback;
      }
    };

    try {
      const statsData = await safeFetch("/api/dashboard/stats", null);
      if (statsData) setStats(statsData);

      const devData = await safeFetch("/api/devices", null);
      if (devData) setDevices(devData);

      const tckData = await safeFetch("/api/tickets", null);
      if (tckData) setTickets(tckData);

      const logsData = await safeFetch("/api/audit-logs", null);
      if (logsData) setAuditLogs(logsData);

      const billData = await safeFetch("/api/billing", null);
      if (billData) setBilling(billData);

      // If any of the fetches failed (e.g. server starting or proxy restarting), retry with backoff
      if (!success && retryCount < 3) {
        console.log(`[Fetch Retry] Retrying telemetry fetch in ${2000 * (retryCount + 1)}ms...`);
        setTimeout(() => {
          fetchData(retryCount + 1);
        }, 2000 * (retryCount + 1));
      }
    } catch (err) {
      console.error("Error loading server-side initial telemetry", err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  // Set periodic simulator updates
  useEffect(() => {
    if (!autoRefresh || !token) return;
    const interval = setInterval(() => {
      fetchData();
    }, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, [autoRefresh, token]);

  // Show local notifications
  const triggerNotification = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  // Dispatch live notification testing endpoints (SMS, WhatsApp, Telegram, etc)
  const testNotificationChannel = async (channel: "WhatsApp" | "Email" | "SMS" | "Telegram" | "Push") => {
    try {
      const res = await fetchWithAuth("/api/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          message: `[AI WARNING] IP Conflict and packet loss threshold exceeded on tagged VLAN 30.`
        })
      });
      const data = await res.json();
      triggerNotification(`Message routed successfully via ${channel} Gateway!`, "success");
      fetchData();
    } catch (err) {
      triggerNotification("Failed to execute notification routing.", "error");
    }
  };

  // Device Creation
  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetchWithAuth("/api/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newDevice)
      });
      if (res.ok) {
        triggerNotification(`Device "${newDevice.name}" successfully provisioned to branches.`, "success");
        setIsAddingDevice(false);
        fetchData();
      }
    } catch (err) {
      triggerNotification("Provisioning failed", "error");
    }
  };

  // Delete Device
  const handleDeleteDevice = async (id: string) => {
    if (!confirm("Are you sure you want to de-provision this critical network node?")) return;
    try {
      const res = await fetchWithAuth(`/api/devices/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        triggerNotification("Device successfully de-provisioned and wiped from ARP tables.", "info");
        setSelectedDevice(null);
        fetchData();
      }
    } catch (err) {
      triggerNotification("Failed to delete device", "error");
    }
  };

  // AI Actions (IP Conflict resolve, CCTV soft PoE cycle, scan)
  const executeScan = async () => {
    triggerNotification("Auto-Scan Entire Network range initiated...", "info");
    try {
      const res = await fetchWithAuth("/api/ai/scan-network", { method: "POST" });
      const data = await res.json();
      triggerNotification(data.message, "success");
      fetchData();
    } catch (err) {
      triggerNotification("Scan failed", "error");
    }
  };

  const resolveConflict = async () => {
    triggerNotification("AI DHCP Purge in progress...", "info");
    try {
      const res = await fetchWithAuth("/api/ai/resolve-conflict", { method: "POST" });
      const data = await res.json();
      triggerNotification(data.message, "success");
      fetchData();
    } catch (err) {
      triggerNotification("AI resolution failed", "error");
    }
  };

  const reconnectCamera = async () => {
    triggerNotification("Executing remote soft PoE restart loop...", "info");
    try {
      const res = await fetchWithAuth("/api/ai/reconnect-camera", { method: "POST" });
      const data = await res.json();
      triggerNotification(data.message, "success");
      fetchData();
    } catch (err) {
      triggerNotification("Auto-reconnect cycle failed", "error");
    }
  };

  const autoSequenceIPs = async () => {
    triggerNotification("AI Subnet Sequencing algorithm initiated...", "info");
    try {
      const res = await fetchWithAuth("/api/ai/auto-sequence", { method: "POST" });
      const data = await res.json();
      triggerNotification(data.message, "success");
      fetchData();
    } catch (err) {
      triggerNotification("IP auto-sequencing sequence failed.", "error");
    }
  };

  // Diagnostics Execution (Ping, Traceroute, Ports, DHCP)
  const runDiagnostics = async () => {
    setIsDiagnosing(true);
    setDiagOutput("Sending requests to node interface... Loading diagnostics CLI logs...\n");
    try {
      const res = await fetchWithAuth("/api/networking/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: diagTool, target: diagTarget })
      });
      const data = await res.json();
      setDiagOutput(data.output);
    } catch (err) {
      setDiagOutput("Error resolving connection on standard socket. Terminal closed.");
    } finally {
      setIsDiagnosing(false);
      fetchData();
    }
  };

  // AI Root Cause Analysis (Gemini Integration)
  const analyzeDeviceRca = async (dev: Device) => {
    setRcaTargetDevice(dev);
    setIsAnalyzingRca(true);
    setRcaAnalysis("AI Engine analyzing network topology, packet loss statistics, MAC binding history, and syslog entries... Generating response.");
    try {
      const res = await fetchWithAuth("/api/ai/root-cause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId: dev.id,
          deviceName: dev.name,
          issue: dev.status === "Offline" ? "Link Down (No Response to Echo)" : "High Packet Loss or Latency Warning"
        })
      });
      const data = await res.json();
      setRcaAnalysis(data.analysis);
    } catch (err) {
      setRcaAnalysis("Failed to construct AI root-cause analyzer output. Check connection keys.");
    } finally {
      setIsAnalyzingRca(false);
    }
  };

  // Remote Repair Action Commands (Restart, firmware, backup)
  const executeRemoteRepair = async (deviceId: string, action: "restart" | "backup" | "restore" | "firmware") => {
    triggerNotification(`Sending authenticated payload to remote agent: ${action}...`, "info");
    try {
      const res = await fetchWithAuth(`/api/devices/${deviceId}/remote-repair`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      triggerNotification(data.message, "success");
      fetchData();
      if (selectedDevice && selectedDevice.id === deviceId) {
        // update view
        setSelectedDevice(prev => prev ? { ...prev, lastBackup: data.lastBackup || prev.lastBackup, status: "Online" } : null);
      }
    } catch (err) {
      triggerNotification("Remote operation refused by agent endpoint.", "error");
    }
  };

  // Conversational Assistant Handler (Gemini Chat)
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMsg = chatMessage;
    setChatMessage("");
    setChatLogs(prev => [...prev, { sender: "user", text: userMsg, timestamp: new Date().toLocaleTimeString() }]);
    setIsChatting(true);

    try {
      const res = await fetchWithAuth("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg })
      });
      const data = await res.json();
      setChatLogs(prev => [...prev, { sender: "ai", text: data.response, timestamp: new Date().toLocaleTimeString() }]);
    } catch (err) {
      setChatLogs(prev => [...prev, { sender: "ai", text: "I had trouble connecting to my central LLM gateway. Please ensure your GEMINI_API_KEY is correctly set in your environment variables.", timestamp: new Date().toLocaleTimeString() }]);
    } finally {
      setIsChatting(false);
    }
  };

  // Simulated Voice Assistant Speech Trigger
  const startVoiceAssistant = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    setIsListening(true);
    triggerNotification("Voice Assistant Listening... Speak your diagnostic command clearly.", "info");
    
    // Simulate speech detection
    setTimeout(() => {
      setIsListening(false);
      const simulatedVoiceCommand = "Is there any offline camera in our Pune branch?";
      setChatMessage(simulatedVoiceCommand);
      triggerNotification(`Voice Synthesizer: "${simulatedVoiceCommand}" detected.`, "success");
    }, 4000);
  };

  // GST Invoice Maker
  const generateGstInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingInvoice(true);
    try {
      const res = await fetchWithAuth("/api/billing/invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: billingCompany,
          amount: billingAmount,
          packageName: billingPackage
        })
      });
      if (res.ok) {
        triggerNotification(`GST Invoice created & processed successfully.`, "success");
        setBillingAmount("15000");
        fetchData();
      }
    } catch (err) {
      triggerNotification("Failed to generate custom invoice.", "error");
    } finally {
      setIsGeneratingInvoice(false);
    }
  };

  // Manual Ticket Builder
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketTitle.trim()) return;

    try {
      const res = await fetchWithAuth("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTicketTitle,
          device: newTicketDevice,
          priority: newTicketPriority,
          assignedTechnician: assignedTech
        })
      });
      if (res.ok) {
        triggerNotification(`Support ticket generated and dispatched to ${assignedTech}.`, "success");
        setNewTicketTitle("");
        fetchData();
      }
    } catch (err) {
      triggerNotification("Ticket dispatch failed.", "error");
    }
  };

  // Helper filters for devices
  const filteredDevices = devices.filter(d => {
    if (deviceFilter === "All") return true;
    return d.type === deviceFilter;
  });

  // Predefined Action Commands for Command Palette
  const paletteCommands = [
    {
      id: "nav-dashboard",
      name: "Go to Live Dashboard Overview",
      category: "Navigation",
      shortcut: "Alt+1",
      action: () => setActiveTab("dashboard")
    },
    {
      id: "nav-devices",
      name: "Go to Device Fleet & Repair",
      category: "Navigation",
      shortcut: "Alt+2",
      action: () => setActiveTab("devices")
    },
    {
      id: "nav-diagnostics",
      name: "Go to Diagnostics CLI Core",
      category: "Navigation",
      shortcut: "Alt+3",
      action: () => setActiveTab("diagnostics")
    },
    {
      id: "nav-chat",
      name: "Go to AI Assistant Conversational Chat",
      category: "Navigation",
      shortcut: "Alt+4",
      action: () => setActiveTab("chat")
    },
    {
      id: "nav-business",
      name: "Go to AMC, Billing & GST Invoice System",
      category: "Navigation",
      shortcut: "Alt+5",
      action: () => setActiveTab("business")
    },
    {
      id: "nav-reports",
      name: "Go to SaaS Reports & SLA Compilers",
      category: "Navigation",
      shortcut: "Alt+6",
      action: () => setActiveTab("reports")
    },
    {
      id: "nav-security",
      name: "Go to Security Logs & RBAC Keys",
      category: "Navigation",
      shortcut: "Alt+7",
      action: () => setActiveTab("security")
    },
    {
      id: "op-scan",
      name: "Run AI Network Scan range",
      category: "AI Operations",
      shortcut: "Alt+S",
      action: () => executeScan()
    },
    {
      id: "op-conflict",
      name: "AI DHCP Auto-Resolve IP Conflict",
      category: "AI Operations",
      shortcut: "Alt+C",
      action: () => resolveConflict()
    },
    {
      id: "op-reconnect",
      name: "AI Auto soft PoE power cycle",
      category: "AI Operations",
      shortcut: "Alt+P",
      action: () => reconnectCamera()
    },
    {
      id: "op-sequence",
      name: "AI Automated IP Sequencing system",
      category: "AI Operations",
      shortcut: "Alt+I",
      action: () => autoSequenceIPs()
    },
    {
      id: "filter-all",
      name: "Fleet Filter: Show All Devices",
      category: "Fleet Filtering",
      shortcut: "Alt+A",
      action: () => {
        setDeviceFilter("All");
        setActiveTab("devices");
        triggerNotification("Fleet filter set to All Devices", "info");
      }
    },
    {
      id: "filter-camera",
      name: "Fleet Filter: Show IP Cameras",
      category: "Fleet Filtering",
      shortcut: "",
      action: () => {
        setDeviceFilter("IP Camera");
        setActiveTab("devices");
        triggerNotification("Fleet filter set to IP Cameras", "info");
      }
    },
    {
      id: "filter-switch",
      name: "Fleet Filter: Show Switches",
      category: "Fleet Filtering",
      shortcut: "",
      action: () => {
        setDeviceFilter("Switch");
        setActiveTab("devices");
        triggerNotification("Fleet filter set to Switches", "info");
      }
    },
    {
      id: "filter-router",
      name: "Fleet Filter: Show Routers",
      category: "Fleet Filtering",
      shortcut: "",
      action: () => {
        setDeviceFilter("Router");
        setActiveTab("devices");
        triggerNotification("Fleet filter set to Routers", "info");
      }
    },
    {
      id: "filter-server",
      name: "Fleet Filter: Show Servers",
      category: "Fleet Filtering",
      shortcut: "",
      action: () => {
        setDeviceFilter("Server");
        setActiveTab("devices");
        triggerNotification("Fleet filter set to Servers", "info");
      }
    },
    {
      id: "diag-ping",
      name: "Diagnostics: Set Tool to Ping CLI",
      category: "Diagnostics Tool",
      shortcut: "",
      action: () => {
        setDiagTool("ping");
        setActiveTab("diagnostics");
        triggerNotification("Diagnostic tool set to Ping CLI", "info");
      }
    },
    {
      id: "diag-trace",
      name: "Diagnostics: Set Tool to Traceroute CLI",
      category: "Diagnostics Tool",
      shortcut: "",
      action: () => {
        setDiagTool("traceroute");
        setActiveTab("diagnostics");
        triggerNotification("Diagnostic tool set to Traceroute CLI", "info");
      }
    },
    {
      id: "diag-port",
      name: "Diagnostics: Set Tool to Port Scanner",
      category: "Diagnostics Tool",
      shortcut: "",
      action: () => {
        setDiagTool("portscan");
        setActiveTab("diagnostics");
        triggerNotification("Diagnostic tool set to Port Scanner CLI", "info");
      }
    },
    {
      id: "diag-rtsp",
      name: "Diagnostics: Set Tool to RTSP Stream Checker",
      category: "Diagnostics Tool",
      shortcut: "",
      action: () => {
        setDiagTool("rtsp");
        setActiveTab("diagnostics");
        triggerNotification("Diagnostic tool set to RTSP Live check", "info");
      }
    },
    {
      id: "chat-voice",
      name: "AI Assistant: Trigger voice assistant simulation",
      category: "AI Chat Operations",
      shortcut: "Alt+V",
      action: () => {
        setActiveTab("chat");
        startVoiceAssistant();
      }
    },
    {
      id: "chat-clear",
      name: "AI Assistant: Clear Chat logs",
      category: "AI Chat Operations",
      shortcut: "",
      action: () => {
        setChatLogs([
          { sender: "ai", text: "Logs cleared. Unique Market AI Network Engineer online. Subnets mapped. How can I help you?", timestamp: "Just now" }
        ]);
        setActiveTab("chat");
        triggerNotification("AI Assistant chat history cleared", "info");
      }
    }
  ];

  // Hotkey Global Event Listener registration
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Toggle Command Palette with Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
        return;
      }

      // 2. Toggle Shortcuts help with Alt+/ (or Alt+?)
      if (e.altKey && e.key === "/") {
        e.preventDefault();
        setIsShortcutsHelpOpen(prev => !prev);
        return;
      }

      // 3. Escape key to close modals
      if (e.key === "Escape") {
        if (isCommandPaletteOpen) {
          setIsCommandPaletteOpen(false);
          e.preventDefault();
        }
        if (isShortcutsHelpOpen) {
          setIsShortcutsHelpOpen(false);
          e.preventDefault();
        }
        return;
      }

      // 4. Global navigation and operation hotkeys
      if (e.altKey && !isCommandPaletteOpen) {
        // Tab changes: Alt+1 to Alt+7
        if (e.key === "1") { 
          e.preventDefault(); 
          setActiveTab("dashboard"); 
          triggerNotification("Switched to Live Dashboard", "info"); 
        } else if (e.key === "2") { 
          e.preventDefault(); 
          setActiveTab("devices"); 
          triggerNotification("Switched to Device Fleet & Repair", "info"); 
        } else if (e.key === "3") { 
          e.preventDefault(); 
          setActiveTab("diagnostics"); 
          triggerNotification("Switched to Diagnostics CLI Core", "info"); 
        } else if (e.key === "4") { 
          e.preventDefault(); 
          setActiveTab("chat"); 
          triggerNotification("Switched to AI Assistant", "info"); 
        } else if (e.key === "5") { 
          e.preventDefault(); 
          setActiveTab("business"); 
          triggerNotification("Switched to AMC, Billing & GST", "info"); 
        } else if (e.key === "6") { 
          e.preventDefault(); 
          setActiveTab("reports"); 
          triggerNotification("Switched to SaaS Reports", "info"); 
        } else if (e.key === "7") { 
          e.preventDefault(); 
          setActiveTab("security"); 
          triggerNotification("Switched to Security & Audit Logs", "info"); 
        }
        // Operations
        else if (e.key.toLowerCase() === "s") { 
          e.preventDefault(); 
          executeScan(); 
        } else if (e.key.toLowerCase() === "c") { 
          e.preventDefault(); 
          resolveConflict(); 
        } else if (e.key.toLowerCase() === "p") { 
          e.preventDefault(); 
          reconnectCamera(); 
        } else if (e.key.toLowerCase() === "i") { 
          e.preventDefault(); 
          autoSequenceIPs(); 
        } else if (e.key.toLowerCase() === "a") { 
          e.preventDefault(); 
          setDeviceFilter("All"); 
          setActiveTab("devices"); 
          triggerNotification("Filter: Show All Devices", "info"); 
        } else if (e.key.toLowerCase() === "v") { 
          e.preventDefault(); 
          startVoiceAssistant(); 
          setActiveTab("chat"); 
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCommandPaletteOpen, isShortcutsHelpOpen, devices]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-sans">
        <div className="flex flex-col items-center space-y-4 animate-pulse">
          <RefreshCw className="h-8 w-8 text-teal-400 animate-spin" />
          <span className="text-slate-400 text-xs font-mono tracking-widest">SECURE PORTAL LINKING...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center font-sans px-4 select-none relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,184,166,0.06)_0%,transparent_60%)] pointer-events-none" />
        
        <div className="w-full max-w-md bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl rounded-2xl p-8 shadow-2xl relative">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-teal-500 to-transparent" />
          
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="p-4 bg-teal-500/10 rounded-full border border-teal-500/20 text-teal-400">
              <ShieldCheck className="h-10 w-10" />
            </div>
            
            <div className="space-y-1">
              <h1 className="text-lg font-semibold tracking-wider text-slate-100 font-mono uppercase">
                UNIFIED NETWORK COMMAND
              </h1>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-mono">
                Authorised Systems Access Portal
              </p>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Connect to secure Cloud Run and PostgreSQL database instance. Access requires valid credentials.
            </p>

            <button
              onClick={loginWithGoogle}
              className="w-full py-3 px-5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold rounded-xl flex items-center justify-center space-x-3 transition-all duration-200 cursor-pointer shadow-[0_0_15px_rgba(20,184,166,0.15)] hover:shadow-[0_0_20px_rgba(20,184,166,0.3)]"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Access with Enterprise Google ID</span>
            </button>
          </div>
        </div>
        
        <div className="mt-8 flex items-center space-x-2 text-[10px] text-slate-600 font-mono tracking-widest">
          <Database className="h-3 w-3" />
          <span>POSTGRESQL CLOUD SQL • ASIA-SOUTHEAST1</span>
        </div>
      </div>
    );
  }

  return (
    <div id="saas-container" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-950">
      
      {/* 2FA/JWT Security Warning banner / Enterprise Header */}
      <div id="top-security-bar" className="bg-slate-900 border-b border-slate-800 text-xs px-4 py-2 flex justify-between items-center text-slate-400">
        <div className="flex items-center space-x-3">
          <span className="flex items-center text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse mr-1.5" />
            AI DEEP ENGINE SECURE PORT 3000
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline">2FA Encrypted: AES-256-GCM Enabled</span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {user.photoURL && (
              <img src={user.photoURL} alt="" className="h-4 w-4 rounded-full border border-teal-500" />
            )}
            <span className="text-teal-400 font-mono text-[10px] uppercase font-bold">{user.displayName || user.email}</span>
            <span className="text-slate-600">|</span>
            <button onClick={logout} className="text-slate-500 hover:text-rose-400 cursor-pointer font-mono text-[10px] uppercase font-bold">Sign Out</button>
          </div>
          <span className="hidden md:inline">|</span>
          <span className="hidden md:inline">GSTIN Target State: MH-27</span>
        </div>
      </div>

      {/* Global Notification Banner */}
      {notification && (
        <div id="notification-banner" className="fixed top-12 right-4 z-50 animate-bounce shadow-2xl flex items-center p-4 rounded-lg border bg-slate-900 border-teal-500 max-w-md">
          {notification.type === "success" ? (
            <CheckCircle className="h-5 w-5 text-emerald-400 mr-3 shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-400 mr-3 shrink-0" />
          )}
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold">AI System Action</p>
            <p className="text-sm text-slate-200">{notification.message}</p>
          </div>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="flex-1 flex flex-col lg:flex-row">
        
        {/* Left Vertical Navigation Panel */}
        <aside id="side-nav" className="w-full lg:w-64 bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between p-4 shrink-0">
          
          <div className="space-y-6">
            
            {/* Logo Header */}
            <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-800">
              <div className="bg-teal-500 text-slate-950 p-2 rounded-lg">
                <Network className="h-6 w-6 stroke-[2.5]" />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-white leading-none">UNIQUE MARKET</h1>
                <span className="text-[10px] text-teal-400 font-mono font-semibold uppercase tracking-widest">AI Network Engineer</span>
              </div>
            </div>

            {/* Global Search / Command Palette Search bar */}
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-full flex items-center justify-between px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800/80 hover:border-teal-500/50 text-xs text-slate-400 rounded-lg transition group"
            >
              <div className="flex items-center space-x-2">
                <Search className="h-3.5 w-3.5 text-slate-500 group-hover:text-teal-400 transition" />
                <span className="group-hover:text-slate-300 transition">Search commands...</span>
              </div>
              <kbd className="bg-slate-900 text-[9px] px-1.5 py-0.5 rounded text-slate-400 font-mono border border-slate-800 group-hover:text-teal-400 group-hover:border-teal-500/30 transition">Ctrl+K</kbd>
            </button>

            {/* Selection scope */}
            <div className="space-y-2 bg-slate-950/50 p-2.5 rounded-lg border border-slate-800">
              <label className="text-[10px] font-mono text-slate-400 block uppercase">Monitoring Scope</label>
              
              <div className="flex items-center space-x-1">
                <Building className="h-3 w-3 text-slate-500" />
                <select 
                  value={selectedCompany} 
                  onChange={(e) => setSelectedCompany(e.target.value)}
                  className="bg-transparent text-xs text-slate-200 focus:outline-none w-full"
                >
                  <option value="c1" className="bg-slate-900 text-slate-100">Metro Retail Networks</option>
                  <option value="c2" className="bg-slate-900 text-slate-100">Apex Manufacturing</option>
                  <option value="c3" className="bg-slate-900 text-slate-100">Guardian Logistics</option>
                </select>
              </div>

              <div className="flex items-center space-x-1 pt-1.5 border-t border-slate-800">
                <MapPin className="h-3 w-3 text-slate-500" />
                <select 
                  value={selectedBranch} 
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="bg-transparent text-xs text-slate-200 focus:outline-none w-full"
                >
                  <option value="b1" className="bg-slate-900 text-slate-100">Main Headquarters (Mumbai)</option>
                  <option value="b2" className="bg-slate-900 text-slate-100">Pune Logistics Facility</option>
                  <option value="b3" className="bg-slate-900 text-slate-100">Bangalore Mall Hub</option>
                </select>
              </div>
            </div>

            {/* Main Navigation Links */}
            <nav id="nav-links" className="space-y-1">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-xs font-medium transition ${
                  activeTab === "dashboard" ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-500" : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                <Activity className="h-4 w-4" />
                <span>Live Dashboard</span>
              </button>

              <button
                onClick={() => setActiveTab("devices")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-xs font-medium transition ${
                  activeTab === "devices" ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-500" : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                <Server className="h-4 w-4" />
                <span>Device Fleet & Repair</span>
              </button>

              <button
                onClick={() => setActiveTab("diagnostics")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-xs font-medium transition ${
                  activeTab === "diagnostics" ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-500" : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                <Terminal className="h-4 w-4" />
                <span>Diagnostics CLI Core</span>
              </button>

              <button
                onClick={() => setActiveTab("chat")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-xs font-medium transition ${
                  activeTab === "chat" ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-500" : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                <MessageSquare className="h-4 w-4" />
                <span className="flex-1 text-left">AI Assistant</span>
                <span className="bg-teal-500 text-slate-950 text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase animate-pulse">Live</span>
              </button>

              <button
                onClick={() => setActiveTab("business")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-xs font-medium transition ${
                  activeTab === "business" ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-500" : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                <CreditCard className="h-4 w-4" />
                <span>AMC, Billing & GST</span>
              </button>

              <button
                onClick={() => setActiveTab("reports")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-xs font-medium transition ${
                  activeTab === "reports" ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-500" : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                <FileText className="h-4 w-4" />
                <span>SaaS Reports</span>
              </button>

              <button
                onClick={() => setActiveTab("security")}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-xs font-medium transition ${
                  activeTab === "security" ? "bg-teal-500/10 text-teal-400 border-l-2 border-teal-500" : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Security & Audit Logs</span>
              </button>
            </nav>
          </div>

          {/* Quick automation controller and statistics */}
          <div className="pt-4 mt-4 border-t border-slate-800 space-y-3 hidden lg:block text-[11px]">
            <p className="text-slate-400 uppercase font-semibold font-mono tracking-wider">AI Operations</p>
            
            <button 
              onClick={executeScan} 
              className="w-full flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800 text-left hover:border-teal-500 text-slate-300 transition"
            >
              <span>Scan subnet range</span>
              <Play className="h-3 w-3 text-teal-400 fill-teal-400" />
            </button>

            <button 
              onClick={resolveConflict} 
              className="w-full flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800 text-left hover:border-amber-500 text-slate-300 transition"
            >
              <span>Auto-Resolve Conflict</span>
              <AlertTriangle className="h-3 w-3 text-amber-400" />
            </button>

            <button 
              onClick={reconnectCamera} 
              className="w-full flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800 text-left hover:border-emerald-500 text-slate-300 transition"
            >
              <span>Auto soft PoE cycle</span>
              <RefreshCw className="h-3 w-3 text-emerald-400" />
            </button>

            <button 
              onClick={autoSequenceIPs} 
              className="w-full flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800 text-left hover:border-teal-500 text-slate-300 transition animate-pulse-subtle"
            >
              <span>AI Auto IP Sequencing</span>
              <Cpu className="h-3 w-3 text-teal-400" />
            </button>

            <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Auto Update Logs:</span>
                <span className="text-teal-400 font-bold">Enabled</span>
              </div>
              <div className="flex justify-between">
                <span>Cloud Synced:</span>
                <span className="text-emerald-400 font-bold">Healthy</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main id="main-content-area" className="flex-1 bg-slate-950 flex flex-col p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto">
          
          {/* Main Top Statistics Panel */}
          {stats && (
            <div id="stats-ribbon" className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-teal-500/50 transition">
                <span className="text-xs text-slate-400 font-medium">Uptime Guarantee</span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-bold text-teal-400 font-mono">{stats.uptime}</span>
                  <span className="text-[10px] bg-teal-500/10 text-teal-400 px-1 rounded font-semibold font-mono">SLA</span>
                </div>
              </div>

              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-emerald-500/50 transition">
                <span className="text-xs text-slate-400 font-medium">Online Fleet</span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-bold text-emerald-400 font-mono">{stats.onlineCount} / {stats.totalCount}</span>
                  <span className="text-[10px] text-slate-400">Nodes</span>
                </div>
              </div>

              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-rose-500/50 transition">
                <span className="text-xs text-slate-400 font-medium">Warnings & Offline</span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-bold text-rose-500 font-mono">
                    {stats.offlineCount + stats.warningCount}
                  </span>
                  <span className="text-[10px] text-slate-400">Alerts</span>
                </div>
              </div>

              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-amber-500/50 transition">
                <span className="text-xs text-slate-400 font-medium">Subnet Load (rx/tx)</span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-[11px] font-bold text-slate-200 font-mono truncate">{stats.bandwidthUtilization}</span>
                </div>
              </div>

              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-teal-500/50 transition col-span-2 md:col-span-1">
                <span className="text-xs text-slate-400 font-medium">Assigned Technicians</span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-bold text-slate-200 font-mono">{stats.techniciansCount}</span>
                  <span className="text-[10px] text-emerald-400 font-mono font-semibold">Active</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: LIVE DASHBOARD VIEW */}
          {activeTab === "dashboard" && (
            <div id="view-dashboard" className="space-y-6 animate-fade-in">
              
              {/* Main Banner Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. Interactive LIVE Network Topology Map */}
                <div className="lg:col-span-2 bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <h2 className="text-sm font-semibold text-white">Interactive CCTV & Node Network Topology Map</h2>
                        <p className="text-xs text-slate-400">Physical layout and visual packet link route mappings</p>
                      </div>
                      <div className="flex space-x-1.5 text-[10px] font-mono">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">Switch vlan-trunk-30</span>
                        <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded">Subnet 192.168.1.0/24</span>
                      </div>
                    </div>

                    {/* Network Map canvas box with nodes */}
                    <div className="h-72 bg-slate-950 rounded-xl relative border border-slate-800/80 overflow-hidden flex flex-col items-center justify-center">
                      
                      {/* Top physical edge router gateway node */}
                      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 flex flex-col items-center z-10">
                        <div className="h-10 w-10 rounded-full bg-indigo-500 text-slate-950 flex items-center justify-center font-bold shadow-lg border border-indigo-400">
                          <Compass className="h-5 w-5 text-slate-950 animate-spin-slow" />
                        </div>
                        <span className="text-[10px] font-semibold text-indigo-400 mt-1">Edge Router (1.1)</span>
                      </div>

                      {/* Line guides from Router to Core Switch */}
                      <div className="absolute top-14 left-1/2 transform -translate-x-1/2 h-10 w-[2px] bg-gradient-to-b from-indigo-500 to-teal-500" />

                      {/* Core Switch Node */}
                      <div className="absolute top-24 left-1/2 transform -translate-x-1/2 flex flex-col items-center z-10">
                        <div className="h-10 w-10 rounded-full bg-teal-500 text-slate-950 flex items-center justify-center font-bold shadow-lg border border-teal-300">
                          <Layers className="h-5 w-5 text-slate-950" />
                        </div>
                        <span className="text-[10px] font-semibold text-teal-400 mt-1">Core Switch (1.2)</span>
                      </div>

                      {/* Left & Right routing logic cables */}
                      <div className="absolute top-28 left-[25%] right-[25%] h-[2px] bg-slate-800" />
                      <div className="absolute top-28 left-[25%] h-12 w-[2px] bg-slate-800" />
                      <div className="absolute top-28 left-[75%] h-12 w-[2px] bg-slate-800" />
                      <div className="absolute top-28 left-[50%] h-12 w-[2px] bg-slate-800" />

                      {/* Terminal node clusters */}
                      {/* Left Side: Server Room and App Servers */}
                      <div className="absolute top-40 left-[15%] flex flex-col items-center text-center">
                        <div className="h-9 w-9 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center border border-emerald-400 shadow-md">
                          <Server className="h-4.5 w-4.5 text-slate-950" />
                        </div>
                        <span className="text-[9px] font-semibold text-emerald-400 mt-1">App Server (1.10)</span>
                        <span className="text-[8px] text-emerald-300 font-mono">1ms latency</span>
                      </div>

                      {/* Middle: NVR / DVR storage nodes */}
                      <div className="absolute top-40 left-[48%] flex flex-col items-center text-center">
                        <div className="h-9 w-9 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center border border-emerald-400 shadow-md">
                          <Database className="h-4.5 w-4.5 text-slate-950" />
                        </div>
                        <span className="text-[9px] font-semibold text-emerald-400 mt-1">Hikvision NVR (1.50)</span>
                        <span className="text-[8px] text-emerald-300 font-mono">8ms latency</span>
                      </div>

                      {/* Right Side: Camera Clusters */}
                      <div className="absolute top-40 left-[75%] flex flex-col items-center text-center">
                        <div className="h-9 w-9 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center border border-amber-400 shadow-md">
                          <Camera className="h-4.5 w-4.5 text-slate-950" />
                        </div>
                        <span className="text-[9px] font-semibold text-amber-400 mt-1">CCTV VLAN 30 IP Cam</span>
                        <span className="text-[8px] text-amber-300 font-mono">12ms - Port 14</span>
                      </div>

                      {/* Offline & IP Conflict Flags */}
                      <div className="absolute bottom-4 left-6 flex items-center space-x-2 bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-md">
                        <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                        <span className="text-[9px] text-slate-300">Offline Node: **Parking Camera** (1.102)</span>
                      </div>

                      <div className="absolute bottom-4 right-6 flex items-center space-x-2 bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-md">
                        <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                        <span className="text-[9px] text-slate-300">Conflict Node: **Main Gate Dome** (1.104)</span>
                      </div>

                      {/* Map backdrop grid */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] opacity-30 pointer-events-none" />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-800 text-xs">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center text-slate-300">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 mr-1.5" /> Core Systems Ok
                      </span>
                      <span className="flex items-center text-slate-300">
                        <span className="h-2 w-2 rounded-full bg-amber-500 mr-1.5" /> High IP Overhead
                      </span>
                      <span className="flex items-center text-slate-300">
                        <span className="h-2 w-2 rounded-full bg-rose-500 mr-1.5" /> Hard Link Outage
                      </span>
                    </div>

                    <div className="flex space-x-2">
                      <button onClick={executeScan} className="bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs px-3 py-1.5 rounded border border-slate-700 font-medium flex items-center space-x-1 transition">
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Force Diagnostic Scan</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. Urgent Network Incidents & Ticket Auto Generator */}
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h2 className="text-sm font-semibold text-white">Incident & Ticketing Desk</h2>
                        <p className="text-xs text-slate-400">AI auto-generated high priority failures</p>
                      </div>
                      <span className="bg-rose-500/10 text-rose-400 text-[10px] font-semibold px-2 py-0.5 rounded border border-rose-500/20">
                        Active Issues
                      </span>
                    </div>

                    <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                      {tickets.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-6">No current outages detected. All nodes reporting stable links.</p>
                      ) : (
                        tickets.map((t) => (
                          <div key={t.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 hover:border-slate-700 transition space-y-2">
                            <div className="flex justify-between items-start">
                              <span className="text-[10px] font-mono text-teal-400 font-semibold uppercase">{t.id}</span>
                              <span className={`text-[9px] font-mono uppercase px-1.5 rounded ${
                                t.priority === "Critical" ? "bg-rose-500/20 text-rose-400" :
                                t.priority === "High" ? "bg-amber-500/20 text-amber-400" : "bg-slate-800 text-slate-300"
                              }`}>
                                {t.priority}
                              </span>
                            </div>
                            
                            <h3 className="text-xs font-semibold text-slate-200">{t.title}</h3>
                            
                            <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-900">
                              <span>Target: <strong>{t.device}</strong></span>
                              <span>Status: <strong className={t.status === "Resolved" ? "text-emerald-400" : "text-amber-400"}>{t.status}</strong></span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Manual Quick Incident Dispatch Form */}
                  <form onSubmit={handleCreateTicket} className="mt-4 pt-4 border-t border-slate-800 space-y-2.5">
                    <p className="text-[10px] uppercase font-mono text-slate-400 font-bold">Dispatch Field Technician</p>
                    <div className="grid grid-cols-2 gap-2">
                      <input 
                        type="text"
                        placeholder="Incident Title (e.g., CCTV Power Failure)"
                        value={newTicketTitle}
                        onChange={(e) => setNewTicketTitle(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-teal-500 col-span-2"
                      />
                      <select 
                        value={newTicketDevice}
                        onChange={(e) => setNewTicketDevice(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none col-span-1"
                      >
                        <option value="Parking PTZ Camera">Parking PTZ Camera</option>
                        <option value="Main Gate Dome Cam">Main Gate Dome Cam</option>
                        <option value="Back Office DVR">Back Office DVR</option>
                        <option value="Enterprise App Server">Enterprise App Server</option>
                      </select>
                      <select 
                        value={assignedTech}
                        onChange={(e) => setAssignedTech(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none col-span-1"
                      >
                        <option value="Rohan Sharma">Rohan Sharma</option>
                        <option value="Amit Patel">Amit Patel</option>
                        <option value="Sneha Nair">Sneha Nair</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full bg-teal-500 text-slate-950 py-1.5 rounded text-xs font-bold hover:bg-teal-400 transition">
                      Log & Send Field Ticket
                    </button>
                  </form>
                </div>
              </div>

              {/* AI Auto-Healing Diagnostic Workspace */}
              <div id="ai-healing-section" className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white flex items-center space-x-2">
                      <Cpu className="h-4.5 w-4.5 text-teal-400 animate-pulse" />
                      <span>AI Predictive Self-Healing Workspace</span>
                    </h2>
                    <p className="text-xs text-slate-400">Automated CCTV power cycle triggers and intelligent duplicate IP mitigation hooks</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={resolveConflict} className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 px-3 py-1.5 rounded text-xs font-semibold transition flex items-center space-x-1.5">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin-slow" />
                      <span>Trigger Auto-Resolve Conflict</span>
                    </button>
                    <button onClick={reconnectCamera} className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded text-xs font-semibold transition flex items-center space-x-1.5">
                      <Play className="h-3.5 w-3.5" />
                      <span>Auto PoE Soft Cycle</span>
                    </button>
                    <button onClick={autoSequenceIPs} className="bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 px-3 py-1.5 rounded text-xs font-semibold transition flex items-center space-x-1.5 animate-pulse-subtle">
                      <Cpu className="h-3.5 w-3.5" />
                      <span>AI Auto-Sequence IPs</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Health Check Item */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-semibold text-slate-200">ONVIF Camera Probe</h3>
                      <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.2 rounded">Passed</span>
                    </div>
                    <p className="text-xs text-slate-400">Successfully scanned 14 connected IP cams. Verified H.264 high-profile stream attributes.</p>
                  </div>

                  {/* Health Check Item */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-semibold text-slate-200">IP Conflict Monitor</h3>
                      <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.2 rounded">1 Conflict</span>
                    </div>
                    <p className="text-xs text-slate-400">Duplicate hardware binding found on 192.168.1.104. Recommended operation: AI dynamic IP lease cycle.</p>
                  </div>

                  {/* Health Check Item */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 col-span-1 md:col-span-2 lg:col-span-1">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-semibold text-slate-200">PoE Voltage Check</h3>
                      <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.2 rounded">Optimal</span>
                    </div>
                    <p className="text-xs text-slate-400">Ubiquiti EdgeSwitch reporting steady 48V power over all active CCTV branches. Temperature 42°C.</p>
                  </div>
                </div>
              </div>

              {/* Alert Logs Terminal (Quick View) */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Real-Time Audit & Syslog Stream</h2>
                    <p className="text-xs text-slate-400">Decrypted audit trails of administrative and automated API adjustments</p>
                  </div>
                  <span className="text-[10px] font-mono bg-slate-950 text-slate-400 border border-slate-800 px-2 py-0.5 rounded">
                    Level: INFO
                  </span>
                </div>

                <div className="bg-slate-950 rounded-xl p-4 font-mono text-[11px] text-slate-300 space-y-2.5 max-h-48 overflow-y-auto border border-slate-800/60 shadow-inner">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-1 border-b border-slate-900/60 last:border-0">
                      <div className="flex items-start sm:items-center space-x-2">
                        <span className="text-slate-500">{log.timestamp}</span>
                        <span className={`px-1 rounded text-[10px] font-bold ${
                          log.category === "Security" ? "bg-red-500/10 text-red-400" :
                          log.category === "Network" ? "bg-blue-500/10 text-blue-400" : "bg-purple-500/10 text-purple-400"
                        }`}>{log.category}</span>
                        <span className="text-slate-200">{log.message}</span>
                      </div>
                      <span className={`text-[10px] font-semibold ${
                        log.status === "Success" ? "text-emerald-400" : "text-amber-400"
                      }`}>{log.status}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: DEVICE FLEET & REPAIR VIEW */}
          {activeTab === "devices" && (
            <div id="view-devices" className="space-y-6 animate-fade-in">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Global Infrastructure Fleet Directory</h2>
                  <p className="text-xs text-slate-400">Monitor and execute remote hardware firmware upgrades, configuration backups, and PoE soft power resets</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  {/* Category Filter */}
                  <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
                    {["All", "Router", "Switch", "Server", "NVR", "DVR", "IP Camera"].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setDeviceFilter(cat)}
                        className={`px-2 py-1 text-xs rounded transition-colors ${
                          deviceFilter === cat ? "bg-teal-500 text-slate-950 font-semibold" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setIsAddingDevice(!isAddingDevice)}
                    className="bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded flex items-center space-x-1.5 transition"
                  >
                    <Plus className="h-4 w-4 stroke-[2.5]" />
                    <span>Provision Node</span>
                  </button>

                  <button
                    onClick={autoSequenceIPs}
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 text-teal-400 text-xs font-semibold px-3 py-1.5 rounded flex items-center space-x-1.5 transition animate-pulse-subtle"
                  >
                    <Cpu className="h-4 w-4" />
                    <span>AI Auto-Sequence IPs</span>
                  </button>
                </div>
              </div>

              {/* Add Device form drop-down */}
              {isAddingDevice && (
                <form onSubmit={handleAddDevice} className="bg-slate-900 p-5 rounded-2xl border border-slate-700 space-y-4 max-w-2xl animate-fade-in">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-semibold text-teal-400">Provision New Network Node</h3>
                    <button type="button" onClick={() => setIsAddingDevice(false)} className="text-slate-400 hover:text-white text-xs">Cancel</button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Friendly Name</label>
                      <input 
                        type="text" 
                        required
                        className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-full"
                        placeholder="e.g. Backdoor Dome Camera"
                        value={newDevice.name}
                        onChange={(e) => setNewDevice(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Device Category Type</label>
                      <select 
                        className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-full"
                        value={newDevice.type}
                        onChange={(e) => setNewDevice(prev => ({ ...prev, type: e.target.value as any }))}
                      >
                        <option value="Router">Router</option>
                        <option value="Switch">Switch</option>
                        <option value="Server">Server</option>
                        <option value="NVR">NVR</option>
                        <option value="DVR">DVR</option>
                        <option value="IP Camera">IP Camera</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Hardware Brand</label>
                      <input 
                        type="text" 
                        className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-full"
                        placeholder="e.g. Axis, Cisco, Dahua"
                        value={newDevice.brand}
                        onChange={(e) => setNewDevice(prev => ({ ...prev, brand: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Model Name</label>
                      <input 
                        type="text" 
                        className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-full"
                        placeholder="e.g. DS-7208"
                        value={newDevice.model}
                        onChange={(e) => setNewDevice(prev => ({ ...prev, model: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">IP Address</label>
                      <input 
                        type="text" 
                        required
                        className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-full"
                        placeholder="e.g. 192.168.1.110"
                        value={newDevice.ip}
                        onChange={(e) => setNewDevice(prev => ({ ...prev, ip: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">MAC Address</label>
                      <input 
                        type="text" 
                        required
                        className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-full"
                        placeholder="e.g. 00:1A:2B:..."
                        value={newDevice.mac}
                        onChange={(e) => setNewDevice(prev => ({ ...prev, mac: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">VLAN Scope</label>
                      <input 
                        type="text" 
                        className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-full"
                        value={newDevice.vlan}
                        onChange={(e) => setNewDevice(prev => ({ ...prev, vlan: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Gateway</label>
                      <input 
                        type="text" 
                        className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-full"
                        value={newDevice.gateway}
                        onChange={(e) => setNewDevice(prev => ({ ...prev, gateway: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">DNS Scope</label>
                      <input 
                        type="text" 
                        className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-teal-500 w-full"
                        value={newDevice.dns}
                        onChange={(e) => setNewDevice(prev => ({ ...prev, dns: e.target.value }))}
                      />
                    </div>
                  </div>

                  <button type="submit" className="bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold px-4 py-2 rounded transition">
                    Finalize Node Provisioning
                  </button>
                </form>
              )}

              {/* Grid of Devices */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {filteredDevices.map((dev) => (
                  <div key={dev.id} className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden hover:border-slate-700 transition flex flex-col justify-between">
                    
                    {/* Header bar of card */}
                    <div className="p-4 bg-slate-950 border-b border-slate-800/80 flex justify-between items-start">
                      <div className="flex items-center space-x-2.5">
                        <div className={`p-2 rounded-lg ${
                          dev.status === "Online" ? "bg-emerald-500/15 text-emerald-400" :
                          dev.status === "Offline" ? "bg-rose-500/15 text-rose-400" : "bg-amber-500/15 text-amber-400"
                        }`}>
                          {dev.type === "IP Camera" ? <Camera className="h-4.5 w-4.5" /> : 
                           dev.type === "Router" ? <Compass className="h-4.5 w-4.5" /> :
                           dev.type === "Server" ? <Server className="h-4.5 w-4.5" /> : <Layers className="h-4.5 w-4.5" />}
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-white line-clamp-1">{dev.name}</h3>
                          <span className="text-[10px] text-slate-400 font-mono">{dev.ip}</span>
                        </div>
                      </div>

                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                        dev.status === "Online" ? "bg-emerald-500/10 text-emerald-400" :
                        dev.status === "Offline" ? "bg-rose-500/10 text-rose-400" : "bg-amber-500/10 text-amber-400"
                      }`}>
                        {dev.status}
                      </span>
                    </div>

                    {/* Specifications Body */}
                    <div className="p-4 space-y-3 flex-1 text-xs text-slate-300">
                      
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">MAC Addr</span>
                          <span className="text-slate-300 truncate block">{dev.mac}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">VLAN ID</span>
                          <span className="text-slate-300 truncate block">{dev.vlan}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Brand/Model</span>
                          <span className="text-slate-300 truncate block">{dev.brand} {dev.model}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Firmware</span>
                          <span className="text-slate-300 truncate block">{dev.firmware}</span>
                        </div>
                      </div>

                      {/* Performance indicators */}
                      {dev.status !== "Offline" && (
                        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-900/60 space-y-2">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-400">Ping: <strong>{dev.ping}ms</strong></span>
                            <span className="text-slate-400">Packet Loss: <strong>{dev.packetLoss}%</strong></span>
                            <span className="text-slate-400">Latency: <strong>{dev.latency}ms</strong></span>
                          </div>

                          <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                            <div className="bg-teal-500 h-1 rounded-full" style={{ width: `${100 - (dev.packetLoss * 10)}%` }} />
                          </div>

                          {dev.rtspUrl && (
                            <p className="text-[10px] text-teal-400 font-mono truncate">RTSP: {dev.rtspUrl}</p>
                          )}

                          {dev.cpu !== undefined && (
                            <div className="flex justify-between items-center text-[9px] pt-1 text-slate-400">
                              <span>CPU: {dev.cpu}%</span>
                              <span>RAM: {dev.ram}%</span>
                              <span>Disk: {dev.storage}</span>
                            </div>
                          )}
                        </div>
                      )}

                      {dev.status === "Offline" && (
                        <div className="bg-red-500/5 p-2.5 rounded-xl border border-red-500/10 flex items-center space-x-2 text-rose-400 text-[11px]">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          <span>Link Outage detected. No echo reply on standard ping headers.</span>
                        </div>
                      )}
                    </div>

                    {/* Operational Actions */}
                    <div className="p-4 bg-slate-950 border-t border-slate-800/60 flex items-center justify-between gap-1">
                      
                      <button 
                        onClick={() => analyzeDeviceRca(dev)}
                        className="bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/25 text-[11px] px-2.5 py-1.5 rounded transition font-medium"
                      >
                        AI Root Cause
                      </button>

                      <div className="flex items-center space-x-1">
                        <button 
                          title="Backup Configuration" 
                          onClick={() => executeRemoteRepair(dev.id, "backup")}
                          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 p-1.5 rounded text-slate-400 hover:text-white text-xs transition"
                        >
                          Backup
                        </button>
                        <button 
                          title="Soft Reboot" 
                          onClick={() => executeRemoteRepair(dev.id, "restart")}
                          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 p-1.5 rounded text-amber-400 hover:text-amber-300 text-xs transition"
                        >
                          Reboot
                        </button>
                        <button 
                          title="Upgrade Firmware" 
                          onClick={() => executeRemoteRepair(dev.id, "firmware")}
                          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 p-1.5 rounded text-emerald-400 hover:text-emerald-300 text-xs transition"
                        >
                          Firmware
                        </button>
                        <button 
                          title="De-provision Device" 
                          onClick={() => handleDeleteDevice(dev.id)}
                          className="bg-slate-900 hover:bg-slate-800 border border-slate-800 p-1.5 rounded text-rose-500 hover:text-rose-400 text-xs transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                    </div>

                  </div>
                ))}

              </div>

              {/* Root Cause AI Analysis Modal/Section */}
              {rcaTargetDevice && (
                <div id="rca-output-area" className="bg-slate-900 p-6 rounded-2xl border border-slate-700 space-y-4 animate-fade-in">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      <Cpu className="h-5 w-5 text-teal-400" />
                      <div>
                        <h3 className="text-sm font-bold text-white">AI Diagnostics & RCA Output: {rcaTargetDevice.name}</h3>
                        <p className="text-xs text-slate-400">Deep topology analysis engine generated via Gemini 3.5-Flash</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setRcaTargetDevice(null)} 
                      className="text-slate-400 hover:text-white text-xs bg-slate-950 px-2 py-1 rounded border border-slate-800"
                    >
                      Clear Report
                    </button>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 font-sans text-xs leading-relaxed text-slate-300 whitespace-pre-wrap">
                    {rcaAnalysis}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 3: DIAGNOSTICS CLI CORE VIEW */}
          {activeTab === "diagnostics" && (
            <div id="view-diagnostics" className="space-y-6 animate-fade-in">
              
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">Networking Diagnostic CLI Suite</h2>
                  <p className="text-xs text-slate-400">Initiate live simulated Ping, Traceroute, DHCP scans, ONVIF camera discovery, and RTSP stream state analysis</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Target IP or Endpoint</label>
                    <input 
                      type="text"
                      className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500 w-full font-mono"
                      value={diagTarget}
                      onChange={(e) => setDiagTarget(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Diagnostic Utility</label>
                    <select 
                      className="bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500 w-full"
                      value={diagTool}
                      onChange={(e) => setDiagTool(e.target.value as any)}
                    >
                      <option value="ping">Ping Out Host (ICMP Echo)</option>
                      <option value="traceroute">Traceroute hops (IP Routes)</option>
                      <option value="dhcp">DHCP Scan Range (IP Pools)</option>
                      <option value="portscan">Nmap Port Scanner (TCP/UDP)</option>
                      <option value="rtsp">RTSP Stream Video Test</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button 
                      onClick={runDiagnostics}
                      disabled={isDiagnosing}
                      className="bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 text-slate-950 text-xs font-bold px-5 py-2.5 rounded transition w-full sm:w-auto flex items-center justify-center space-x-1.5"
                    >
                      {isDiagnosing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-slate-950" />}
                      <span>Execute Diagnostics</span>
                    </button>
                  </div>
                </div>

                {/* Simulated CLI Terminal output */}
                <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 font-mono text-[11px] text-slate-300 relative shadow-inner">
                  <div className="absolute top-2 right-2 flex space-x-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    <span className="h-2 w-2 rounded-full bg-yellow-500" />
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                  </div>
                  <pre className="whitespace-pre-wrap select-text leading-relaxed">
                    {diagOutput || "System ready. Select a diagnostic parameter and target above, then click Execute."}
                  </pre>
                </div>
              </div>

              {/* Notification Testing Center */}
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">Enterprise Notification & Incident Alerting Gateway</h2>
                  <p className="text-xs text-slate-400">Verify direct integrations with critical communication gateways to alert administrators</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <button 
                    onClick={() => testNotificationChannel("WhatsApp")}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-emerald-500 text-center transition space-y-1.5"
                  >
                    <span className="text-xs font-semibold text-emerald-400 block">WhatsApp link</span>
                    <span className="text-[10px] text-slate-400 block font-mono">Status: Connected</span>
                  </button>

                  <button 
                    onClick={() => testNotificationChannel("Telegram")}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-blue-500 text-center transition space-y-1.5"
                  >
                    <span className="text-xs font-semibold text-blue-400 block">Telegram bot</span>
                    <span className="text-[10px] text-slate-400 block font-mono">Status: Enabled</span>
                  </button>

                  <button 
                    onClick={() => testNotificationChannel("SMS")}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-amber-500 text-center transition space-y-1.5"
                  >
                    <span className="text-xs font-semibold text-amber-400 block">SMS Gateway</span>
                    <span className="text-[10px] text-slate-400 block font-mono">Status: Online</span>
                  </button>

                  <button 
                    onClick={() => testNotificationChannel("Email")}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-indigo-500 text-center transition space-y-1.5"
                  >
                    <span className="text-xs font-semibold text-indigo-400 block">SMTP Mailer</span>
                    <span className="text-[10px] text-slate-400 block font-mono">Status: Configured</span>
                  </button>

                  <button 
                    onClick={() => testNotificationChannel("Push")}
                    className="p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-teal-500 text-center transition space-y-1.5 col-span-2 sm:col-span-1"
                  >
                    <span className="text-xs font-semibold text-teal-400 block">Web Push</span>
                    <span className="text-[10px] text-slate-400 block font-mono">Status: Active</span>
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: AI CHAT ASSISTANT VIEW */}
          {activeTab === "chat" && (
            <div id="view-chat" className="space-y-6 animate-fade-in">
              
              <div className="bg-slate-900 rounded-2xl border border-slate-800 flex flex-col h-[500px] overflow-hidden">
                
                {/* Chat Header */}
                <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className="bg-teal-500/10 text-teal-400 p-2 rounded-lg border border-teal-500/20">
                      <Cpu className="h-5 w-5 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white">Unique Market AI Network Support Engineer</h3>
                      <p className="text-[10px] text-slate-400">Ask troubleshooting questions, generate AMC templates, or request manual checklists</p>
                    </div>
                  </div>

                  {/* Voice Assistant Speech Button */}
                  <button 
                    onClick={startVoiceAssistant}
                    className={`p-2 rounded-full transition flex items-center space-x-1.5 ${
                      isListening ? "bg-rose-500 text-white animate-pulse" : "bg-slate-900 hover:bg-slate-800 text-teal-400"
                    }`}
                    title="Speak Command (Voice Assistant)"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span className="text-[10px] font-mono hidden sm:inline">{isListening ? "Listening..." : "Voice Command"}</span>
                  </button>
                </div>

                {/* Chat Log Window */}
                <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/40">
                  {chatLogs.map((log, index) => (
                    <div key={index} className={`flex ${log.sender === "user" ? "justify-end" : "justify-start"} animate-fade-in`}>
                      <div className={`p-3 rounded-2xl max-w-xl text-xs space-y-1.5 ${
                        log.sender === "user" ? "bg-teal-500 text-slate-950 font-medium" : "bg-slate-900 text-slate-100 border border-slate-800/80"
                      }`}>
                        <div className="flex justify-between items-center text-[9px] font-semibold opacity-60">
                          <span>{log.sender === "user" ? "Administrator" : "AI Core Agent"}</span>
                          <span>{log.timestamp}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{log.text}</p>
                      </div>
                    </div>
                  ))}
                  {isChatting && (
                    <div className="flex justify-start">
                      <div className="p-3 rounded-2xl bg-slate-900 text-slate-100 border border-slate-800/80 max-w-xs flex items-center space-x-2">
                        <span className="h-2 w-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="h-2 w-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="h-2 w-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                        <span className="text-[10px] text-slate-400 font-mono">Processing subnet...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Chat Input form */}
                <form onSubmit={handleSendChat} className="p-3 bg-slate-950 border-t border-slate-800 flex items-center space-x-2">
                  <input 
                    type="text" 
                    placeholder="Ask about DHCP failures, Ping diagnostics, NVR firmware backups, or automated camera PoE cycle..."
                    className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none focus:border-teal-500 flex-1 font-mono"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                  />
                  <button type="submit" className="bg-teal-500 hover:bg-teal-400 text-slate-950 p-2.5 rounded-lg transition">
                    <Send className="h-4 w-4" />
                  </button>
                </form>

              </div>

            </div>
          )}

          {/* TAB 5: BUSINESS & CRM VIEW */}
          {activeTab === "business" && (
            <div id="view-business" className="space-y-6 animate-fade-in">
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. Indian GST 18% Invoice generator */}
                <div className="lg:col-span-1 bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h2 className="text-sm font-semibold text-white">GST Automated Billing Gateway</h2>
                        <p className="text-xs text-slate-400">Generate 18% standard SGST/CGST invoices for AMCs</p>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded border border-emerald-500/20">
                        18% GST Enabled
                      </span>
                    </div>

                    <form onSubmit={generateGstInvoice} className="space-y-3 text-xs">
                      <div>
                        <label className="text-slate-400 block mb-1">Company Name</label>
                        <select 
                          className="bg-slate-950 border border-slate-800 rounded p-2 focus:outline-none focus:border-teal-500 w-full"
                          value={billingCompany}
                          onChange={(e) => setBillingCompany(e.target.value)}
                        >
                          <option value="Metro Retail Networks">Metro Retail Networks</option>
                          <option value="Apex Manufacturing">Apex Manufacturing</option>
                          <option value="Guardian Logistics">Guardian Logistics</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-slate-400 block mb-1">Base Price (INR ₹)</label>
                        <input 
                          type="number"
                          className="bg-slate-950 border border-slate-800 rounded p-2 focus:outline-none focus:border-teal-500 w-full font-mono"
                          value={billingAmount}
                          onChange={(e) => setBillingAmount(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="text-slate-400 block mb-1">Associated Tech Package</label>
                        <input 
                          type="text"
                          className="bg-slate-950 border border-slate-800 rounded p-2 focus:outline-none focus:border-teal-500 w-full"
                          value={billingPackage}
                          onChange={(e) => setBillingPackage(e.target.value)}
                        />
                      </div>

                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 font-mono text-[11px] text-slate-400">
                        <div className="flex justify-between">
                          <span>CGST (9%):</span>
                          <span>₹{(parseFloat(billingAmount || "0") * 0.09).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>SGST (9%):</span>
                          <span>₹{(parseFloat(billingAmount || "0") * 0.09).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-slate-100 font-bold border-t border-slate-800 pt-1.5">
                          <span>Grand Total (With GST):</span>
                          <span>₹{(parseFloat(billingAmount || "0") * 1.18).toFixed(2)}</span>
                        </div>
                      </div>

                      <button type="submit" disabled={isGeneratingInvoice} className="w-full bg-teal-500 text-slate-950 py-2 rounded text-xs font-bold hover:bg-teal-400 transition">
                        Generate & Email GST Invoice
                      </button>
                    </form>
                  </div>
                </div>

                {/* 2. Active AMC Contracts Ledger */}
                <div className="lg:col-span-2 bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h2 className="text-sm font-semibold text-white">Annual Maintenance Contract (AMC) Portfolio</h2>
                        <p className="text-xs text-slate-400">Active contracts with SLA coverage timelines and payment status</p>
                      </div>
                    </div>

                    <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                      {billing.amcContracts && billing.amcContracts.map((c: any) => (
                        <div key={c.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                          <div>
                            <span className="text-[10px] font-mono text-teal-400 font-semibold">{c.id}</span>
                            <h3 className="text-xs font-semibold text-white mt-0.5">{c.company}</h3>
                            <p className="text-[10px] text-slate-400 mt-0.5">{c.coverage}</p>
                          </div>
                          
                          <div className="text-right sm:text-right font-mono text-xs">
                            <span className="text-emerald-400 block font-bold">₹{c.amount.toLocaleString("en-IN")}</span>
                            <span className="text-[10px] text-slate-400 block">Expires: {c.expiryDate}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Billing/Invoice History logs */}
                    <div className="mt-5 pt-4 border-t border-slate-800">
                      <h3 className="text-xs font-bold text-white mb-2">Processed Invoices History</h3>
                      <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                        {billing.billingHistory && billing.billingHistory.map((h: any) => (
                          <div key={h.id} className="p-2 bg-slate-950 rounded border border-slate-900 flex justify-between items-center text-[11px] font-mono">
                            <div className="space-y-0.5">
                              <span className="text-slate-400 font-semibold">{h.company}</span>
                              <span className="text-[9px] text-slate-500 block">{h.date} | {h.package}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-white block font-bold">₹{h.total.toLocaleString("en-IN")}</span>
                              <span className="bg-emerald-500/10 text-emerald-400 text-[9px] font-bold px-1 py-0.2 rounded font-mono">Paid</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Technician Deployment Desk */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">Technician Management & Deployment Desk</h2>
                  <p className="text-xs text-slate-400">Dispatch, real-time status and telemetry from on-field systems engineers</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {technicians.map((t) => (
                    <div key={t.id} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 hover:border-slate-700 transition">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-2">
                          <div className="bg-slate-900 p-1.5 rounded text-teal-400">
                            <User className="h-4 w-4" />
                          </div>
                          <div>
                            <h3 className="text-xs font-bold text-white">{t.name}</h3>
                            <span className="text-[9px] text-slate-400 block">{t.role}</span>
                          </div>
                        </div>
                        <span className="bg-emerald-500/10 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded font-mono">
                          {t.status}
                        </span>
                      </div>

                      <div className="text-[11px] space-y-1 font-mono text-slate-400 border-t border-slate-900 pt-2">
                        <p>Phone: <strong>{t.phone}</strong></p>
                        <p>Email: <strong>{t.email}</strong></p>
                      </div>

                      <button 
                        onClick={() => triggerNotification(`Dispatched active task alert page to ${t.name} via SMS.`, "success")}
                        className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 py-1.5 rounded text-xs font-semibold transition flex items-center justify-center space-x-1"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        <span>Dispatch Signal</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: REPORTS VIEW */}
          {activeTab === "reports" && (
            <div id="view-reports" className="space-y-6 animate-fade-in">
              
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Auto-Report Generation Engine</h2>
                    <p className="text-xs text-slate-400">Instantly generate high-fidelity PDF/Markdown summaries for clients, AMC partners and technical field leads</p>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => triggerNotification("Daily Diagnostic Report compiled and saved to cloud storage.", "success")} 
                      className="bg-slate-950 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded text-xs font-semibold text-slate-200 transition"
                    >
                      Compile Daily Report
                    </button>
                    <button 
                      onClick={() => triggerNotification("Weekly AMC Compliance Report compiled.", "success")} 
                      className="bg-slate-950 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded text-xs font-semibold text-slate-200 transition"
                    >
                      Compile Weekly SLA
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Ready Report Download */}
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-teal-400 font-bold uppercase">SLA & AMC</span>
                      <h3 className="text-xs font-semibold text-white">Metro Retail Networks - AMC Audit Q2</h3>
                      <p className="text-[10px] text-slate-400">Verified 28 online physical switches and cameras. Perfect SLA uptime.</p>
                    </div>
                    <button 
                      onClick={() => triggerNotification("Report downloaded to client space.", "success")}
                      className="bg-teal-500 text-slate-950 text-xs font-bold px-2.5 py-1.5 rounded hover:bg-teal-400 transition"
                    >
                      Download
                    </button>
                  </div>

                  {/* Ready Report Download */}
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono text-rose-400 font-bold uppercase">Critical Outage Incident</span>
                      <h3 className="text-xs font-semibold text-white">Apex Manufacturing Outage Root-Cause Analysis</h3>
                      <p className="text-[10px] text-slate-400">Incident report for IP Conflict incident on 192.168.1.104.</p>
                    </div>
                    <button 
                      onClick={() => triggerNotification("Incident report downloaded.", "success")}
                      className="bg-teal-500 text-slate-950 text-xs font-bold px-2.5 py-1.5 rounded hover:bg-teal-400 transition"
                    >
                      Download
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 7: SECURITY & AUDIT VIEW */}
          {activeTab === "security" && (
            <div id="view-security" className="space-y-6 animate-fade-in">
              
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">SaaS Encryption & RBAC Configuration</h2>
                  <p className="text-xs text-slate-400">Manage JSON Web Tokens (JWT), configure multi-factor authentication (MFA/2FA) keys, and explore role schemas</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* JWT/RBAC detail block */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-3">
                    <h3 className="text-xs font-bold text-teal-400 uppercase tracking-wider font-mono">Role-Based Access Control (RBAC)</h3>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between items-center p-2 bg-slate-900 rounded">
                        <span>Super Administrator Scope</span>
                        <span className="bg-teal-500/10 text-teal-400 text-[10px] font-mono font-semibold px-2 py-0.2 rounded border border-teal-500/20">All Ports</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-900 rounded">
                        <span>Technician Panel Scope</span>
                        <span className="bg-blue-500/10 text-blue-400 text-[10px] font-mono font-semibold px-2 py-0.2 rounded border border-blue-500/20">Diagnostics/Repair</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-900 rounded">
                        <span>Customer Portal Scope</span>
                        <span className="bg-purple-500/10 text-purple-400 text-[10px] font-mono font-semibold px-2 py-0.2 rounded border border-purple-500/20">Billing/Tickets Only</span>
                      </div>
                    </div>
                  </div>

                  {/* 2FA block */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-3">
                    <h3 className="text-xs font-bold text-teal-400 uppercase tracking-wider font-mono">Multi-Factor Authenticator (2FA)</h3>
                    <p className="text-xs text-slate-400">Generate temporary one-time password (TOTP) security payloads using standard SHA-256 validation algorithms.</p>
                    
                    <div className="flex items-center space-x-3 bg-slate-900 p-2.5 rounded border border-slate-800">
                      <Lock className="h-5 w-5 text-emerald-400 animate-pulse" />
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase font-mono">Encryption status</span>
                        <span className="text-xs text-slate-200">TOTP Authenticator synchronized with Admin email</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Audit Log Stream */}
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">Full Security Audit Trails</h2>
                  <p className="text-xs text-slate-400">Timestamped operational logs of authenticated web socket and API telemetry triggers</p>
                </div>

                {/* Search & Filter Controls */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Search Keyword</label>
                    <div className="relative">
                      <input 
                        type="text"
                        placeholder="Search by log details, user, category..."
                        className="bg-slate-900 border border-slate-800 rounded p-2 pl-8 text-xs text-slate-100 focus:outline-none focus:border-teal-500 w-full font-mono placeholder-slate-500"
                        value={auditSearch}
                        onChange={(e) => setAuditSearch(e.target.value)}
                      />
                      <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">Start Date</label>
                    <input 
                      type="date"
                      className="bg-slate-900 border border-slate-800 rounded p-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500 w-full font-mono [color-scheme:dark]"
                      value={auditStartDate}
                      onChange={(e) => setAuditStartDate(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-400 uppercase block mb-1">End Date</label>
                    <div className="flex space-x-2">
                      <input 
                        type="date"
                        className="bg-slate-900 border border-slate-800 rounded p-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500 w-full font-mono [color-scheme:dark]"
                        value={auditEndDate}
                        onChange={(e) => setAuditEndDate(e.target.value)}
                      />
                      {(auditSearch || auditStartDate || auditEndDate) && (
                        <button 
                          onClick={() => {
                            setAuditSearch("");
                            setAuditStartDate("");
                            setAuditEndDate("");
                          }}
                          className="px-2.5 bg-slate-800 hover:bg-slate-700 text-[10px] font-mono rounded text-slate-300 transition hover:text-white border border-slate-700"
                          title="Clear all filters"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 font-mono text-xs space-y-2 max-h-[400px] overflow-y-auto">
                  {(() => {
                    const filteredLogs = auditLogs.filter((log) => {
                      const matchesSearch = 
                        log.message.toLowerCase().includes(auditSearch.toLowerCase()) ||
                        log.category.toLowerCase().includes(auditSearch.toLowerCase()) ||
                        log.user.toLowerCase().includes(auditSearch.toLowerCase()) ||
                        log.timestamp.toLowerCase().includes(auditSearch.toLowerCase());

                      const logDateStr = log.timestamp.split(" ")[0]; // "YYYY-MM-DD"
                      
                      let matchesStartDate = true;
                      if (auditStartDate) {
                        matchesStartDate = logDateStr >= auditStartDate;
                      }

                      let matchesEndDate = true;
                      if (auditEndDate) {
                        matchesEndDate = logDateStr <= auditEndDate;
                      }

                      return matchesSearch && matchesStartDate && matchesEndDate;
                    });

                    if (filteredLogs.length === 0) {
                      return (
                        <div className="py-8 text-center text-slate-500 font-sans space-y-1">
                          <p className="text-xs font-semibold">No audit logs match your search criteria</p>
                          <p className="text-[10px]">Try adjusting your search queries or resetting filters.</p>
                        </div>
                      );
                    }

                    return filteredLogs.map((log) => (
                      <div key={log.id} className="p-2.5 border-b border-slate-900 last:border-0 hover:bg-slate-900/40 rounded transition">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-center space-x-2 text-[11px]">
                            <span className="text-slate-500">{log.timestamp}</span>
                            <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                              log.category === "Security" ? "bg-red-500/10 text-red-400" : "bg-purple-500/10 text-purple-400"
                            }`}>{log.category}</span>
                            <span className="text-slate-200">{log.message}</span>
                          </div>
                          <span className="text-teal-400">{log.user}</span>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* Footer Details */}
      <footer id="saas-footer" className="bg-slate-900 border-t border-slate-800 text-xs px-6 py-4 flex flex-col sm:flex-row justify-between items-center text-slate-400 gap-2">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Network className="h-4 w-4 text-teal-400" />
            <span>Unique Market AI Network Engineer SaaS — Production Ready</span>
          </div>
          <span className="hidden md:inline">|</span>
          <button 
            onClick={() => setIsShortcutsHelpOpen(true)}
            className="flex items-center space-x-1 hover:text-teal-400 font-medium transition cursor-pointer"
          >
            <Keyboard className="h-3.5 w-3.5" />
            <span>Shortcuts (Alt+/)</span>
          </button>
        </div>
        <div className="flex items-center space-x-4">
          <span>Enterprise Version 4.2.0-STABLE</span>
          <span>© 2026 Unique Market AI Corp</span>
        </div>
      </footer>

      {/* Keyboard Shortcut and Command Palette Overlays */}
      <CommandPalette 
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        commands={paletteCommands}
      />

      <ShortcutsHelpModal 
        isOpen={isShortcutsHelpOpen}
        onClose={() => setIsShortcutsHelpOpen(false)}
      />

    </div>
  );
}
