import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  children: ReactNode;
}

const baseStyles =
  "font-medium py-4 px-6 rounded-full shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface w-full max-w-[90%] mx-auto";

const variants = {
  primary: "bg-accent-pink text-brand-burgundy hover:brightness-95 focus:ring-brand-burgundy",
  secondary: "bg-accent-green text-brand-forest hover:brightness-95 focus:ring-brand-forest",
};

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
