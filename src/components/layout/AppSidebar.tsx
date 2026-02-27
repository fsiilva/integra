import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  LayoutDashboard,
  Ticket,
  FolderOpen,
  Calendar,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  Menu,
  UserCog,
  HandCoins,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/", adminOnly: false },
  { label: "Chamados", icon: Ticket, path: "/chamados", adminOnly: false },
  { label: "Documentos", icon: FolderOpen, path: "/documentos", adminOnly: false },
  { label: "Agenda", icon: Calendar, path: "/agenda", adminOnly: false },
  { label: "Descontos", icon: HandCoins, path: "/descontos", adminOnly: false },
  { label: "Chat", icon: MessageSquare, path: "/chat", adminOnly: false },
  { label: "Equipe", icon: Users, path: "/equipe", adminOnly: false },
  { label: "Usuários", icon: UserCog, path: "/usuarios", adminOnly: true },
  { label: "Configurações", icon: Settings, path: "/configuracoes", adminOnly: false },
];

const AppSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={cn(
        "h-screen gradient-sidebar flex flex-col transition-all duration-300 border-r border-sidebar-border sticky top-0",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
        {!collapsed && (
          <div className="flex items-center gap-2.5 animate-slide-in-left">
            <div className="w-9 h-9 rounded-lg gradient-hero flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-display font-bold text-primary-foreground">I+</span>
            </div>
            <span className="text-lg font-display font-bold text-sidebar-foreground">Integra+</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md hover:bg-sidebar-accent text-sidebar-muted hover:text-sidebar-foreground transition-colors"
        >
          {collapsed ? <Menu className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.filter(item => !item.adminOnly || user?.role === "admin").map((item) => {
          const isActive = item.path === "/"
            ? location.pathname === "/"
            : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={cn("h-5 w-5 flex-shrink-0", isActive && "text-sidebar-primary")} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-sidebar-border">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="w-9 h-9 rounded-full bg-sidebar-accent flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-sidebar-primary">
              {user?.nome.split(" ").map(n => n[0]).join("").slice(0, 2)}
            </span>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.nome}</p>
              <p className="text-xs text-sidebar-muted truncate">{user?.setor}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md hover:bg-sidebar-accent text-sidebar-muted hover:text-destructive transition-colors"
              title="Sair"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;
