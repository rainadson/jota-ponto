import { aceitarConsentimento } from "./actions";

export default function ConsentimentoPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow">
        <h1 className="mb-4 text-xl font-semibold text-neutral-900">
          Uso da sua localização
        </h1>

        <div className="mb-6 flex flex-col gap-3 text-sm text-neutral-700">
          <p>
            Para registar o ponto, esta aplicação recolhe a localização do seu
            telemóvel no momento de cada registo (entrada, saídas e regresso
            do almoço).
          </p>
          <p>
            Essa localização é usada apenas para confirmar que o registo foi
            feito num dos locais de trabalho autorizados, e fica associada ao
            seu registo de ponto para consulta pelo administrador da empresa.
          </p>
          <p>
            Ao continuar, você concorda com esta recolha de dados de
            localização para esta finalidade.
          </p>
        </div>

        <form action={aceitarConsentimento}>
          <button
            type="submit"
            className="w-full rounded bg-neutral-900 px-4 py-2 text-base font-medium text-white"
          >
            Concordo e quero continuar
          </button>
        </form>
      </div>
    </main>
  );
}
