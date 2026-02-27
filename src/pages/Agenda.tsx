import { mockEventos } from "@/lib/mock-data";
import { CalendarDays, Video, Bell, PartyPopper } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const tipoConfig = {
  reuniao: { label: "Reunião", icon: Video, class: "bg-primary/10 text-primary" },
  evento: { label: "Evento", icon: PartyPopper, class: "bg-accent/10 text-accent" },
  aviso: { label: "Aviso", icon: Bell, class: "bg-warning/10 text-warning" },
};

const Agenda = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Agenda Corporativa</h1>
        <p className="text-muted-foreground text-sm mt-1">Eventos, reuniões e avisos importantes</p>
      </div>

      <div className="grid gap-4">
        {mockEventos.map(e => {
          const config = tipoConfig[e.tipo];
          const Icon = config.icon;
          return (
            <div key={e.id} className="flex items-center gap-4 p-5 rounded-xl border bg-card shadow-card hover:shadow-elevated transition-all animate-fade-in">
              <div className={cn("p-3 rounded-xl", config.class)}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">{e.titulo}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{e.data}</span>
                  {e.setor && <Badge variant="secondary" className="text-xs">{e.setor}</Badge>}
                </div>
              </div>
              <Badge variant="outline" className={cn("text-xs", config.class)}>
                {config.label}
              </Badge>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Agenda;
