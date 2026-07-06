/** Ano/mês (1-12) atuais no fuso de Lisboa. */
export function mesAtualLisboa(): { ano: number; mes: number } {
  const hoje = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Lisbon",
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date())
    .split("-");

  return { ano: Number(hoje[0]), mes: Number(hoje[1]) };
}

/** Parseia um valor de <input type="month"> (YYYY-MM); cai para o mês atual se inválido. */
export function parseMesParam(valor: string | undefined): { ano: number; mes: number } {
  if (valor && /^\d{4}-\d{2}$/.test(valor)) {
    const [ano, mes] = valor.split("-").map(Number);
    if (mes >= 1 && mes <= 12) return { ano, mes };
  }
  return mesAtualLisboa();
}

/** Intervalo (ISO UTC) generoso cobrindo o mês, com folga de 2 dias em cada ponta para não perder registos por causa do fuso horário. */
export function limitesConsultaMes(ano: number, mes: number): { de: string; ate: string } {
  const inicio = new Date(Date.UTC(ano, mes - 1, 1));
  inicio.setUTCDate(inicio.getUTCDate() - 2);

  const fim = new Date(Date.UTC(ano, mes, 1));
  fim.setUTCDate(fim.getUTCDate() + 2);

  return { de: inicio.toISOString(), ate: fim.toISOString() };
}

/** Intervalo (ISO UTC) generoso (1 dia de folga de cada lado) cobrindo um único dia (YYYY-MM-DD) em Lisboa. */
export function limitesConsultaDia(dataStr: string): { de: string; ate: string } {
  const [ano, mes, dia] = dataStr.split("-").map(Number);
  const de = new Date(Date.UTC(ano, mes - 1, dia - 1));
  const ate = new Date(Date.UTC(ano, mes - 1, dia + 2));
  return { de: de.toISOString(), ate: ate.toISOString() };
}
