import { Outlet, Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  Tags,
  Warehouse,
  BookOpen,
  Zap,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ConnectionStatus } from "./ConnectionStatus";
import { useData } from "@/lib/DataContext";

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const { isConnected, isSyncing, lastSyncTime, syncError, syncAllData } = useData();

  const navItems = [
    { path: "/", label: "Dashboard", icon: BarChart3 },
    { path: "/categories", label: "Categories", icon: Tags },
    { path: "/materials", label: "Raw Materials", icon: Warehouse },
    { path: "/recipes", label: "Recipes", icon: BookOpen },
    { path: "/production", label: "Production", icon: Zap },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 lg:relative lg:translate-x-0 flex flex-col",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-neon-cyan to-primary rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-sidebar-foreground">
                  CostCalc
                </h1>
                <p className="text-xs text-sidebar-accent-foreground">
                  Pro
                </p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 hover:bg-sidebar-accent rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-all",
                  isActive(item.path)
                    ? "bg-gradient-to-r from-sidebar-primary to-secondary text-sidebar-primary-foreground font-semibold"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="bg-sidebar-accent rounded-lg p-4">
            <p className="text-sm text-sidebar-foreground font-semibold">
              💡 Tip
            </p>
            <p className="text-xs text-sidebar-accent-foreground mt-1">
              Add raw materials first, then create recipes to start producing.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header with Connection Status */}
        <div className="bg-card border-b border-border px-6 py-4 flex items-center justify-between gap-4">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 hover:bg-card rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Spacer */}
          <div className="flex-1 hidden lg:block" />

          {/* Connection Status */}
          <ConnectionStatus
            isConnected={isConnected}
            isSyncing={isSyncing}
            lastSyncTime={lastSyncTime}
            syncError={syncError}
            onManualSync={syncAllData}
          />
        </div>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
