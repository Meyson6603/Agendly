import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock3, CircleAlert } from "lucide-react";
import { getBusinessSignupStatus } from "@/services/business-subscription.service";

type ConfirmationPageProps = {
  searchParams: Promise<{ session_id?: string | string[] }>;
};

async function SignupConfirmation({ searchParams }: ConfirmationPageProps) {
  await connection();
  const { session_id: sessionId } = await searchParams;
  if (
    typeof sessionId !== "string" ||
    !sessionId.startsWith("cs_") ||
    sessionId.length > 255
  ) {
    notFound();
  }

  const signup = await getBusinessSignupStatus(sessionId);
  if (!signup) {
    notFound();
  }

  const provisioned = signup.status === "PROVISIONED" && Boolean(signup.company?.slug);
  const pending = signup.status === "PENDING";

  return (
    <main className="auth-page auth-confirmation-page">
      <section className="auth-content">
        <div className="auth-card">
          {provisioned ? (
            <>
              <CheckCircle2 aria-hidden="true" className="confirmation-icon" size={38} />
              <span className="auth-kicker">ASSINATURA CONFIRMADA</span>
              <h1>Seu espaço está pronto</h1>
              <p className="auth-description">
                Entre com o Google usando o mesmo e-mail informado no checkout para
                configurar sua empresa.
              </p>
              <div className="confirmation-actions">
                <Link className="button button-primary" href="/login">
                  Entrar com Google
                </Link>
                <Link
                  className="button button-outline"
                  href={`/${signup.company?.slug}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  Ver página pública
                </Link>
              </div>
            </>
          ) : pending ? (
            <>
              <Clock3 aria-hidden="true" className="confirmation-icon" size={38} />
              <span className="auth-kicker">PAGAMENTO EM PROCESSAMENTO</span>
              <h1>Estamos confirmando</h1>
              <p className="auth-description">
                A confirmação pode levar alguns instantes. Atualize esta página depois
                para continuar.
              </p>
            </>
          ) : (
            <>
              <CircleAlert aria-hidden="true" className="confirmation-icon" size={38} />
              <span className="auth-kicker">ASSINATURA NÃO CONCLUÍDA</span>
              <h1>O pagamento não foi confirmado</h1>
              <p className="auth-description">
                Você pode voltar ao cadastro e tentar novamente. Nenhuma empresa foi
                criada.
              </p>
              <Link className="button button-primary" href="/cadastro">
                Voltar ao cadastro
              </Link>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default function SignupConfirmationPage(props: ConfirmationPageProps) {
  return (
    <Suspense
      fallback={
        <main className="auth-page auth-confirmation-page">
          <section className="auth-content">
            <div className="auth-card">Carregando confirmação...</div>
          </section>
        </main>
      }
    >
      <SignupConfirmation {...props} />
    </Suspense>
  );
}
