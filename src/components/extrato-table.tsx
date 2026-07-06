import type { ExtratoMensal } from "@/lib/horas";
import { horaLisboa } from "@/lib/horas";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-azul-profundo/10 bg-azul-lavado text-azul-profundo">
            <tr>
              <th className="px-4 py-2 font-semibold">Data</th>
              <th className="px-4 py-2 font-semibold">Entrada</th>
              <th className="px-4 py-2 font-semibold">Saída almoço</th>
              <th className="px-4 py-2 font-semibold">Volta almoço</th>
              <th className="px-4 py-2 font-semibold">Saída</th>
              <th className="px-4 py-2 font-semibold">Horas</th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {extrato.dias.map((dia) => (
              <tr key={dia.data} className="border-b border-azul-profundo/5 last:border-0">
                <td className="px-4 py-2 font-sans">{formatarData(dia.data)}</td>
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
                    <Badge tom="ambar" className="font-sans">
                      Incompleto
                    </Badge>
                  )}
                </td>
              </tr>
            ))}
            {extrato.dias.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center font-sans text-tinta/40">
                  Nenhum registo neste mês.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      <div className="self-end rounded-card bg-azul-profundo px-4 py-3 font-mono text-sm font-medium text-papel">
        Total do mês: {formatarHoras(extrato.totalHoras)}
      </div>
    </div>
  );
}

export { ROTULOS_TIPO };
