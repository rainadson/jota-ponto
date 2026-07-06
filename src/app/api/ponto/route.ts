import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  encontrarLocalDentroDoRaio,
  proximoTipoPonto,
} from "@/lib/geofence";
import type { TipoPonto } from "@/lib/types";

const ACCURACY_MAX_METERS = Number(process.env.ACCURACY_MAX_METERS ?? 100);

function inicioDoDiaIso(): string {
  const agora = new Date();
  agora.setHours(0, 0, 0, 0);
  return agora.toISOString();
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false, error: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const tipo = body?.tipo as TipoPonto | undefined;
  const latitude = Number(body?.latitude);
  const longitude = Number(body?.longitude);
  const accuracy = Number(body?.accuracy);

  if (
    !tipo ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    !Number.isFinite(accuracy)
  ) {
    return NextResponse.json(
      { ok: false, error: "Dados de localização inválidos." },
      { status: 400 },
    );
  }

  const admin = createAdminClient();

  const { data: profile } = await admin
    .from("profiles")
    .select("id, papel, ativo")
    .eq("id", user.id)
    .single();

  if (!profile || profile.papel !== "funcionario" || !profile.ativo) {
    return NextResponse.json({ ok: false, error: "Conta sem permissão." }, { status: 403 });
  }

  if (accuracy > ACCURACY_MAX_METERS) {
    return NextResponse.json(
      {
        ok: false,
        error: `Precisão do GPS insuficiente (±${Math.round(accuracy)}m). Tente novamente ao ar livre.`,
      },
      { status: 422 },
    );
  }

  const { data: ultimoRegistro } = await admin
    .from("registros_ponto")
    .select("tipo")
    .eq("funcionario_id", user.id)
    .gte("registado_em", inicioDoDiaIso())
    .order("registado_em", { ascending: false })
    .limit(1)
    .maybeSingle();

  const tipoEsperado = proximoTipoPonto(ultimoRegistro?.tipo);

  if (tipoEsperado === null) {
    return NextResponse.json(
      { ok: false, error: "Todos os registos de hoje já foram feitos." },
      { status: 409 },
    );
  }

  if (tipo !== tipoEsperado) {
    return NextResponse.json(
      { ok: false, error: "Registo fora de ordem. Atualize a página." },
      { status: 409 },
    );
  }

  type VinculoLocal = {
    locais_trabalho: {
      id: string;
      latitude: number;
      longitude: number;
      raio_metros: number;
    } | null;
  };

  const { data: locaisVinculados } = await admin
    .from("funcionario_locais")
    .select("locais_trabalho(id, latitude, longitude, raio_metros)")
    .eq("funcionario_id", user.id)
    .returns<VinculoLocal[]>();

  const locais = (locaisVinculados ?? [])
    .map((v) => v.locais_trabalho)
    .filter((l): l is NonNullable<typeof l> => l !== null);

  if (locais.length === 0) {
    return NextResponse.json(
      {
        ok: false,
        error: "Nenhum local de trabalho vinculado à sua conta. Contacte o administrador.",
      },
      { status: 422 },
    );
  }

  const localValido = encontrarLocalDentroDoRaio(latitude, longitude, locais);

  if (!localValido) {
    return NextResponse.json(
      {
        ok: false,
        error: "Está fora da área permitida de todos os locais de trabalho vinculados.",
      },
      { status: 422 },
    );
  }

  const { data: registro, error: erroInsercao } = await admin
    .from("registros_ponto")
    .insert({
      funcionario_id: user.id,
      tipo,
      latitude,
      longitude,
      accuracy_metros: accuracy,
      local_id: localValido.id,
    })
    .select("registado_em")
    .single();

  if (erroInsercao || !registro) {
    return NextResponse.json(
      { ok: false, error: "Falha ao gravar o registo. Tente novamente." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, registado_em: registro.registado_em, tipo });
}
