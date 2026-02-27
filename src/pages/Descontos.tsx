import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import {
  createDesconto,
  deleteDesconto,
  getDescontos,
  getRelatorioDescontos,
  updateDesconto,
  type Desconto,
  type RelatorioDescontos,
} from "@/lib/api/descontos";
import { getUsuarios } from "@/lib/api/usuarios";
import { toast } from "@/hooks/use-toast";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const toCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const Descontos = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isRh = user?.setor === "RH";
  const [relatorioInicio, setRelatorioInicio] = useState("");
  const [relatorioFim, setRelatorioFim] = useState("");
  const [colaboradorEmail, setColaboradorEmail] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [referencia, setReferencia] = useState("");
  const [observacao, setObservacao] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [descontoParaExcluir, setDescontoParaExcluir] = useState<Desconto | null>(null);

  const { data: descontos = [], isLoading, isError } = useQuery({
    queryKey: ["descontos", user?.email, user?.setor],
    queryFn: () => getDescontos({ userEmail: user?.email || "", userSetor: user?.setor || "" }),
    enabled: !!user?.email,
  });
  const { data: usuarios = [] } = useQuery({
    queryKey: ["usuarios"],
    queryFn: getUsuarios,
    enabled: !!user?.email,
  });

  const createMutation = useMutation({
    mutationFn: createDesconto,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["descontos"] });
      toast({ title: "Desconto cadastrado com sucesso." });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao cadastrar desconto",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Parameters<typeof updateDesconto>[1] }) =>
      updateDesconto(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["descontos"] });
      toast({ title: "Desconto atualizado com sucesso." });
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar desconto",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: { userEmail: string; userSetor: string } }) =>
      deleteDesconto(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["descontos"] });
      toast({ title: "Desconto excluido com sucesso." });
      if (editingId) {
        resetForm();
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao excluir desconto",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const relatorioMutation = useMutation({
    mutationFn: getRelatorioDescontos,
    onSuccess: (relatorio) => {
      exportRelatorioPdf(relatorio);
      toast({ title: "Relatorio gerado com sucesso." });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao gerar relatorio",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const totalVisivel = useMemo(
    () => descontos.reduce((acc: number, item: Desconto) => acc + Number(item.valor), 0),
    [descontos]
  );
  const colaboradorSelecionado = useMemo(
    () => usuarios.find((item) => item.email === colaboradorEmail),
    [colaboradorEmail, usuarios]
  );
  const colaboradorOptions = useMemo(() => {
    const map = new Map<string, { nome: string; email: string }>();
    usuarios.forEach((u) => map.set(u.email, { nome: u.nome, email: u.email }));
    descontos.forEach((d) => {
      if (!map.has(d.colaboradorEmail)) {
        map.set(d.colaboradorEmail, { nome: d.colaboradorNome, email: d.colaboradorEmail });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.nome.localeCompare(b.nome));
  }, [descontos, usuarios]);

  const resetForm = () => {
    setColaboradorEmail("");
    setDescricao("");
    setValor("");
    setReferencia("");
    setObservacao("");
    setEditingId(null);
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    if (!colaboradorSelecionado) {
      toast({
        title: "Selecione um colaborador",
        variant: "destructive",
      });
      return;
    }
    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        payload: {
          colaboradorNome: colaboradorSelecionado.nome,
          colaboradorEmail: colaboradorSelecionado.email,
          descricao,
          valor: Number(valor || 0),
          referencia,
          observacao,
          userEmail: user.email,
          userSetor: user.setor,
        },
      });
    } else {
      createMutation.mutate({
        colaboradorNome: colaboradorSelecionado.nome,
        colaboradorEmail: colaboradorSelecionado.email,
        descricao,
        valor: Number(valor || 0),
        referencia,
        observacao,
        criadoPorNome: user.nome,
        criadoPorEmail: user.email,
        criadoPorSetor: user.setor,
      });
      resetForm();
    }
  };

  const handleEdit = (item: Desconto) => {
    setEditingId(item.id);
    setColaboradorEmail(item.colaboradorEmail);
    setDescricao(item.descricao);
    setValor(String(item.valor));
    setReferencia(item.referencia);
    setObservacao(item.observacao || "");
  };

  const handleDelete = (item: Desconto) => {
    setDescontoParaExcluir(item);
  };

  const confirmarExclusao = () => {
    if (!user || !descontoParaExcluir) return;
    deleteMutation.mutate({
      id: descontoParaExcluir.id,
      payload: { userEmail: user.email, userSetor: user.setor },
    });
    setDescontoParaExcluir(null);
  };

  const handleGerarRelatorio = () => {
    if (!isRh) return;
    if (!relatorioInicio || !relatorioFim) {
      toast({
        title: "Informe o periodo",
        description: "Preencha data inicial e final para gerar o relatorio.",
        variant: "destructive",
      });
      return;
    }

    relatorioMutation.mutate({
      inicio: relatorioInicio,
      fim: relatorioFim,
      userSetor: user?.setor || "",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Descontos</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Usuarios visualizam os proprios descontos. RH visualiza todos e gera relatorio.
        </p>
      </div>

      <div className="rounded-xl border bg-card shadow-card p-5">
        <h2 className="text-base font-display font-semibold mb-4">Cadastrar desconto</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Colaborador</Label>
              <Select value={colaboradorEmail} onValueChange={setColaboradorEmail}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um colaborador cadastrado" />
                </SelectTrigger>
                <SelectContent>
                {colaboradorOptions.map((item) => (
                  <SelectItem key={item.email} value={item.email}>
                    {item.nome} ({item.email})
                  </SelectItem>
                ))}
                </SelectContent>
              </Select>
            </div>
          <div className="space-y-2">
            <Label>E-mail do colaborador</Label>
            <Input value={colaboradorSelecionado?.email || ""} readOnly placeholder="Selecionado automaticamente" />
          </div>
          <div className="space-y-2">
            <Label>Descricao</Label>
            <Input value={descricao} onChange={(e) => setDescricao(e.target.value)} required placeholder="Ex: Vale transporte indevido" />
          </div>
          <div className="space-y-2">
            <Label>Valor (R$)</Label>
            <Input value={valor} onChange={(e) => setValor(e.target.value)} type="number" min="0" step="0.01" required placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label>Referencia</Label>
            <Input value={referencia} onChange={(e) => setReferencia(e.target.value)} type="date" required />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Observacao</Label>
            <Textarea value={observacao} onChange={(e) => setObservacao(e.target.value)} rows={3} placeholder="Informacoes adicionais (opcional)" />
          </div>
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <Button
                type="submit"
                className="gradient-hero text-primary-foreground gap-2"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
              <Plus className="h-4 w-4" />
                {createMutation.isPending || updateMutation.isPending
                  ? "Salvando..."
                  : editingId
                    ? "Salvar edicao"
                    : "Cadastrar desconto"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancelar edicao
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>

      {isRh && (
        <div className="rounded-xl border bg-card shadow-card p-5 space-y-4">
          <h2 className="text-base font-display font-semibold">Relatorio por periodo (RH)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label>Data inicial</Label>
              <Input type="date" value={relatorioInicio} onChange={(e) => setRelatorioInicio(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Data final</Label>
              <Input type="date" value={relatorioFim} onChange={(e) => setRelatorioFim(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button onClick={handleGerarRelatorio} className="gap-2" disabled={relatorioMutation.isPending}>
                <Download className="h-4 w-4" />
                {relatorioMutation.isPending ? "Gerando..." : "Gerar PDF"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card shadow-card overflow-hidden">
        <div className="px-4 py-3 border-b bg-muted/40 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Descontos visiveis para voce</h3>
          <Badge variant="outline">{toCurrency(totalVisivel)}</Badge>
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-muted-foreground">Carregando descontos...</div>
        ) : isError ? (
          <div className="p-6 text-center text-destructive">Erro ao carregar descontos.</div>
        ) : descontos.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">Nenhum desconto encontrado.</div>
        ) : (
          <div className="divide-y">
            {descontos.map((item) => {
              const canManage = isRh || item.criadoPorEmail === user?.email;
              return (
              <div key={item.id} className="grid grid-cols-1 md:grid-cols-[1fr_140px_120px_200px_120px] gap-4 p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">{item.colaboradorNome}</p>
                  <p className="text-xs text-muted-foreground">{item.colaboradorEmail}</p>
                  <p className="text-xs text-muted-foreground mt-1">{item.descricao}</p>
                </div>
                <div className="text-sm text-foreground">{toCurrency(item.valor)}</div>
                <div className="text-sm text-muted-foreground">{item.referencia}</div>
                <div className="text-xs text-muted-foreground">
                  Cadastrado por {item.criadoPorNome} ({item.criadoPorSetor})
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Editar desconto"
                    disabled={!canManage}
                    onClick={() => handleEdit(item)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Excluir desconto"
                    disabled={!canManage || deleteMutation.isPending}
                    onClick={() => handleDelete(item)}
                    className="hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )})}
          </div>
        )}
      </div>

      <AlertDialog open={!!descontoParaExcluir} onOpenChange={(open) => !open && setDescontoParaExcluir(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir desconto</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acao nao pode ser desfeita. Deseja excluir o desconto
              {descontoParaExcluir ? ` #${descontoParaExcluir.id}` : ""}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmarExclusao}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

const exportRelatorioPdf = (relatorio: RelatorioDescontos) => {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  doc.setFontSize(14);
  doc.text("Relatorio de Descontos", 14, 14);
  doc.setFontSize(10);
  doc.text(`Periodo: ${relatorio.inicio} ate ${relatorio.fim}`, 14, 20);
  doc.text(`Total de registros: ${relatorio.totalRegistros}`, 14, 25);
  doc.text(`Valor total: ${relatorio.valorTotal.toFixed(2)}`, 14, 30);

  autoTable(doc, {
    startY: 35,
    head: [["ID", "Colaborador", "Email", "Descricao", "Valor", "Referencia", "Cadastrado por"]],
    body: relatorio.descontos.map((item) => [
      String(item.id),
      item.colaboradorNome,
      item.colaboradorEmail,
      item.descricao,
      item.valor.toFixed(2),
      item.referencia,
      item.criadoPorNome,
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [30, 64, 175] },
  });

  doc.save(`relatorio-descontos-${relatorio.inicio}-a-${relatorio.fim}.pdf`);
};

export default Descontos;
