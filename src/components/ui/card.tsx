import type { CSSProperties, HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  bilhete?: boolean;
  /** Cor do fundo atrás do cartão, usada para recortar os "furos" do bilhete. Default: papel. */
  corFundo?: string;
};

/** Cartão base do sistema. Com `bilhete`, ganha a perfuração no topo (usado nas telas de bater ponto/login). */
export function Card({ bilhete = false, corFundo, className = "", style, ...props }: CardProps) {
  const estilo: CSSProperties = corFundo
    ? { ...style, ["--cor-furo" as string]: corFundo }
    : style ?? {};

  return (
    <div
      style={estilo}
      className={`rounded-card border border-azul-profundo/10 bg-white shadow-[0_1px_2px_rgba(15,47,82,0.06)] ${
        bilhete ? "borda-bilhete overflow-hidden" : ""
      } ${className}`}
      {...props}
    />
  );
}
