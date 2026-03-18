import type { Chamado } from "@/lib/mock-data";

const API_URL = import.meta.env.PROD ? (import.meta.env.VITE_API_URL || "") : (import.meta.env.VITE_API_URL || "http://localhost:3001");

const parseErrorMessage = async (response: Response, fallback: string) => {
  try {
    const data = await response.json();
    return data?.message || fallback;
  } catch {
    return fallback;
  }
};

const normalizeChamadoDate = (value: string) => (value?.includes("T") ? value.split("T")[0] : value);

const normalizeChamado = (chamado: Chamado): Chamado => ({
  ...chamado,
  dataCriacao: normalizeChamadoDate(chamado.dataCriacao),
  dataAtualizacao: normalizeChamadoDate(chamado.dataAtualizacao),
});

export const getChamados = async (): Promise<Chamado[]> => {
  const response = await fetch(`${API_URL}/api/chamados`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao buscar chamados"));
  }
  const data = (await response.json()) as Chamado[];
  return data.map(normalizeChamado);
};

export const getChamadoById = async (id: string): Promise<Chamado> => {
  const response = await fetch(`${API_URL}/api/chamados/${id}`);
  if (response.status === 404) {
    throw new Error("Chamado nao encontrado");
  }
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao buscar chamado"));
  }
  const data = (await response.json()) as Chamado;
  return normalizeChamado(data);
};

export const createChamado = async (payload: {
  titulo: string;
  descricao: string;
  prioridade: Chamado["prioridade"];
}): Promise<Chamado> => {
  const response = await fetch(`${API_URL}/api/chamados`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao criar chamado"));
  }

  const data = (await response.json()) as Chamado;
  return normalizeChamado(data);
};

export const updateChamadoStatus = async (
  id: string,
  payload: { status: Chamado["status"]; userSetor: string }
): Promise<Chamado> => {
  const response = await fetch(`${API_URL}/api/chamados/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao atualizar status do chamado"));
  }

  const data = (await response.json()) as Chamado;
  return normalizeChamado(data);
};
