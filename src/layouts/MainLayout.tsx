import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, LayoutDashboard, Map, Settings, HelpCircle, Bell, ChevronLeft, ChevronRight } from 'lucide-react';

interface MainLayoutProps {
  children: React.ReactNode;
  sidebarContent?: React.ReactNode;
  isSidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
}

export function MainLayout({ children, sidebarContent, isSidebarOpen, setSidebarOpen }: MainLayoutProps) {
  return (
    <div className="flex h-screen w-full bg-black text-foreground overflow-hidden aurora-bg">
      {/* Sidebar Navigation */}
      <motion.nav 
        initial={{ width: 320 }}
        animate={{ width: isSidebarOpen ? 320 : 80 }}
        className="h-full glass-panel border-r border-white/10 flex flex-col relative z-50 shrink-0"
      >
        <div className="p-6 flex items-center gap-4 border-b border-white/5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex flex-col overflow-hidden whitespace-nowrap"
              >
                <h1 className="font-bold text-lg tracking-tight text-white">SafeRoute <span className="text-blue-400">AI</span></h1>
                <span className="text-xs text-white/50 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  System Online
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button 
          onClick={() => setSidebarOpen(!isSidebarOpen)}
          className="absolute -right-4 top-8 bg-zinc-800 border border-white/10 text-white rounded-full p-1 hover:bg-zinc-700 transition-colors z-50"
        >
          {isSidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>

        <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
          {isSidebarOpen ? (
            <div className="p-6 animate-in fade-in duration-500">
              {sidebarContent}
            </div>
          ) : (
            <div className="py-6 flex flex-col items-center gap-8">
               <Map className="w-6 h-6 text-white/50 hover:text-white transition-colors cursor-pointer" />
               <LayoutDashboard className="w-6 h-6 text-white/50 hover:text-white transition-colors cursor-pointer" />
               <Settings className="w-6 h-6 text-white/50 hover:text-white transition-colors cursor-pointer" />
            </div>
          )}
        </div>

        <div className="p-6 border-t border-white/5 flex items-center gap-4 mt-auto">
           <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 shrink-0" />
           {isSidebarOpen && (
             <div className="flex flex-col whitespace-nowrap overflow-hidden">
               <span className="text-sm font-medium text-white">User Profile</span>
               <span className="text-xs text-white/50">Pro Plan</span>
             </div>
           )}
        </div>
      </motion.nav>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col min-w-0">
        {/* Top bar (Search & Notifications) */}
        <div className="absolute top-6 right-6 z-50 flex items-center gap-4">
          <div className="glass-panel px-4 py-2 rounded-full flex items-center gap-2 text-sm text-white/80">
            <span>22°C</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span>Clear Night</span>
          </div>
          <button className="glass-panel p-2 rounded-full hover:bg-white/10 transition-colors relative">
            <Bell className="w-5 h-5 text-white" />
            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-blue-500 rounded-full border-2 border-black" />
          </button>
        </div>
        
        {children}
      </main>
    </div>
  );
}
