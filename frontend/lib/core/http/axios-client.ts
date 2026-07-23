import axios, { AxiosError } from "axios";

/**
 * Instância única do axios usada por todos os gateways (nunca importar axios
 * direto em um componente ou em app/**). baseURL aponta para o backend Node
 * (repo/deploy separado) — ver docs/roadmap-nextjs-bdd.md.
 */
export const httpClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);
