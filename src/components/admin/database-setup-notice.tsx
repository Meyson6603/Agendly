import { Database, ExternalLink } from "lucide-react";

export function DatabaseSetupNotice() {
  return (
    <section className="database-notice">
      <span className="database-notice-icon">
        <Database aria-hidden="true" size={22} />
      </span>
      <div>
        <span className="eyebrow">Próxima configuração</span>
        <h1>Conecte seu banco Neon</h1>
        <p>
          O painel está protegido e pronto. Para carregar e cadastrar empresas, configure
          as conexões do Neon e aplique a migration inicial.
        </p>
        <ol>
          <li>Coloque a URL pooled do Neon em DATABASE_URL.</li>
          <li>Coloque a URL direta em DIRECT_URL.</li>
          <li>Execute npm run db:migrate:dev.</li>
        </ol>
        <a
          className="database-doc-link"
          href="https://neon.tech/docs/connect/connect-from-any-app"
          rel="noreferrer"
          target="_blank"
        >
          Ver como obter as URLs do Neon <ExternalLink size={14} />
        </a>
      </div>
    </section>
  );
}
