import { Pin } from "lucide-react";
import { Comunicado } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const AnnouncementCard = ({ comunicado, onClick }: { comunicado: Comunicado; onClick?: () => void }) => {
  return (
    <div
      className={cn(
        "p-4 rounded-xl border bg-card shadow-card animate-fade-in transition-all hover:shadow-elevated cursor-pointer",
        comunicado.fixado && "border-primary/20 bg-primary/[0.02]"
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        {comunicado.fixado && (
          <Pin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-foreground text-sm truncate">{comunicado.titulo}</h4>
            <Badge variant="secondary" className="text-xs flex-shrink-0">{comunicado.setor}</Badge>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{comunicado.conteudo}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-muted-foreground">{comunicado.autor}</span>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs text-muted-foreground">{comunicado.data}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementCard;
