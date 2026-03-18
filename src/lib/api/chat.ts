export interface ChatCanal {
  id: number;
  nome: string;
  setor: string;
}

export interface ChatMensagem {
  id: number;
  canalId?: number;
  autorId: string;
  autorNome: string;
  destinatarioId?: string;
  destinatarioNome?: string;
  texto: string;
  enviadoEm: string;
}

export interface ChatNaoLida {
  userId: string;
  total: number;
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

export const getChatCanais = async (): Promise<ChatCanal[]> => {
  const response = await fetch(`${API_URL}/api/chat/canais`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao buscar canais"));
  }
  return response.json();
};

export const getMensagensCanal = async (canalId: number): Promise<ChatMensagem[]> => {
  const response = await fetch(`${API_URL}/api/chat/mensagens?canalId=${canalId}`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao buscar mensagens"));
  }
  return response.json();
};

export const sendMensagemCanal = async (payload: {
  canalId: number;
  autorId: string;
  autorNome: string;
  texto: string;
}) => {
  const response = await fetch(`${API_URL}/api/chat/mensagens`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao enviar mensagem"));
  }
  return response.json();
};

export const getMensagensPrivadas = async (userId: string, otherUserId: string): Promise<ChatMensagem[]> => {
  const params = new URLSearchParams({ userId, otherUserId });
  const response = await fetch(`${API_URL}/api/chat/privadas?${params.toString()}`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao buscar mensagens privadas"));
  }
  return response.json();
};

export const sendMensagemPrivada = async (payload: {
  autorId: string;
  autorNome: string;
  destinatarioId: string;
  destinatarioNome: string;
  texto: string;
}) => {
  const response = await fetch(`${API_URL}/api/chat/privadas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao enviar mensagem privada"));
  }
  return response.json();
};

export const getNaoLidasPrivadas = async (userId: string): Promise<ChatNaoLida[]> => {
  const response = await fetch(`${API_URL}/api/chat/privadas/nao-lidas?userId=${encodeURIComponent(userId)}`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao buscar nao lidas"));
  }
  return response.json();
};
