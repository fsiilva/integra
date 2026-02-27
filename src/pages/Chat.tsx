import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Setor } from "@/lib/mock-data";

const setores: Setor[] = ["Comercial", "Logística", "Financeiro", "RH", "Jurídico", "Compras", "Projetos", "Oficina", "TI", "Diretoria"];

interface Message {
  id: number;
  autor: string;
  texto: string;
  hora: string;
  isMine: boolean;
}

const initialMessages: Record<string, Message[]> = {
  TI: [
    { id: 1, autor: "Ana Souza", texto: "A atualização do ERP foi concluída com sucesso!", hora: "09:30", isMine: false },
    { id: 2, autor: "Carlos Silva", texto: "Ótimo trabalho, Ana! Algum problema reportado?", hora: "09:35", isMine: true },
    { id: 3, autor: "Ana Souza", texto: "Nenhum até agora. Monitorando.", hora: "09:37", isMine: false },
  ],
};

const Chat = () => {
  const { user } = useAuth();
  const [selectedSetor, setSelectedSetor] = useState<Setor>("TI");
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");

  const currentMessages = messages[selectedSetor] || [];

  const handleSend = () => {
    if (!input.trim()) return;
    const newMsg: Message = {
      id: Date.now(),
      autor: user?.nome || "Você",
      texto: input,
      hora: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      isMine: true,
    };
    setMessages(prev => ({
      ...prev,
      [selectedSetor]: [...(prev[selectedSetor] || []), newMsg],
    }));
    setInput("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Chat por Setor</h1>
        <p className="text-muted-foreground text-sm mt-1">Comunicação rápida entre equipes</p>
      </div>

      <div className="flex gap-4 h-[calc(100vh-220px)]">
        {/* Channels */}
        <div className="w-48 flex-shrink-0 rounded-xl border bg-card shadow-card overflow-y-auto">
          <div className="p-3 border-b">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Canais</p>
          </div>
          {setores.map(s => (
            <button
              key={s}
              onClick={() => setSelectedSetor(s)}
              className={cn(
                "w-full text-left px-3 py-2.5 text-sm transition-colors",
                selectedSetor === s
                  ? "bg-primary/5 text-primary font-medium border-r-2 border-primary"
                  : "text-muted-foreground hover:bg-muted/50"
              )}
            >
              # {s}
            </button>
          ))}
        </div>

        {/* Chat area */}
        <div className="flex-1 rounded-xl border bg-card shadow-card flex flex-col">
          <div className="p-4 border-b">
            <h3 className="font-display font-semibold text-foreground"># {selectedSetor}</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {currentMessages.length === 0 ? (
              <p className="text-center text-muted-foreground text-sm py-8">Nenhuma mensagem ainda. Comece a conversa!</p>
            ) : (
              currentMessages.map(msg => (
                <div key={msg.id} className={cn("flex", msg.isMine && "justify-end")}>
                  <div className={cn(
                    "max-w-[70%] rounded-xl px-4 py-2.5",
                    msg.isMine
                      ? "gradient-hero text-primary-foreground"
                      : "bg-muted"
                  )}>
                    {!msg.isMine && <p className="text-xs font-semibold mb-0.5">{msg.autor}</p>}
                    <p className="text-sm">{msg.texto}</p>
                    <p className={cn("text-[10px] mt-1", msg.isMine ? "text-primary-foreground/60" : "text-muted-foreground")}>{msg.hora}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="p-4 border-t">
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Mensagem para #${selectedSetor}...`}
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
