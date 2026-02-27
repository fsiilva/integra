import { useState } from "react";
import { mockChamados, Chamado } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Filter } from "lucide-react";

const statusMap = {
  aberto: { label: "Aberto", class: "bg-warning/10 text-warning border-warning/20" },
  em_andamento: { label: "Em andamento", class: "bg-info/10 text-info border-info/20" },
  resolvido: { label: "Resolvido", class: "bg-success/10 text-success border-success/20" },
};

const prioridadeMap = {
  baixa: { label: "Baixa", class: "bg-muted text-muted-foreground" },
  media: { label: "Média", class: "bg-warning/10 text-warning" },
  alta: { label: "Alta", class: "bg-destructive/10 text-destructive" },
  critica: { label: "Crítica", class: "bg-destructive text-destructive-foreground" },
};

const Chamados = () => {
  const [chamados, setChamados] = useState<Chamado[]>(mockChamados);
  const [filtroStatus, setFiltroStatus] = useState<string>("todos");
  const [busca, setBusca] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = chamados.filter(c => {
    const matchStatus = filtroStatus === "todos" || c.status === filtroStatus;
    const matchBusca = c.titulo.toLowerCase().includes(busca.toLowerCase()) || c.id.toLowerCase().includes(busca.toLowerCase());
    return matchStatus && matchBusca;
  });

  const handleNovoChamado = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const novo: Chamado = {
      id: `CH-${String(chamados.length + 1).padStart(3, "0")}`,
      titulo: fd.get("titulo") as string,
      descricao: fd.get("descricao") as string,
      status: "aberto",
      prioridade: (fd.get("prioridade") as Chamado["prioridade"]) || "media",
      autor: "Carlos Silva",
      setor: "Diretoria",
      dataCriacao: new Date().toISOString().split("T")[0],
      dataAtualizacao: new Date().toISOString().split("T")[0],
    };
    setChamados([novo, ...chamados]);
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Chamados</h1>
          <p className="text-muted-foreground text-sm mt-1">Gerencie solicitações para a equipe de TI</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-hero text-primary-foreground gap-2">
              <Plus className="h-4 w-4" />
              Novo Chamado
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display">Abrir Chamado</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleNovoChamado} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label>Título</Label>
                <Input name="titulo" required placeholder="Descreva o problema brevemente" />
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea name="descricao" required placeholder="Detalhe o problema..." rows={4} />
              </div>
              <div className="space-y-2">
                <Label>Prioridade</Label>
                <Select name="prioridade" defaultValue="media">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baixa">Baixa</SelectItem>
                    <SelectItem value="media">Média</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="critica">Crítica</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full gradient-hero text-primary-foreground">Abrir Chamado</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar chamado..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          {["todos", "aberto", "em_andamento", "resolvido"].map(s => (
            <Button
              key={s}
              variant={filtroStatus === s ? "default" : "outline"}
              size="sm"
              onClick={() => setFiltroStatus(s)}
              className={cn(filtroStatus === s && "gradient-hero text-primary-foreground")}
            >
              {s === "todos" ? "Todos" : statusMap[s as keyof typeof statusMap]?.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-card overflow-hidden">
        <div className="grid grid-cols-[80px_1fr_120px_100px_120px_100px] gap-4 px-4 py-3 bg-muted/50 border-b text-xs font-medium text-muted-foreground uppercase tracking-wide">
          <span>ID</span>
          <span>Título</span>
          <span>Setor</span>
          <span>Prioridade</span>
          <span>Status</span>
          <span>Data</span>
        </div>
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">Nenhum chamado encontrado</div>
        ) : (
          filtered.map(c => {
            const status = statusMap[c.status];
            const prio = prioridadeMap[c.prioridade];
            return (
              <div key={c.id} className="grid grid-cols-[80px_1fr_120px_100px_120px_100px] gap-4 px-4 py-3 border-b last:border-0 hover:bg-muted/30 transition-colors items-center animate-fade-in">
                <span className="text-xs font-mono text-muted-foreground">{c.id}</span>
                <div>
                  <p className="text-sm font-medium text-foreground">{c.titulo}</p>
                  <p className="text-xs text-muted-foreground">{c.autor}</p>
                </div>
                <span className="text-xs text-muted-foreground">{c.setor}</span>
                <Badge variant="outline" className={cn("text-xs", prio.class)}>{prio.label}</Badge>
                <Badge variant="outline" className={cn("text-xs border", status.class)}>{status.label}</Badge>
                <span className="text-xs text-muted-foreground">{c.dataCriacao}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Chamados;
