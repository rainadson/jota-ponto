/** O "carimbo" de confirmação: aparece quando um ponto é registado com sucesso. */
export function StampMark({ rotulo, horario }: { rotulo: string; horario: string }) {
  return (
    <div className="flex justify-center py-2">
      <div className="animar-carimbo flex h-36 w-36 -rotate-6 flex-col items-center justify-center gap-1 rounded-full border-[3px] border-double border-carimbo-verde px-3 text-center text-carimbo-verde">
        <span className="font-display text-[0.55rem] leading-tight tracking-[0.15em] uppercase">
          {rotulo}
        </span>
        <span className="font-mono text-2xl font-semibold text-tinta">{horario}</span>
        <span className="text-[0.55rem] font-medium uppercase tracking-[0.15em]">
          Registado
        </span>
      </div>
    </div>
  );
}
