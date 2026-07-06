import type { ButtonHTMLAttributes } from "react";

type Variante = "primaria" | "secundaria" | "texto";

const VARIANTES: Record<Variante, string> = {
  primaria:
    "bg-azul-profundo text-papel hover:bg-[#0c2540] disabled:hover:bg-azul-profundo",
  secundaria:
    "border border-azul-profundo text-azul-profundo bg-transparent hover:bg-azul-lavado",
  texto: "text-azul-medio underline underline-offset-2 hover:text-azul-profundo",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
};

export function Button({ variante = "primaria", className = "", ...props }: ButtonProps) {
  const base =
    variante === "texto"
      ? "text-sm font-medium disabled:opacity-50"
      : "inline-flex items-center justify-center gap-2 rounded-card px-4 py-2.5 text-sm font-semibold uppercase tracking-wide transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none";

  return <button className={`${base} ${VARIANTES[variante]} ${className}`} {...props} />;
}
