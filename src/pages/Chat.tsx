import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { getUsuarios } from "@/lib/api/usuarios";
import {
  getChatCanais,
  getMensagensCanal,
  getMensagensPrivadas,
  getNaoLidasPrivadas,
  sendMensagemCanal,
  sendMensagemPrivada,
} from "@/lib/api/chat";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

const Chat = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [modo, setModo] = useState<"canal" | "privado">("canal");
  const [selectedCanalId, setSelectedCanalId] = useState<number | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [input, setInput] = useState("");

  const { data: canais = [] } = useQuery({
    queryKey: ["chat-canais"],
    queryFn: getChatCanais,
  });
  const { data: usuarios = [] } = useQuery({
    queryKey: ["usuarios"],
    queryFn: getUsuarios,
    enabled: !!user?.id,
  });

  useEffect(() => {
    if (!selectedCanalId && canais.length > 0) {
      const preferred = canais.find((canal) => canal.setor === user?.setor);
      setSelectedCanalId(preferred?.id || canais[0].id);
    }
  }, [canais, selectedCanalId, user?.setor]);

  const otherUsers = useMemo(
    () => usuarios.filter((item) => item.id !== user?.id),
    [usuarios, user?.id]
  );

  useEffect(() => {
    if (!selectedUserId && otherUsers.length > 0) {
      setSelectedUserId(otherUsers[0].id);
    }
  }, [otherUsers, selectedUserId]);

  const selectedUser = useMemo(
    () => otherUsers.find((item) => item.id === selectedUserId),
    [otherUsers, selectedUserId]
  );

  const { data: mensagensCanal = [] } = useQuery({
    queryKey: ["chat-mensagens", selectedCanalId],
    queryFn: () => getMensagensCanal(selectedCanalId || 0),
    enabled: modo === "canal" && !!selectedCanalId,
    refetchInterval: 3000,
  });

  const { data: mensagensPrivadas = [] } = useQuery({
    queryKey: ["chat-privadas", user?.id, selectedUserId],
    queryFn: () => getMensagensPrivadas(user?.id || "", selectedUserId || ""),
    enabled: modo === "privado" && !!user?.id && !!selectedUserId,
    refetchInterval: 3000,
  });

  const { data: naoLidasPrivadas = [] } = useQuery({
    queryKey: ["chat-privadas-nao-lidas", user?.id],
    queryFn: () => getNaoLidasPrivadas(user?.id || ""),
    enabled: !!user?.id,
    refetchInterval: 3000,
  });

  const unreadMap = useMemo(() => {
    const map = new Map<string, number>();
    naoLidasPrivadas.forEach((item) => map.set(String(item.userId), Number(item.total)));
    return map;
  }, [naoLidasPrivadas]);

  const mensagens = modo === "canal" ? mensagensCanal : mensagensPrivadas;

  useEffect(() => {
    if (modo === "privado" && selectedUserId) {
      queryClient.invalidateQueries({ queryKey: ["chat-privadas-nao-lidas", user?.id] });
    }
  }, [mensagensPrivadas, modo, queryClient, selectedUserId, user?.id]);

  const sendCanalMutation = useMutation({
    mutationFn: sendMensagemCanal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat-mensagens", selectedCanalId] });
      setInput("");
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao enviar mensagem", description: error.message, variant: "destructive" });
    },
  });

  const sendPrivadaMutation = useMutation({
    mutationFn: sendMensagemPrivada,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chat-privadas", user?.id, selectedUserId] });
      queryClient.invalidateQueries({ queryKey: ["chat-privadas-nao-lidas", user?.id] });
      setInput("");
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao enviar mensagem privada", description: error.message, variant: "destructive" });
    },
  });

  const handleSend = () => {
    if (!input.trim() || !user) return;

    if (modo === "canal") {
      if (!selectedCanalId) return;
      sendCanalMutation.mutate({
        canalId: selectedCanalId,
        autorId: user.id,
        autorNome: user.nome,
        texto: input.trim(),
      });
      return;
    }

    if (!selectedUser) return;
    sendPrivadaMutation.mutate({
      autorId: user.id,
      autorNome: user.nome,
      destinatarioId: selectedUser.id,
      destinatarioNome: selectedUser.nome,
      texto: input.trim(),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Chat</h1>
        <p className="text-muted-foreground text-sm mt-1">Canais por setor e conversa privada entre usuarios</p>
      </div>

      <div className="flex gap-4 h-[calc(100vh-220px)]">
        <div className="w-64 flex-shrink-0 rounded-xl border bg-card shadow-card overflow-y-auto">
          <div className="p-3 border-b">
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant={modo === "canal" ? "default" : "outline"} onClick={() => setModo("canal")}>
                Canais
              </Button>
              <Button size="sm" variant={modo === "privado" ? "default" : "outline"} onClick={() => setModo("privado")}>
                Privado
              </Button>
            </div>
          </div>

          {modo === "canal" ? (
            <div>
              {canais.map((canal) => (
                <button
                  key={canal.id}
                  onClick={() => setSelectedCanalId(canal.id)}
                  className={cn(
                    "w-full text-left px-3 py-2.5 text-sm transition-colors",
                    selectedCanalId === canal.id
                      ? "bg-primary/5 text-primary font-medium border-r-2 border-primary"
                      : "text-muted-foreground hover:bg-muted/50"
                  )}
                >
                  # {canal.nome}
                </button>
              ))}
            </div>
          ) : (
            <div>
              {otherUsers.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedUserId(item.id)}
                  className={cn(
                    "w-full text-left px-3 py-2.5 text-sm transition-colors flex items-center justify-between gap-2",
                    selectedUserId === item.id
                      ? "bg-primary/5 text-primary font-medium border-r-2 border-primary"
                      : "text-muted-foreground hover:bg-muted/50"
                  )}
                >
                  <span className="truncate">{item.nome}</span>
                  {(unreadMap.get(String(item.id)) || 0) > 0 && (
                    <span className="min-w-5 h-5 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] flex items-center justify-center">
                      {unreadMap.get(String(item.id))}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 rounded-xl border bg-card shadow-card flex flex-col">
          <div className="p-4 border-b">
            <h3 className="font-display font-semibold text-foreground">
              {modo === "canal"
                ? `# ${canais.find((item) => item.id === selectedCanalId)?.nome || ""}`
                : `Privado com ${selectedUser?.nome || ""}`}
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {mensagens.length === 0 ? (
              <p className="text-center text-muted-foreground text-sm py-8">Nenhuma mensagem ainda.</p>
            ) : (
              mensagens.map((msg) => {
                const isMine = String(msg.autorId) === String(user?.id);
                return (
                  <div key={msg.id} className={cn("flex", isMine && "justify-end")}>
                    <div
                      className={cn(
                        "max-w-[70%] rounded-xl px-4 py-2.5",
                        isMine ? "gradient-hero text-primary-foreground" : "bg-muted"
                      )}
                    >
                      {!isMine && <p className="text-xs font-semibold mb-0.5">{msg.autorNome}</p>}
                      <p className="text-sm">{msg.texto}</p>
                      <p className={cn("text-[10px] mt-1", isMine ? "text-primary-foreground/60" : "text-muted-foreground")}>
                        {msg.enviadoEm}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <div className="p-4 border-t">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={modo === "canal" ? "Mensagem para o canal..." : "Mensagem privada..."}
                className="flex-1"
              />
              <Button type="submit" size="icon" className="gradient-hero text-primary-foreground">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
