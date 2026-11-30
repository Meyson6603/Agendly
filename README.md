# Agendly

Agendly é um SaaS de agendamentos para barbearias, salões, estúdios de unhas,
espaços de estética e outros negócios que atendem com hora marcada.

## Funcionalidades

- Cadastro e login de empresas por e-mail/senha.
- Login e criação de contas de clientes por e-mail/senha ou Google.
- Painel da empresa para cadastrar serviços, profissionais e horários semanais.
- Página pública de agendamento por empresa, com horários calculados no fuso
  `America/Sao_Paulo`.
- Reserva protegida contra conflitos e confirmação somente após pagamento
  aprovado.
- Stripe Connect com Checkout para Pix e cartões. Cada negócio recebe na própria
  conta conectada; cancelamentos pelo negócio solicitam estorno integral.
- Painel do cliente para consultar agendamentos e retomar pagamentos pendentes.
- Painel administrativo restrito ao endereço `ADMIN_EMAIL`.
- Tema claro/escuro e telas responsivas.

Verificação de e-mail e recuperação de senha ainda não fazem parte desta versão.
Pagamentos reais exigem uma conta Stripe aprovada, configuração do Connect e
segredos válidos em cada ambiente; sem isso, a reserva fica indisponível.

## Requisitos

- Node.js 20.9 ou superior
- npm
- PostgreSQL (Neon recomendado para Vercel)
- Credenciais OAuth do Google
- Conta Stripe com Connect habilitado para Brasil

## Executar localmente

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Preencha as variáveis de ambiente em `.env.local` e abra
<http://localhost:3000>.

## Rotas

| Caminho                | Descrição                                                         |
| ---------------------- | ----------------------------------------------------------------- |
| `/`                    | Página inicial                                                    |
| `/login`               | Acesso de empresas, clientes e administrador                      |
| `/cadastro`            | Cadastro de empresa                                               |
| `/cadastro/cliente`    | Cadastro de cliente                                               |
| `/dashboard`           | Serviços, profissionais, horários, pagamentos e agenda da empresa |
| `/cliente`             | Agendamentos do cliente                                           |
| `/agendar/[slug]`      | Página pública para consultar horários e reservar                 |
| `/admin`               | Painel administrativo                                             |
| `/admin/empresas/nova` | Cadastro administrativo de empresa                                |
| `/api/webhooks/stripe` | Webhook de pagamentos e estornos                                  |

## Variáveis de ambiente

Copie os nomes de `.env.example`; nunca coloque segredos no repositório, no
front-end ou em mensagens:

- `AUTH_GOOGLE_ID` e `AUTH_GOOGLE_SECRET`: cliente OAuth do Google.
- `AUTH_SECRET`: segredo de sessão do Auth.js.
- `ADMIN_EMAIL`: único e-mail autorizado ao painel `/admin`.
- `DATABASE_URL`: conexão pooled do Neon usada pela aplicação.
- `DIRECT_URL`: conexão direta usada pelo Prisma Migrate.
- `APP_URL`: URL pública do app (obrigatória em produção e HTTPS).
- `STRIPE_SECRET_KEY`: chave secreta Stripe do ambiente.
- `STRIPE_WEBHOOK_SECRET`: segredo do endpoint Connect que recebe eventos
  enviados por contas conectadas.

### Google OAuth

No Google Cloud Console, autorize:

```text
http://localhost:3000/api/auth/callback/google
```

Em produção, adicione também
`https://seu-dominio/api/auth/callback/google`. O endereço configurado em
`ADMIN_EMAIL` é reconhecido como administrador; outros primeiros acessos Google
criam uma conta de cliente. Uma empresa já cadastrada pode usar Google com o
mesmo e-mail da conta.

### Banco de dados

Configure um projeto PostgreSQL, preferencialmente Neon:

1. Use a URL pooled do Neon em `DATABASE_URL`.
2. Use a URL direta em `DIRECT_URL`.
3. Gere o cliente com `npm run db:generate`.
4. Em desenvolvimento, crie/aplique migrations com `npm run db:migrate:dev`.
5. Em deploy, aplique as migrations versionadas com `npm run db:migrate:deploy`.

O runtime usa Prisma com o adaptador Neon; o acesso ao banco fica em
`src/repositories`, regras de negócio em `src/services` e validação de entrada
em `src/lib/schemas`.

### Stripe Connect (Pix e cartões)

1. Crie uma conta Stripe e habilite o Connect para o Brasil.
2. Configure `STRIPE_SECRET_KEY` e `APP_URL` no ambiente local.
3. Para testar localmente, instale a Stripe CLI e encaminhe eventos Connect:

   ```powershell
   stripe listen --forward-connect-to localhost:3000/api/webhooks/stripe
   ```

4. Copie o segredo de webhook gerado pela CLI para `STRIPE_WEBHOOK_SECRET`.
5. Em produção, crie um endpoint Connect para
   `https://seu-dominio/api/webhooks/stripe`, habilitado para eventos de contas
   conectadas:
   `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`,
   `checkout.session.expired`,
   `charge.refunded` e `refund.failed`.
6. Configure a chave de produção e o segredo do endpoint somente nos segredos da
   Vercel. Cada empresa conclui o onboarding Stripe antes de receber reservas.

O Checkout apresenta Pix e cartões quando habilitados e elegíveis para a conta
conectada. A aprovação, liquidação e disponibilidade de métodos dependem da
análise e configuração da Stripe. Em testes, use somente cartões e dados de teste
fornecidos pela Stripe.

## Qualidade e desempenho

```powershell
npm run typecheck
npm run lint
npm run test
npm run format:check
npm run build
```

O objetivo de desempenho é FCP mobile de até 1,8 s. Avalie o build de produção
com Lighthouse em Preview/Production e acompanhe também LCP, INP e CLS. A medição
depende do dispositivo, rede, região e configuração do deploy; FCP não é
garantido apenas pelo build local.

## Estrutura

- `src/app`: rotas, páginas, server actions e endpoints.
- `src/components`: componentes reutilizáveis de interface.
- `src/services`: autenticação e regras de negócio.
- `src/repositories`: persistência Prisma.
- `src/lib/schemas`: validação de dados com Zod.
- `prisma/`: esquema e migrations.
- `skills/`: manuais de engenharia do projeto.
- `AGENTS.md`: arquitetura e verificações obrigatórias.

Não versione `.env.local`, credenciais OAuth, chaves Stripe ou URLs completas do
banco. Consulte `skills/revisao-seguranca.md` e
`skills/vercel-best-practices.md` antes de publicar mudanças sensíveis.
