import { mockUsers } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";

const roleLabels = {
  admin: "Administrador",
  ti: "TI",
  gestor: "Gestor",
  colaborador: "Colaborador",
};

const Equipe = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Equipe</h1>
        <p className="text-muted-foreground text-sm mt-1">Todos os colaboradores da empresa</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockUsers.map(u => (
          <div key={u.id} className="p-5 rounded-xl border bg-card shadow-card hover:shadow-elevated transition-all animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full gradient-hero flex items-center justify-center">
                <span className="text-sm font-bold text-primary-foreground">
                  {u.nome.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{u.nome}</h3>
                <p className="text-sm text-muted-foreground">{u.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <Badge variant="secondary" className="text-xs">{u.setor}</Badge>
              <Badge variant="outline" className="text-xs">{roleLabels[u.role]}</Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Equipe;
