import Link from "next/link";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-content container">
        <Brand />
        <nav aria-label="Navegação principal" className="main-nav">
          <a href="#recursos">Recursos</a>
          <a href="#planos">Planos</a>
          <a href="#segmentos">Para quem</a>
          <a href="#sobre">Sobre</a>
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <Link className="button button-quiet header-login" href="/login">
            Entrar
          </Link>
          <a className="button button-primary header-signup" href="#planos">
            Ver planos
          </a>
        </div>
      </div>
    </header>
  );
}
