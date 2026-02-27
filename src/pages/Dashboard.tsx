import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { mockComunicados, mockChamados, mockUsers, mockEventos, Comunicado } from "@/lib/mock-data";
import { useQuery } from "@tanstack/react-query";
import { getChamados } from "@/lib/api/chamados";
import StatCard from "@/components/dashboard/StatCard";
import AnnouncementCard from "@/components/dashboard/AnnouncementCard";
import TicketRow from "@/components/dashboard/TicketRow";
import { Ticket, Users, Megaphone, CalendarDays, Cake, Clock, Pin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

const Dashboard = () => {
  const { user } = useAuth();
  const [selected, setSelected] = useState<Comunicado | null>(null);
  const { data: chamados = mockChamados } = useQuery({
    queryKey: ["chamados"],
    queryFn: getChamados,
  });
  const month = "02";
  const aniversariantes = mockUsers.filter(u => u.aniversario.startsWith(month));
  const chamadosAbertos = chamados.filter(c => c.status !== "resolvido").length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Olá, {user?.nome.split(" ")[0]}! 👋
        </h1>
        <p className="text-muted-foreground mt-1">Aqui está o resumo de hoje.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Chamados Abertos" value={chamadosAbertos} icon={Ticket} variant="primary" trend={`${chamados.length} no total`} />
        <StatCard title="Comunicados" value={mockComunicados.length} icon={Megaphone} variant="accent" />
        <StatCard title="Colaboradores" value={mockUsers.length} icon={Users} />
        <StatCard title="Eventos Próximos" value={mockEventos.length} icon={CalendarDays} variant="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Comunicados */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary" />
            Comunicados Recentes
          </h2>
          <div className="space-y-3">
            {mockComunicados.map(c => (
              <AnnouncementCard key={c.id} comunicado={c} onClick={() => setSelected(c)} />
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Aniversariantes */}
          <div className="rounded-xl border bg-card p-5 shadow-card">
            <h3 className="text-sm font-display font-semibold text-foreground flex items-center gap-2 mb-4">
              <Cake className="h-4 w-4 text-accent" />
              Aniversariantes do Mês
            </h3>
            <div className="space-y-3">
              {aniversariantes.map(u => (
                <div key={u.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                    <span className="text-xs font-semibold text-accent">
                      {u.nome.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{u.nome}</p>
                    <p className="text-xs text-muted-foreground">{u.setor} · {u.aniversario.replace("-", "/")}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Agenda */}
          <div className="rounded-xl border bg-card p-5 shadow-card">
            <h3 className="text-sm font-display font-semibold text-foreground flex items-center gap-2 mb-4">
              <Clock className="h-4 w-4 text-info" />
              Próximos Eventos
            </h3>
            <div className="space-y-3">
              {mockEventos.map(e => (
                <div key={e.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-info/10 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-[10px] font-bold text-info leading-none">{e.data.split("-")[2]}</span>
                    <span className="text-[9px] text-info/70">MAR</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{e.titulo}</p>
                    {e.setor && <p className="text-xs text-muted-foreground">{e.setor}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Últimos Chamados */}
      <div className="space-y-3">
        <h2 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
          <Ticket className="h-5 w-5 text-primary" />
          Últimos Chamados
        </h2>
        <div className="rounded-xl border bg-card shadow-card divide-y">
          {chamados.slice(0, 5).map(c => (
            <TicketRow key={c.id} chamado={c} />
          ))}
        </div>
      </div>
      {/* Dialog Comunicado */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2">
              {selected?.fixado && <Pin className="h-4 w-4 text-primary" />}
              <DialogTitle className="text-lg">{selected?.titulo}</DialogTitle>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Badge variant="secondary">{selected?.setor}</Badge>
              <span className="text-xs text-muted-foreground">{selected?.data}</span>
            </div>
            <DialogDescription className="sr-only">Detalhes do comunicado</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-foreground leading-relaxed">{selected?.conteudo}</p>
            <div className="border-t pt-3">
              <span className="text-xs text-muted-foreground">Publicado por <strong className="text-foreground">{selected?.autor}</strong></span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
