import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { aceitarConsentimento } from "./actions";

export default function ConsentimentoPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-azul-lavado px-4">
      <div className="w-full max-w-md">
        <div className="filete-azulejo rounded-t-card" />
        <Card
          bilhete
          corFundo="var(--color-azul-lavado)"
          className="rounded-t-none p-6 pt-5"
        >
          <h1 className="mb-4 font-display text-base tracking-wide text-azul-profundo">
            USO DA SUA LOCALIZAÇÃO
          </h1>

          <div className="mb-6 flex flex-col gap-3 text-sm text-tinta/80">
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
            <Button type="submit" className="w-full">
              Concordo e quero continuar
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
