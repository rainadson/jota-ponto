import type { ExtratoMensal } from "@/lib/horas";
import { horaLisboa } from "@/lib/horas";

const ROTULOS_TIPO = {
  entrada: "Entrada",
  saida_almoco: "Saída almoço",
  volta_almoco: "Volta almoço",
  saida: "Saída",
} as const;

function formatarHoras(horas: number): string {
  const horasInteiras = Math.floor(horas);
  const minutos = Math.round((horas - horasInteiras) * 60);
  return `${horasInteiras}h${String(minutos).padStart(2, "0")}`;
}

function formatarData(data: string): string {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function ExtratoTable({ extrato }: { extrato: ExtratoMensal }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-neutral-50 text-neutral-500">
            <tr>
              <th className="px-4 py-2">Data</th>
              <th className="px-4 py-2">Entrada</th>
              <th className="px-4 py-2">Saída almoço</th>
              <th className="px-4 py-2">Volta almoço</th>
              <th className="px-4 py-2">Saída</th>
              <th className="px-4 py-2">Horas</th>
            </tr>
          </thead>
          <tbody>
            {extrato.dias.map((dia) => (
              <tr key={dia.data} className="border-b last:border-0">
                <td className="px-4 py-2">{formatarData(dia.data)}</td>
                <td className="px-4 py-2">
                  {dia.horarios.entrada ? horaLisboa(dia.horarios.entrada) : "—"}
                </td>
                <td className="px-4 py-2">
                  {dia.horarios.saida_almoco
                    ? horaLisboa(dia.horarios.saida_almoco)
                    : "—"}
                </td>
                <td className="px-4 py-2">
                  {dia.horarios.volta_almoco
                    ? horaLisboa(dia.horarios.volta_almoco)
                    : "—"}
                </td>
                <td className="px-4 py-2">
                  {dia.horarios.saida ? horaLisboa(dia.horarios.saida) : "—"}
                </td>
                <td className="px-4 py-2">
                  {dia.completo ? (
                    formatarHoras(dia.horas)
                  ) : (
                    <span className="text-amber-600">Incompleto</span>
                  )}
                </td>
              </tr>
            ))}
            {extrato.dias.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-neutral-400">
                  Nenhum registo neste mês.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="self-end rounded-lg bg-white px-4 py-3 text-sm font-medium text-neutral-900 shadow-sm">
        Total do mês: {formatarHoras(extrato.totalHoras)}
      </div>
    </div>
  );
}

export { ROTULOS_TIPO };
