import { Chamado } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

const statusMap = {
  aberto: { label: "Aberto", class: "bg-warning/10 text-warning border-warning/20" },
  em_andamento: { label: "Em andamento", class: "bg-info/10 text-info border-info/20" },
  resolvido: { label: "Resolvido", class: "bg-success/10 text-success border-success/20" },
};

const prioridadeMap = {
  baixa: "bg-muted text-muted-foreground",
  media: "bg-warning/10 text-warning",
  alta: "bg-destructive/10 text-destructive",
  critica: "bg-destructive text-destructive-foreground",
};

const TicketRow = ({ chamado }: { chamado: Chamado }) => {
  const navigate = useNavigate();
  const status = statusMap[chamado.status];
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/chamados/${chamado.id}`, { state: { chamado } })}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate(`/chamados/${chamado.id}`, { state: { chamado } });
        }
      }}
      className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="text-xs font-mono text-muted-foreground w-16 flex-shrink-0">{chamado.id}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{chamado.titulo}</p>
        <p className="text-xs text-muted-foreground">{chamado.autor} · {chamado.setor}</p>
      </div>
      <Badge variant="outline" className={cn("text-xs border", prioridadeMap[chamado.prioridade])}>
        {chamado.prioridade}
      </Badge>
      <Badge variant="outline" className={cn("text-xs border", status.class)}>
        {status.label}
      </Badge>
    </div>
  );
};

export default TicketRow;
