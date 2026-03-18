export interface Desconto {
  id: number;
  colaboradorNome: string;
  colaboradorEmail: string;
  descricao: string;
  valor: number;
  referencia: string;
  observacao?: string | null;
  criadoPorNome: string;
  criadoPorEmail: string;
  criadoPorSetor: string;
  criadoEm: string;
}

export interface RelatorioDescontos {
  inicio: string;
  fim: string;
  totalRegistros: number;
  valorTotal: number;
  descontos: Array<{
    id: number;
    colaboradorNome: string;
    colaboradorEmail: string;
    descricao: string;
    valor: number;
    referencia: string;
    criadoPorNome: string;
  }>;
}

const API_URL = import.meta.env.PROD ? (import.meta.env.VITE_API_URL || "") : (import.meta.env.VITE_API_URL || "http://localhost:3001");

const parseErrorMessage = async (response: Response, fallback: string) => {
  try {
    const data = await response.json();
    return data?.message || fallback;
  } catch {
    return fallback;
  }
};

export const getDescontos = async (params: {
  userEmail: string;
  userSetor: string;
}): Promise<Desconto[]> => {
  const search = new URLSearchParams({
    userEmail: params.userEmail,
    userSetor: params.userSetor,
  });
  const response = await fetch(`${API_URL}/api/descontos?${search.toString()}`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao buscar descontos"));
  }
  return response.json();
};

export const createDesconto = async (payload: {
  colaboradorNome: string;
  colaboradorEmail: string;
  descricao: string;
  valor: number;
  referencia: string;
  observacao?: string;
  criadoPorNome: string;
  criadoPorEmail: string;
  criadoPorSetor: string;
}) => {
  const response = await fetch(`${API_URL}/api/descontos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao criar desconto"));
  }

  return response.json();
};

export const updateDesconto = async (
  id: number,
  payload: {
    colaboradorNome: string;
    colaboradorEmail: string;
    descricao: string;
    valor: number;
    referencia: string;
    observacao?: string;
    userEmail: string;
    userSetor: string;
  }
) => {
  const response = await fetch(`${API_URL}/api/descontos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao atualizar desconto"));
  }

  return response.json();
};

export const deleteDesconto = async (
  id: number,
  payload: { userEmail: string; userSetor: string }
) => {
  const response = await fetch(`${API_URL}/api/descontos/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao excluir desconto"));
  }

  return response.json();
};

export const getRelatorioDescontos = async (params: {
  inicio: string;
  fim: string;
  userSetor: string;
}): Promise<RelatorioDescontos> => {
  const search = new URLSearchParams({
    inicio: params.inicio,
    fim: params.fim,
    userSetor: params.userSetor,
  });

  const response = await fetch(`${API_URL}/api/descontos/relatorio?${search.toString()}`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao gerar relatorio"));
  }
  return response.json();
};
