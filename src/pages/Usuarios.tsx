import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { User, UserRole, Setor } from "@/lib/mock-data";
import { createUsuario, deleteUsuario, getUsuarios, updateUsuario } from "@/lib/api/usuarios";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserPlus, Pencil, Trash2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Navigate } from "react-router-dom";

const roleLabels: Record<UserRole, string> = {
  admin: "Administrador",
  ti: "TI",
  gestor: "Gestor",
  colaborador: "Colaborador",
};

const setores: Setor[] = [
  "Comercial", "Logistica", "Financeiro", "RH", "Juridico",
  "Compras", "Projetos", "Oficina", "TI", "Diretoria",
];

const roles: UserRole[] = ["admin", "ti", "gestor", "colaborador"];

const emptyForm = {
  nome: "",
  email: "",
  role: "" as UserRole,
  setor: "" as Setor,
  aniversario: "",
  password: "",
};

const Usuarios = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["usuarios"],
    queryFn: getUsuarios,
  });

  const createMutation = useMutation({
    mutationFn: createUsuario,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast({ title: "Usuario cadastrado com sucesso." });
      setDialogOpen(false);
      setForm(emptyForm);
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao cadastrar usuario", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { id: string; data: Parameters<typeof updateUsuario>[1] }) =>
      updateUsuario(payload.id, payload.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast({ title: "Usuario atualizado com sucesso." });
      setDialogOpen(false);
      setForm(emptyForm);
      setEditingUser(null);
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao atualizar usuario", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUsuario,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
      toast({ title: "Usuario removido." });
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao remover usuario", description: error.message, variant: "destructive" });
    },
  });

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  const filtered = useMemo(
    () =>
      users.filter(
        (u) =>
          u.nome.toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase()) ||
          u.setor.toLowerCase().includes(search.toLowerCase())
      ),
    [search, users]
  );

  const openCreate = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (u: User) => {
    setEditingUser(u);
    setForm({
      nome: u.nome,
      email: u.email,
      role: u.role,
      setor: u.setor,
      aniversario: u.aniversario,
      password: "",
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.nome.trim() || !form.email.trim() || !form.role || !form.setor) {
      toast({ title: "Preencha todos os campos obrigatorios", variant: "destructive" });
      return;
    }

    if (editingUser) {
      updateMutation.mutate({
        id: editingUser.id,
        data: {
          nome: form.nome,
          email: form.email,
          role: form.role,
          setor: form.setor,
          aniversario: form.aniversario || "01-01",
          password: form.password || undefined,
        },
      });
      return;
    }

    if (!form.password.trim()) {
      toast({ title: "Informe a senha para o novo usuario", variant: "destructive" });
      return;
    }

    createMutation.mutate({
      nome: form.nome,
      email: form.email,
      role: form.role,
      setor: form.setor,
      aniversario: form.aniversario || "01-01",
      password: form.password,
    });
  };

  const handleDelete = (id: string) => {
    if (id === user?.id) {
      toast({ title: "Voce nao pode excluir seu proprio usuario", variant: "destructive" });
      return;
    }
    deleteMutation.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Gerenciar Usuarios</h1>
          <p className="text-muted-foreground text-sm mt-1">Cadastre e gerencie os usuarios do sistema</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate} className="gap-2">
              <UserPlus className="h-4 w-4" />
              Novo Usuario
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingUser ? "Editar Usuario" : "Cadastrar Usuario"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Nome completo *</Label>
                <Input
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  placeholder="Ex: Maria Oliveira"
                  maxLength={100}
                />
              </div>
              <div className="space-y-2">
                <Label>E-mail *</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Ex: maria@integra.com"
                  maxLength={255}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Perfil *</Label>
                  <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as UserRole })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((r) => (
                        <SelectItem key={r} value={r}>{roleLabels[r]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Setor *</Label>
                  <Select value={form.setor} onValueChange={(v) => setForm({ ...form, setor: v as Setor })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {setores.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Aniversario (MM-DD)</Label>
                <Input
                  value={form.aniversario}
                  onChange={(e) => setForm({ ...form, aniversario: e.target.value })}
                  placeholder="Ex: 03-15"
                  maxLength={5}
                />
              </div>
              <div className="space-y-2">
                <Label>{editingUser ? "Nova senha (opcional)" : "Senha *"}</Label>
                <Input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={editingUser ? "Preencha para alterar a senha" : "Digite a senha"}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
                <Button onClick={handleSave}>{editingUser ? "Salvar" : "Cadastrar"}</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome, e-mail ou setor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="rounded-xl border bg-card shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuario</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Setor</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead className="text-right">Acoes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  Carregando usuarios...
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full gradient-hero flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-primary-foreground">
                          {u.nome.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </span>
                      </div>
                      <span className="font-medium text-foreground">{u.nome}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell><Badge variant="secondary" className="text-xs">{u.setor}</Badge></TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{roleLabels[u.role]}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(u)} title="Editar">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(u.id)}
                        title="Excluir"
                        disabled={u.id === user?.id}
                        className="hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
            {!isLoading && filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  Nenhum usuario encontrado
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <p className="text-xs text-muted-foreground">Total: {filtered.length} usuario(s)</p>
    </div>
  );
};

export default Usuarios;
