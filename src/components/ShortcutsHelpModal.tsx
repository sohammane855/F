import React from "react";
import { X, Keyboard } from "lucide-react";

interface ShortcutsHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ShortcutsHelpModal({ isOpen, onClose }: ShortcutsHelpModalProps) {
  if (!isOpen) return null;

  const shortcutGroups = [
    {
      title: "Global Commands",
      shortcuts: [
        { keys: ["Ctrl", "K"], desc: "Toggle Command Palette Search" },
        { keys: ["Alt", "/"], desc: "Toggle Keyboard Shortcuts Help Guide" },
        { keys: ["Esc"], desc: "Close open dialogues or Command Palette" }
      ]
    },
    {
      title: "Navigation (Tabs)",
      shortcuts: [
        { keys: ["Alt", "1"], desc: "Go to Live Dashboard Overview" },
        { keys: ["Alt", "2"], desc: "Go to Device Fleet & Remote Repair" },
        { keys: ["Alt", "3"], desc: "Go to Diagnostics CLI Terminal" },
        { keys: ["Alt", "4"], desc: "Go to AI Assistant Conversational Chat" },
        { keys: ["Alt", "5"], desc: "Go to AMC, Billing & GST Invoice System" },
        { keys: ["Alt", "6"], desc: "Go to SaaS SLA & PDF Report compiler" },
        { keys: ["Alt", "7"], desc: "Go to Security Logs & RBAC configurations" }
      ]
    },
    {
      title: "AI & Network Operations",
      shortcuts: [
        { keys: ["Alt", "S"], desc: "Trigger Subnet Network Scan range" },
        { keys: ["Alt", "C"], desc: "AI DHCP Auto-Resolve IP Conflict" },
        { keys: ["Alt", "P"], desc: "AI soft PoE loop power cycle" },
        { keys: ["Alt", "I"], desc: "AI Automated IP Subnet Sequencing" },
        { keys: ["Alt", "A"], desc: "Fleet Filter: Show All Devices" },
        { keys: ["Alt", "V"], desc: "Trigger Simulated AI Voice Assistant" }
      ]
    }
  ];

  return (
    <div id="shortcuts-help-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm transition-all duration-200">
      {/* Background click listener */}
      <div className="absolute inset-0" onClick={onClose} />

      <div id="shortcuts-help-modal" className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900">
          <div className="flex items-center space-x-2">
            <Keyboard className="h-5 w-5 text-teal-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Keyboard Shortcut Index</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Shortcuts list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {shortcutGroups.map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="text-[10px] text-teal-400 font-mono font-bold uppercase tracking-widest border-b border-slate-800/80 pb-1">{group.title}</h3>
              <div className="space-y-2">
                {group.shortcuts.map((shortcut) => (
                  <div key={shortcut.desc} className="flex justify-between items-center text-xs">
                    <span className="text-slate-300">{shortcut.desc}</span>
                    <div className="flex items-center space-x-1">
                      {shortcut.keys.map((k, idx) => (
                        <React.Fragment key={k}>
                          <kbd className="bg-slate-950 text-[10px] px-1.5 py-0.5 rounded text-slate-300 font-mono border border-slate-800">
                            {k}
                          </kbd>
                          {idx < shortcut.keys.length - 1 && <span className="text-[10px] text-slate-500 font-mono">+</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 text-[10px] text-slate-500 text-center select-none font-mono">
          Press <kbd className="bg-slate-900 text-slate-300 px-1 rounded border border-slate-800">Esc</kbd> anytime to close this helper
        </div>
      </div>
    </div>
  );
}
