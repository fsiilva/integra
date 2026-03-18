import type { User } from "@/lib/mock-data";

const API_URL = import.meta.env.PROD ? (import.meta.env.VITE_API_URL || "") : (import.meta.env.VITE_API_URL || "http://localhost:3001");

export const loginApi = async (email: string, password: string): Promise<User> => {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error("Credenciais invalidas");
  }

  const data = await response.json();
  return data.user as User;
};
