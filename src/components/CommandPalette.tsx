import React, { useState, useEffect, useRef } from "react";
import { Search, CornerDownLeft, Sparkles, Terminal, ShieldCheck, MessageSquare, CreditCard, FileText, Server, Activity, ArrowRight, Filter } from "lucide-react";

interface CommandItem {
  id: string;
  name: string;
  category: string;
  shortcut: string;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands: CommandItem[];
}

export default function CommandPalette({ isOpen, onClose, commands }: CommandPaletteProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Auto focus input when opened
  useEffect(() => {
    if (isOpen) {
      setSearchQuery("");
      setSelectedIndex(0);
      // Small timeout to guarantee DOM is ready
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Filter commands
  const filteredCommands = commands.filter((cmd) => {
    const search = searchQuery.toLowerCase();
    return (
      cmd.name.toLowerCase().includes(search) ||
      cmd.category.toLowerCase().includes(search)
    );
  });

  // Handle keyboard navigation within the modal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredCommands.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
          onClose();
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  // Scroll active item into view
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.children[selectedIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  // Icon mapping helper
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Navigation":
        return <ArrowRight className="h-4 w-4 text-teal-400" />;
      case "AI Operations":
        return <Sparkles className="h-4 w-4 text-amber-400" />;
      case "Fleet Filtering":
        return <Filter className="h-4 w-4 text-emerald-400" />;
      case "Diagnostics Tool":
        return <Terminal className="h-4 w-4 text-indigo-400" />;
      case "AI Chat Operations":
        return <MessageSquare className="h-4 w-4 text-pink-400" />;
      default:
        return <Activity className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <div id="command-palette-overlay" className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/75 backdrop-blur-sm transition-all duration-200">
      {/* Background click listener */}
      <div className="absolute inset-0" onClick={onClose} />

      <div id="command-palette-modal" className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[60vh] animate-fade-in">
        {/* Search Input Section */}
        <div className="flex items-center space-x-3 px-4 py-3.5 border-b border-slate-800">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-0"
            placeholder="Type a command or action... (e.g. 'scan', 'chat', 'devices')"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
          />
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded font-mono font-semibold uppercase tracking-wider select-none border border-slate-700">ESC</span>
        </div>

        {/* Action Commands List */}
        <div ref={listRef} className="flex-1 overflow-y-auto py-2 scrollbar-thin">
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={cmd.id}
                  onClick={() => {
                    cmd.action();
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 text-left transition ${
                    isSelected ? "bg-slate-800 text-white animate-pulse" : "hover:bg-slate-800/40 text-slate-300"
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className="shrink-0">{getCategoryIcon(cmd.category)}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{cmd.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">{cmd.category}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 shrink-0">
                    {cmd.shortcut && (
                      <kbd className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                        isSelected ? "bg-slate-700 text-slate-200 border-slate-600" : "bg-slate-950 text-slate-400 border-slate-800"
                      } border`}>
                        {cmd.shortcut}
                      </kbd>
                    )}
                    {isSelected && (
                      <CornerDownLeft className="h-3 w-3 text-teal-400 shrink-0 animate-pulse" />
                    )}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="px-4 py-8 text-center text-slate-500 space-y-1">
              <p className="text-xs font-medium">No commands found matching "{searchQuery}"</p>
              <p className="text-[10px]">Try searching for 'scan', 'audit', 'billing', or 'filter'.</p>
            </div>
          )}
        </div>

        {/* Keyboard hints footer */}
        <div className="px-4 py-2 bg-slate-950 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between items-center select-none font-mono">
          <div className="flex space-x-4">
            <span>↑↓ to navigate</span>
            <span>↵ to execute</span>
          </div>
          <span>Total: {filteredCommands.length} commands</span>
        </div>
      </div>
    </div>
  );
}
