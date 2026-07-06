import { SEQUENCIA_PONTO, type TipoPonto } from "./types";

const FUSO_HORARIO = "Europe/Lisbon";

export type RegistroMinimo = {
  tipo: TipoPonto;
  registado_em: string;
};

export type DiaExtrato = {
  data: string; // YYYY-MM-DD (calendário de Lisboa)
  horarios: Partial<Record<TipoPonto, string>>; // ISO de cada tipo batido no dia
  horas: number;
  completo: boolean;
};

export type ExtratoMensal = {
  dias: DiaExtrato[];
  totalHoras: number;
};

/** Data (YYYY-MM-DD) do instante, no calendário de Lisboa. */
export function dataLisboa(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: FUSO_HORARIO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

/** Hora (HH:mm) do instante, no fuso de Lisboa. */
export function horaLisboa(iso: string): string {
  return new Intl.DateTimeFormat("pt-PT", {
    timeZone: FUSO_HORARIO,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** Horas trabalhadas num dia, somando o período da manhã e o da tarde. Só conta se o dia tiver as 4 batidas. */
export function calcularHorasDia(
  horarios: Partial<Record<TipoPonto, string>>,
): { horas: number; completo: boolean } {
  const completo = SEQUENCIA_PONTO.every((tipo) => horarios[tipo]);

  if (!completo) return { horas: 0, completo: false };

  const entrada = new Date(horarios.entrada!).getTime();
  const saidaAlmoco = new Date(horarios.saida_almoco!).getTime();
  const voltaAlmoco = new Date(horarios.volta_almoco!).getTime();
  const saida = new Date(horarios.saida!).getTime();

  const horasManha = (saidaAlmoco - entrada) / 3_600_000;
  const horasTarde = (saida - voltaAlmoco) / 3_600_000;

  return { horas: horasManha + horasTarde, completo: true };
}

/** Agrupa registos por dia (calendário de Lisboa), mantendo o horário de cada tipo. */
export function agruparPorDia(
  registros: RegistroMinimo[],
): Map<string, Partial<Record<TipoPonto, string>>> {
  const porDia = new Map<string, Partial<Record<TipoPonto, string>>>();

  for (const registro of registros) {
    const dia = dataLisboa(registro.registado_em);
    if (!porDia.has(dia)) porDia.set(dia, {});
    porDia.get(dia)![registro.tipo] = registro.registado_em;
  }

  return porDia;
}

/** Extrato de um mês (ano/mes 1-12): um dia por cada data com pelo menos um registo, e o total de horas do mês. */
export function calcularExtratoMensal(
  registros: RegistroMinimo[],
  ano: number,
  mes: number,
): ExtratoMensal {
  const prefixoMes = `${ano}-${String(mes).padStart(2, "0")}`;

  const porDia = agruparPorDia(registros);

  const dias: DiaExtrato[] = [...porDia.entries()]
    .filter(([data]) => data.startsWith(prefixoMes))
    .map(([data, horarios]) => {
      const { horas, completo } = calcularHorasDia(horarios);
      return { data, horarios, horas, completo };
    })
    .sort((a, b) => a.data.localeCompare(b.data));

  const totalHoras = dias.reduce((soma, dia) => soma + dia.horas, 0);

  return { dias, totalHoras };
}

/** Tipos de ponto que faltam para completar o dia (usado para detetar pendências). */
export function tiposFaltantes(
  horarios: Partial<Record<TipoPonto, string>>,
): TipoPonto[] {
  return SEQUENCIA_PONTO.filter((tipo) => !horarios[tipo]);
}

/** Diferença (ms) entre a hora local do fuso indicado e UTC, no instante dado. */
function fusoOffsetMs(instanteUtc: Date, timeZone: string): number {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instanteUtc);

  const obter = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value);

  const comoUtc = Date.UTC(
    obter("year"),
    obter("month") - 1,
    obter("day"),
    obter("hour") === 24 ? 0 : obter("hour"),
    obter("minute"),
    obter("second"),
  );

  return comoUtc - instanteUtc.getTime();
}

/** Converte uma data+hora "de relógio" em Lisboa (ex: 2026-07-06, 14:30) para o instante UTC correspondente (ISO). */
export function lisboaParaUtcIso(dataStr: string, horaStr: string): string {
  const palpite = new Date(`${dataStr}T${horaStr}:00Z`);
  const offset = fusoOffsetMs(palpite, FUSO_HORARIO);
  return new Date(palpite.getTime() - offset).toISOString();
}
