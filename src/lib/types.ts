export type Papel = "funcionario" | "admin";

export type TipoPonto = "entrada" | "saida_almoco" | "volta_almoco" | "saida";

export const SEQUENCIA_PONTO: TipoPonto[] = [
  "entrada",
  "saida_almoco",
  "volta_almoco",
  "saida",
];

export type Profile = {
  id: string;
  nome: string;
  papel: Papel;
  ativo: boolean;
};

export type LocalTrabalho = {
  id: string;
  nome: string;
  latitude: number;
  longitude: number;
  raio_metros: number;
};

export type RegistroPonto = {
  id: string;
  funcionario_id: string;
  tipo: TipoPonto;
  registado_em: string;
  latitude: number;
  longitude: number;
  accuracy_metros: number;
  local_id: string;
};
