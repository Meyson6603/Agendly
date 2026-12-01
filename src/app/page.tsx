import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  Clock3,
  HeartHandshake,
  Sparkles,
} from "lucide-react";
import { DashboardPreview } from "@/components/dashboard-preview";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SiteHeader } from "@/components/site-header";
import { businessPlanValues, businessPlans } from "@/lib/business-plans";

const planPrice = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <ScrollReveal />
        <section className="hero-section">
          <div aria-hidden="true" className="hero-orb hero-orb-one" />
          <div aria-hidden="true" className="hero-orb hero-orb-two" />
          <div className="hero-grid container">
            <div className="hero-copy">
              <span className="eyebrow">
                <Sparkles size={14} /> Sua rotina em boas mãos
              </span>
              <h1>
                Sua agenda cheia.
                <br />
                <span>Seu dia mais leve.</span>
              </h1>
              <p>
                Agendly ajuda você a organizar horários, cuidar dos seus clientes e ter
                mais espaço para fazer o que ama.
              </p>
              <div className="hero-actions">
                <Link className="button button-primary" href="/cadastro">
                  Organize sua agenda <ArrowRight size={17} />
                </Link>
                <a className="button button-outline" href="#recursos">
                  Conheça a plataforma
                </a>
              </div>
              <div className="hero-proof">
                <span className="proof-check">
                  <Check size={13} />
                </span>
                Feito para pequenos negócios e profissionais independentes
              </div>
            </div>
            <DashboardPreview />
          </div>
          <div className="hero-bottom container" data-scroll-reveal>
            <span>Menos tempo organizando.</span>
            <span className="hero-bottom-line" />
            <span>Mais tempo fazendo acontecer.</span>
          </div>
        </section>

        <section aria-label="Benefícios" className="benefit-strip">
          <div className="benefit-items container" data-scroll-reveal>
            <span>
              <CalendarCheck2 size={18} /> Agendamentos em um só lugar
            </span>
            <span>
              <Clock3 size={18} /> Sua rotina, no seu ritmo
            </span>
            <span>
              <HeartHandshake size={18} /> Clientes bem atendidos
            </span>
          </div>
        </section>

        <section className="section features-section" id="recursos">
          <div className="container">
            <div className="section-heading" data-scroll-reveal>
              <span className="eyebrow">Tudo mais simples</span>
              <h2>
                O cuidado com seu negócio começa <span>por aqui.</span>
              </h2>
              <p>
                Uma visão clara do seu dia, sem planilhas espalhadas e sem complicação.
              </p>
            </div>
            <div className="feature-grid">
              <article className="feature-card" data-scroll-reveal>
                <span className="feature-icon">
                  <CalendarCheck2 size={21} />
                </span>
                <h3>Agenda organizada</h3>
                <p>
                  Visualize seus horários e encontre o espaço certo para cada atendimento.
                </p>
              </article>
              <article className="feature-card" data-scroll-reveal>
                <span className="feature-icon feature-icon-warm">
                  <HeartHandshake size={21} />
                </span>
                <h3>Relacionamento próximo</h3>
                <p>Tenha as informações importantes de cada cliente sempre à mão.</p>
              </article>
              <article className="feature-card" data-scroll-reveal>
                <span className="feature-icon feature-icon-soft">
                  <Sparkles size={21} />
                </span>
                <h3>Mais tempo para você</h3>
                <p>Deixe a organização mais leve e foque no trabalho que você ama.</p>
              </article>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="pricing-title"
          className="section pricing-section"
          id="planos"
        >
          <div className="container">
            <div className="section-heading" data-scroll-reveal>
              <span className="eyebrow">Planos para cada etapa</span>
              <h2 id="pricing-title">Escolha o tamanho certo para sua equipe.</h2>
              <p>
                Mensalidades claras, definidas pelo número de profissionais do seu
                negócio.
              </p>
            </div>
            <div className="pricing-grid">
              {businessPlanValues.map((planId) => {
                const plan = businessPlans[planId];

                return (
                  <article
                    aria-labelledby={`plan-${planId}`}
                    className="pricing-card"
                    data-scroll-reveal
                    key={planId}
                  >
                    <h3 id={`plan-${planId}`}>{plan.name}</h3>
                    <p className="pricing-capacity">{plan.summary}</p>
                    <p className="pricing-amount">
                      <strong>{planPrice.format(plan.priceCents / 100)}</strong>
                      <span>/ mês</span>
                    </p>
                    <ul className="pricing-details">
                      <li>
                        <Check aria-hidden="true" size={16} />
                        {plan.summary}
                      </li>
                      <li>
                        <Check aria-hidden="true" size={16} />
                        Cobrança mensal
                      </li>
                    </ul>
                    <Link
                      className="button button-outline"
                      href={`/cadastro?plano=${planId}`}
                    >
                      Continuar para cadastro <ArrowRight size={16} />
                    </Link>
                  </article>
                );
              })}
            </div>
            <p className="pricing-note">Selecione seu plano no cadastro da empresa.</p>
          </div>
        </section>

        <section className="section audience-section" id="segmentos">
          <div className="audience-card container" data-scroll-reveal>
            <div>
              <span className="eyebrow">Seu espaço, suas regras</span>
              <h2>Um jeito mais leve de cuidar de cada atendimento.</h2>
              <p>
                Para barbearias, salões, nail designers, estúdios de estética e
                profissionais que trabalham com hora marcada.
              </p>
            </div>
            <Link className="button button-primary" href="/cadastro">
              Quero conhecer <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>
      <footer className="site-footer" id="sobre">
        <div className="footer-content container" data-scroll-reveal>
          <span>© 2026 Agendly. Feito para a sua rotina.</span>
          <span>Agendamentos com mais cuidado.</span>
        </div>
      </footer>
    </>
  );
}
