import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "@/components/core/LoginForm";

export const metadata: Metadata = {
  title: "Entrar - Regina Britto",
};

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "Não foi possível iniciar o login com Google. Tente novamente.",
  OAuthCallback: "Não foi possível concluir o login com Google. Tente novamente.",
  SessionRequired: "Sua sessão expirou. Entre novamente para continuar.",
  CredentialsSignin: "E-mail ou senha inválidos.",
  Default: "Não foi possível entrar. Tente novamente.",
};

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  const initialError = error ? (ERROR_MESSAGES[error] ?? ERROR_MESSAGES.Default) : undefined;

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:px-6 sm:py-16">
      <figure className="relative w-40 h-20 sm:w-48 sm:h-24 mx-auto mb-6 sm:mb-8">
        <Image
          src="/imgs/logo.png"
          alt="Regina Britto"
          fill
          priority
          sizes="(max-width: 640px) 160px, 192px"
          className="object-contain"
        />
      </figure>
      <LoginForm initialError={initialError} />
    </main>
  );
}
