export type UserRole = "admin" | "ti" | "gestor" | "colaborador";

export type Setor = "Comercial" | "Logística" | "Financeiro" | "RH" | "Jurídico" | "Compras" | "Projetos" | "Oficina" | "TI" | "Diretoria";

export interface User {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  setor: Setor;
  avatar?: string;
  aniversario: string; // MM-DD
}

export interface Comunicado {
  id: string;
  titulo: string;
  conteudo: string;
  autor: string;
  setor: Setor;
  data: string;
  fixado: boolean;
}

export interface Chamado {
  id: string;
  titulo: string;
  descricao: string;
  status: "aberto" | "em_andamento" | "resolvido";
  prioridade: "baixa" | "media" | "alta" | "critica";
  autor: string;
  setor: Setor;
  dataCriacao: string;
  dataAtualizacao: string;
}

export interface Evento {
  id: string;
  titulo: string;
  data: string;
  tipo: "reuniao" | "evento" | "aviso";
  setor?: Setor;
}

export const mockUsers: User[] = [
  { id: "1", nome: "Carlos Silva", email: "carlos@integra.com", role: "admin", setor: "Diretoria", aniversario: "02-15" },
  { id: "2", nome: "Ana Souza", email: "ana@integra.com", role: "ti", setor: "TI", aniversario: "02-28" },
  { id: "3", nome: "Marcos Lima", email: "marcos@integra.com", role: "gestor", setor: "Comercial", aniversario: "03-10" },
  { id: "4", nome: "Juliana Costa", email: "juliana@integra.com", role: "colaborador", setor: "RH", aniversario: "02-20" },
  { id: "5", nome: "Roberto Alves", email: "roberto@integra.com", role: "colaborador", setor: "Logística", aniversario: "02-05" },
  { id: "6", nome: "Fernanda Dias", email: "fernanda@integra.com", role: "gestor", setor: "Financeiro", aniversario: "04-12" },
  { id: "7", nome: "Pedro Santos", email: "pedro@integra.com", role: "colaborador", setor: "Projetos", aniversario: "02-27" },
];

export const mockComunicados: Comunicado[] = [
  { id: "1", titulo: "Nova Política de Home Office", conteudo: "A partir de março, a empresa adotará o modelo híbrido com 3 dias presenciais.", autor: "Carlos Silva", setor: "Diretoria", data: "2026-02-27", fixado: true },
  { id: "2", titulo: "Treinamento de Segurança Digital", conteudo: "Todos os colaboradores devem completar o treinamento até o final do mês.", autor: "Ana Souza", setor: "TI", data: "2026-02-25", fixado: false },
  { id: "3", titulo: "Confraternização de Março", conteudo: "A confraternização será no dia 15/03 no espaço gourmet da empresa.", autor: "Juliana Costa", setor: "RH", data: "2026-02-24", fixado: false },
  { id: "4", titulo: "Atualização do Sistema ERP", conteudo: "O sistema ERP será atualizado no próximo final de semana. Salvem seus trabalhos.", autor: "Ana Souza", setor: "TI", data: "2026-02-23", fixado: true },
];

export const mockChamados: Chamado[] = [
  { id: "CH-001", titulo: "Computador não liga", descricao: "O computador da estação 12 não está ligando.", status: "aberto", prioridade: "alta", autor: "Marcos Lima", setor: "Comercial", dataCriacao: "2026-02-27", dataAtualizacao: "2026-02-27" },
  { id: "CH-002", titulo: "Acesso ao sistema bloqueado", descricao: "Não consigo acessar o ERP após a atualização.", status: "em_andamento", prioridade: "critica", autor: "Fernanda Dias", setor: "Financeiro", dataCriacao: "2026-02-26", dataAtualizacao: "2026-02-27" },
  { id: "CH-003", titulo: "Impressora com defeito", descricao: "Impressora do 2º andar não imprime colorido.", status: "resolvido", prioridade: "media", autor: "Juliana Costa", setor: "RH", dataCriacao: "2026-02-24", dataAtualizacao: "2026-02-26" },
  { id: "CH-004", titulo: "Solicitar novo monitor", descricao: "Preciso de um monitor adicional para trabalho com planilhas.", status: "aberto", prioridade: "baixa", autor: "Roberto Alves", setor: "Logística", dataCriacao: "2026-02-27", dataAtualizacao: "2026-02-27" },
  { id: "CH-005", titulo: "VPN não conecta", descricao: "A VPN apresenta erro ao tentar conectar remotamente.", status: "em_andamento", prioridade: "alta", autor: "Pedro Santos", setor: "Projetos", dataCriacao: "2026-02-25", dataAtualizacao: "2026-02-26" },
];

export const mockEventos: Evento[] = [
  { id: "1", titulo: "Reunião de Planejamento Q2", data: "2026-03-02", tipo: "reuniao", setor: "Diretoria" },
  { id: "2", titulo: "Workshop de Inovação", data: "2026-03-05", tipo: "evento" },
  { id: "3", titulo: "Deadline: Relatório Financeiro", data: "2026-03-10", tipo: "aviso", setor: "Financeiro" },
  { id: "4", titulo: "Integração novos colaboradores", data: "2026-03-08", tipo: "evento", setor: "RH" },
];

export const currentUser: User = mockUsers[0];
