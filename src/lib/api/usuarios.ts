import type { User } from "@/lib/mock-data";

const API_URL = import.meta.env.PROD ? (import.meta.env.VITE_API_URL || "") : (import.meta.env.VITE_API_URL || "http://localhost:3001");

const parseErrorMessage = async (response: Response, fallback: string) => {
  try {
    const data = await response.json();
    return data?.message || fallback;
  } catch {
    return fallback;
  }
};

export const getUsuarios = async (): Promise<User[]> => {
  const response = await fetch(`${API_URL}/api/usuarios`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao buscar usuarios"));
  }
  return response.json();
};

export const createUsuario = async (payload: {
  nome: string;
  email: string;
  role: User["role"];
  setor: User["setor"];
  aniversario: string;
  password: string;
}) => {
  const response = await fetch(`${API_URL}/api/usuarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao criar usuario"));
  }
  return response.json();
};

export const updateUsuario = async (
  id: string,
  payload: {
    nome: string;
    email: string;
    role: User["role"];
    setor: User["setor"];
    aniversario: string;
    password?: string;
  }
) => {
  const response = await fetch(`${API_URL}/api/usuarios/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao atualizar usuario"));
  }
  return response.json();
};

export const deleteUsuario = async (id: string) => {
  const response = await fetch(`${API_URL}/api/usuarios/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Erro ao remover usuario"));
  }
  return response.json();
};
