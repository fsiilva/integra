import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Settings, User, Shield, Bell } from "lucide-react";

const roleLabels = {
  admin: "Administrador",
  ti: "TI",
  gestor: "Gestor",
  colaborador: "Colaborador",
};

const Configuracoes = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Configurações</h1>
        <p className="text-muted-foreground text-sm mt-1">Gerencie sua conta e preferências</p>
      </div>

      <div className="grid gap-4 max-w-2xl">
        <div className="rounded-xl border bg-card shadow-card p-6">
          <h3 className="font-display font-semibold text-foreground flex items-center gap-2 mb-4">
            <User className="h-4 w-4 text-primary" /> Perfil
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Nome</span>
              <span className="text-sm font-medium text-foreground">{user?.nome}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">E-mail</span>
              <span className="text-sm font-medium text-foreground">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Setor</span>
              <Badge variant="secondary">{user?.setor}</Badge>
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-card shadow-card p-6">
          <h3 className="font-display font-semibold text-foreground flex items-center gap-2 mb-4">
            <Shield className="h-4 w-4 text-accent" /> Permissões
          </h3>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Perfil de acesso</span>
            <Badge className="gradient-hero text-primary-foreground">
              {user && roleLabels[user.role]}
            </Badge>
          </div>
        </div>

        <div className="rounded-xl border bg-card shadow-card p-6">
          <h3 className="font-display font-semibold text-foreground flex items-center gap-2 mb-4">
            <Bell className="h-4 w-4 text-warning" /> Notificações
          </h3>
          <p className="text-sm text-muted-foreground">As preferências de notificação serão disponibilizadas em breve.</p>
        </div>
      </div>
    </div>
  );
};

export default Configuracoes;
