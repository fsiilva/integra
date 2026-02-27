import { FolderOpen, Upload, FileText, FileSpreadsheet, FileImage } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const folders = [
  { nome: "Comercial", arquivos: 12, icon: "📊" },
  { nome: "Logística", arquivos: 8, icon: "🚛" },
  { nome: "Financeiro", arquivos: 24, icon: "💰" },
  { nome: "RH", arquivos: 18, icon: "👥" },
  { nome: "Jurídico", arquivos: 6, icon: "⚖️" },
  { nome: "Compras", arquivos: 10, icon: "🛒" },
  { nome: "Projetos", arquivos: 15, icon: "📐" },
  { nome: "TI", arquivos: 20, icon: "💻" },
  { nome: "Diretoria", arquivos: 5, icon: "🏢" },
];

const recentFiles = [
  { nome: "Relatório Mensal Fev/2026.pdf", setor: "Financeiro", data: "2026-02-27", tamanho: "2.4 MB", icon: FileText },
  { nome: "Planilha de Custos Q1.xlsx", setor: "Compras", data: "2026-02-26", tamanho: "1.1 MB", icon: FileSpreadsheet },
  { nome: "Manual de Processos v3.pdf", setor: "RH", data: "2026-02-25", tamanho: "5.2 MB", icon: FileText },
  { nome: "Planta Baixa Galpão.png", setor: "Projetos", data: "2026-02-24", tamanho: "8.7 MB", icon: FileImage },
];

const Documentos = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Documentos</h1>
          <p className="text-muted-foreground text-sm mt-1">Acesse e gerencie arquivos por setor</p>
        </div>
        <Button className="gradient-hero text-primary-foreground gap-2">
          <Upload className="h-4 w-4" />
          Upload
        </Button>
      </div>

      {/* Folders grid */}
      <div>
        <h2 className="text-sm font-display font-semibold text-foreground mb-3 flex items-center gap-2">
          <FolderOpen className="h-4 w-4 text-primary" /> Pastas por Setor
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {folders.map(f => (
            <button
              key={f.nome}
              className="p-4 rounded-xl border bg-card shadow-card hover:shadow-elevated transition-all text-left group"
            >
              <span className="text-2xl">{f.icon}</span>
              <p className="text-sm font-medium text-foreground mt-2 group-hover:text-primary transition-colors">{f.nome}</p>
              <p className="text-xs text-muted-foreground">{f.arquivos} arquivos</p>
            </button>
          ))}
        </div>
      </div>

      {/* Recent files */}
      <div>
        <h2 className="text-sm font-display font-semibold text-foreground mb-3">Arquivos Recentes</h2>
        <div className="rounded-xl border bg-card shadow-card divide-y">
          {recentFiles.map((f, i) => (
            <div key={i} className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors">
              <div className="p-2 rounded-lg bg-primary/5">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{f.nome}</p>
                <p className="text-xs text-muted-foreground">{f.tamanho}</p>
              </div>
              <Badge variant="secondary" className="text-xs">{f.setor}</Badge>
              <span className="text-xs text-muted-foreground">{f.data}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Documentos;
