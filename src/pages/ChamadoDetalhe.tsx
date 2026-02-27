import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Chamado } from "@/lib/mock-data";
import { getChamadoById, updateChamadoStatus } from "@/lib/api/chamados";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

const statusMap = {
  aberto: { label: "Aberto", class: "bg-warning/10 text-warning border-warning/20" },
  em_andamento: { label: "Em andamento", class: "bg-info/10 text-info border-info/20" },
  resolvido: { label: "Resolvido", class: "bg-success/10 text-success border-success/20" },
};

const prioridadeMap = {
  baixa: { label: "Baixa", class: "bg-muted text-muted-foreground" },
  media: { label: "Media", class: "bg-warning/10 text-warning" },
  alta: { label: "Alta", class: "bg-destructive/10 text-destructive" },
  critica: { label: "Critica", class: "bg-destructive text-destructive-foreground" },
};

interface LocationState {
  chamado?: Chamado;
}

const ChamadoDetalhe = () => {
  const { user } = useAuth();
  const isTi = user?.setor === "TI";
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const calledFromState = useMemo(
    () => (state?.chamado && state.chamado.id === id ? state.chamado : undefined),
    [id, state]
  );

  const { data: chamado, isLoading } = useQuery({
    queryKey: ["chamado", id],
    queryFn: () => getChamadoById(id || ""),
    enabled: !!id && !calledFromState,
    initialData: calledFromState,
  });

  const statusMutation = useMutation({
    mutationFn: ({ status }: { status: Chamado["status"] }) =>
      updateChamadoStatus(id || "", { status, userSetor: user?.setor || "" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chamado", id] });
      queryClient.invalidateQueries({ queryKey: ["chamados"] });
      toast({ title: "Status do chamado atualizado." });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar chamado",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <div className="text-muted-foreground">Carregando detalhes do chamado...</div>;
  }

  if (!chamado) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-display font-bold text-foreground">Chamado nao encontrado</h1>
        <p className="text-sm text-muted-foreground">
          O chamado solicitado nao existe ou nao esta disponivel.
        </p>
        <Button onClick={() => navigate("/chamados")} variant="outline" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar para Chamados
        </Button>
      </div>
    );
  }

  const status = statusMap[chamado.status];
  const prioridade = prioridadeMap[chamado.prioridade];

  return (
    <div className="space-y-6">
      <Button
        onClick={() => navigate("/chamados")}
        variant="ghost"
        className="px-0 text-muted-foreground hover:text-foreground gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para Chamados
      </Button>

      <div className="rounded-xl border bg-card shadow-card p-6 space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h1 className="text-2xl font-display font-bold text-foreground">{chamado.titulo}</h1>
            <span className="text-xs font-mono text-muted-foreground">{chamado.id}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn("text-xs", prioridade.class)}>
              {prioridade.label}
            </Badge>
            <Badge variant="outline" className={cn("text-xs border", status.class)}>
              {status.label}
            </Badge>
            {isTi ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={chamado.status !== "aberto" || statusMutation.isPending}
                  onClick={() => statusMutation.mutate({ status: "em_andamento" })}
                >
                  Atender
                </Button>
                <Button
                  size="sm"
                  disabled={chamado.status === "resolvido" || statusMutation.isPending}
                  onClick={() => statusMutation.mutate({ status: "resolvido" })}
                >
                  Encerrar
                </Button>
              </>
            ) : (
              <span className="text-xs text-muted-foreground">Atendimento/encerramento disponivel apenas para TI</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border bg-muted/20 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Autor</p>
            <p className="text-sm text-foreground mt-1">{chamado.autor}</p>
          </div>
          <div className="rounded-lg border bg-muted/20 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Setor</p>
            <p className="text-sm text-foreground mt-1">{chamado.setor}</p>
          </div>
          <div className="rounded-lg border bg-muted/20 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Data de criacao</p>
            <p className="text-sm text-foreground mt-1">{chamado.dataCriacao}</p>
          </div>
          <div className="rounded-lg border bg-muted/20 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Ultima atualizacao</p>
            <p className="text-sm text-foreground mt-1">{chamado.dataAtualizacao}</p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Descricao</p>
          <div className="rounded-lg border bg-muted/20 p-4">
            <p className="text-sm text-foreground leading-relaxed">{chamado.descricao}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChamadoDetalhe;
