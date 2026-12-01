# Agendly

Agendly é um SaaS de agendamentos para barbearias, salões, estúdios de unhas,
espaços de estética e outros negócios que atendem com hora marcada.

## Funcionalidades

- Cadastro empresarial com escolha de plano e pagamento recorrente por Stripe
  Checkout; o espaço só é provisionado após a assinatura ficar ativa.
- Responsáveis acessam o espaço com Google usando o mesmo e-mail do checkout.
- Contas de clientes finais iniciadas pelo link da empresa; os agendamentos ficam
  vinculados ao negócio escolhido.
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
Pagamentos e assinaturas reais exigem uma conta Stripe aprovada, configuração do
Connect, dois endpoints de webhook e segredos válidos em cada ambiente. O
cadastro empresarial fica bloqueado até a configuração do webhook de assinaturas.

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

| Caminho                        | Descrição                                                    |
| ------------------------------ | ------------------------------------------------------------ |
| `/`                            | Página inicial                                               |
| `/login`                       | Acesso de empresas, clientes e administrador                 |
| `/cadastro`                    | Cadastro de empresa                                          |
| `/cadastro/confirmacao`        | Status da confirmação da assinatura                          |
| `/<slug>/cadastro`             | Cadastro de cliente dentro da página da empresa              |
| `/dashboard`                   | Plano, cobrança, serviços, profissionais, horários e agenda  |
| `/cliente`                     | Agendamentos do cliente                                      |
| `/<slug>`                      | Página pública da empresa para consultar horários e reservar |
| `/agendar/<slug>`              | Rota antiga mantida para compatibilidade                     |
| `/admin`                       | Painel administrativo de empresas                            |
| `/admin/empresas/nova`         | Instruções para iniciar uma assinatura empresarial           |
| `/api/cron/company-retention`  | Rotina protegida de anonimização de empresas expiradas       |
| `/api/webhooks/stripe`         | Webhook Connect de pagamentos e estornos                     |
| `/api/webhooks/stripe-billing` | Webhook da plataforma para assinaturas empresariais          |

O cadastro de clientes finais deve ser iniciado na página da empresa, em
`/<slug>/cadastro`; não existe cadastro global de clientes. No cadastro
empresarial, escolha um plano, defina o endereço público (opcional)
e conclua o checkout. A empresa e o acesso do responsável são provisionados
após a confirmação; o responsável entra com Google usando o e-mail do checkout.

| Plano  | Profissionais ativos | Preço mensal |
| ------ | -------------------- | ------------ |
| Solo   | 1                    | R$ 39,90     |
| Equipe | Até 4                | R$ 79,90     |
| Studio | Até 10               | R$ 149,90    |

## Variáveis de ambiente

Copie os nomes de `.env.example`; nunca coloque segredos no repositório, no
front-end ou em mensagens:

- `AUTH_GOOGLE_ID` e `AUTH_GOOGLE_SECRET`: cliente OAuth do Google.
- `AUTH_SECRET`: segredo de sessão do Auth.js.
- `ADMIN_EMAIL`: único e-mail autorizado ao painel `/admin`.
- `DATABASE_URL`: conexão pooled do Neon usada pela aplicação.
- `DIRECT_URL`: conexão direta usada pelo Prisma Migrate.
- `APP_URL`: URL pública do app, base dos metadados de compartilhamento
  (obrigatória em produção e HTTPS).
- `STRIPE_SECRET_KEY`: chave secreta Stripe do ambiente.
- `STRIPE_WEBHOOK_SECRET`: segredo do endpoint Connect que recebe eventos
  enviados por contas conectadas.
- `STRIPE_SUBSCRIPTION_WEBHOOK_SECRET`: segredo do endpoint de eventos de
  assinatura da plataforma Stripe.
- `CRON_SECRET`: segredo aleatório (mínimo 16 caracteres) usado para autenticar
  a rotina de retenção agendada na Vercel.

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
   stripe listen --forward-connect-to localhost:3000/api/webhooks/stripe `
     --events "checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed,checkout.session.expired,charge.refunded,refund.failed"
   ```

4. Copie o segredo gerado pelo primeiro listener para `STRIPE_WEBHOOK_SECRET`.
5. Em outro terminal, encaminhe eventos da conta da plataforma para o webhook de
   assinaturas:

   ```powershell
   stripe listen --forward-to localhost:3000/api/webhooks/stripe-billing `
     --events "checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed,checkout.session.expired,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted"
   ```

6. Copie o segredo desse listener para `STRIPE_SUBSCRIPTION_WEBHOOK_SECRET`.
7. Em produção, crie um endpoint Connect para
   `https://seu-dominio/api/webhooks/stripe`, habilitado para eventos de contas
   conectadas:
   `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`,
   `checkout.session.expired`,
   `charge.refunded` e `refund.failed`.
8. Crie outro endpoint, para eventos da conta da plataforma, em
   `https://seu-dominio/api/webhooks/stripe-billing`, com:
   `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`,
   `checkout.session.expired`,
   `customer.subscription.created`,
   `customer.subscription.updated` e
   `customer.subscription.deleted`.
9. Configure a chave e os dois segredos de webhook nos ambientes apropriados da
   Vercel. Habilite/configure o Customer Portal da Stripe para permitir que os
   responsáveis gerenciem cobrança. Cada empresa também conclui o onboarding
   Stripe Connect antes de receber pagamentos de reservas.

### Retenção de empresas

No painel `/admin`, inativar uma empresa encerra seu acesso e tenta cancelar
imediatamente a assinatura Stripe. Se o cancelamento falhar, a empresa continua
inativa, o painel permite tentar novamente e a anonimização aguarda a confirmação
do cancelamento. Não há reativação pelo painel; uma nova assinatura é necessária
para voltar à plataforma.

Empresas ativas mostram a ação **Inativar**. Depois que estiverem inativas e a
assinatura Stripe cancelada, o painel mostra **Excluir**, que anonimiza os dados
pessoais imediatamente, preservando agendamentos e valores. Se a exclusão manual
não for solicitada, a rotina automática faz essa anonimização após seis meses.

Após seis meses completos de inatividade, a rotina diária preserva os registros
de agendamentos, pagamentos, datas e valores, mas anonimiza os dados locais da
empresa e desvincula clientes sem outros agendamentos. A migration cria o prazo
inicial de seis meses para empresas que já estavam inativas.

Configure `CRON_SECRET` nos ambientes Production e Preview da Vercel. A Vercel
executa o cron definido em `vercel.json` na implantação Production (03:00 UTC);
em Preview, a rota pode ser testada manualmente com o mesmo cabeçalho
`Authorization: Bearer <CRON_SECRET>`. Nunca exponha esse segredo no front-end.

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
- `public/logo.png`: logo quadrada do calendário para uso externo.
- `src/app/opengraph-image.png`: imagem automática para compartilhamento do site.
- `skills/`: manuais de engenharia do projeto.
- `AGENTS.md`: arquitetura e verificações obrigatórias.

Não versione `.env.local`, credenciais OAuth, chaves Stripe ou URLs completas do
banco. Consulte `skills/revisao-seguranca.md` e
`skills/vercel-best-practices.md` antes de publicar mudanças sensíveis.
