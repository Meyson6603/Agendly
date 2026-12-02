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
- Mercado Pago OAuth com Checkout Pro para Pix e cartões. Cada negócio autoriza
  sua própria conta para receber diretamente; cancelamentos solicitam estorno
  integral.
- Painel do cliente para consultar agendamentos e retomar pagamentos pendentes.
- Painel administrativo restrito ao endereço `ADMIN_EMAIL`.
- Tema claro/escuro e telas responsivas.

Verificação de e-mail e recuperação de senha ainda não fazem parte desta versão.
Pagamentos dos agendamentos exigem uma aplicação Mercado Pago configurada, OAuth,
webhook e credenciais válidas em cada ambiente. As assinaturas do Agendly continuam
sendo cobradas pela Stripe.

## Requisitos

- Node.js 20.9 ou superior
- npm
- PostgreSQL (Neon recomendado para Vercel)
- Credenciais OAuth do Google
- Aplicação Mercado Pago para OAuth e Checkout Pro
- Conta Stripe para as assinaturas do Agendly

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
| `/api/mercado-pago/connect`    | Início da conexão OAuth da empresa com o Mercado Pago        |
| `/api/mercado-pago/oauth/callback` | Retorno OAuth do Mercado Pago                           |
| `/api/webhooks/mercado-pago`   | Webhook assinado de pagamentos e estornos                    |
| `/api/webhooks/stripe`         | Webhook legado de pagamentos Stripe anteriores               |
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
  de pagamentos Stripe anteriores.
- `STRIPE_SUBSCRIPTION_WEBHOOK_SECRET`: segredo do endpoint de eventos de
  assinatura da plataforma Stripe.
- `MERCADO_PAGO_CLIENT_ID` e `MERCADO_PAGO_CLIENT_SECRET`: credenciais privadas
  da aplicação OAuth criada no painel de desenvolvedores Mercado Pago.
- `MERCADO_PAGO_WEBHOOK_SECRET`: assinatura secreta gerada na configuração de
  Webhooks da aplicação Mercado Pago.
- `MERCADO_PAGO_TOKEN_ENCRYPTION_KEY`: chave Base64 de 32 bytes usada para
  criptografar tokens OAuth dos vendedores no banco. Gere uma vez com
  `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`
  e mantenha o mesmo valor em todos os ambientes que compartilham o banco.
- `MERCADO_PAGO_SANDBOX`: defina `true` apenas para usar o checkout sandbox;
  em produção com credenciais reais, use `false`.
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

### Mercado Pago para pagamentos dos agendamentos

1. Crie uma aplicação no painel Mercado Pago e habilite OAuth/Checkout Pro.
2. Cadastre como URL de redirecionamento o endereço fixo
   `https://seu-dominio/api/mercado-pago/oauth/callback`.
3. Configure o webhook de pagamentos para
   `https://seu-dominio/api/webhooks/mercado-pago` e copie o segredo de assinatura.
4. Configure as variáveis `MERCADO_PAGO_CLIENT_ID`,
   `MERCADO_PAGO_CLIENT_SECRET`, `MERCADO_PAGO_WEBHOOK_SECRET`,
   `MERCADO_PAGO_TOKEN_ENCRYPTION_KEY`, `MERCADO_PAGO_SANDBOX` e `APP_URL` na
   Vercel. Não use prefixo `NEXT_PUBLIC_` nessas variáveis.
5. Em modo sandbox, use credenciais e usuários de teste do Mercado Pago e defina
   `MERCADO_PAGO_SANDBOX=true`. Para pagamentos reais, use as credenciais de
   produção e `false`.
6. Cada empresa conecta sua conta na seção **Recebimentos** do painel do Agendly.
   O recebimento pode depender da verificação e das regras da própria conta Mercado
   Pago.
7. Aplique a migration do banco antes de publicar o novo fluxo:
   `npm run db:migrate:deploy`.

### Stripe para assinaturas do Agendly

1. Configure `STRIPE_SECRET_KEY` e `APP_URL` no ambiente.
2. Em produção, configure o webhook de assinaturas em
   `https://seu-dominio/api/webhooks/stripe-billing` com os eventos:
   `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`,
   `checkout.session.expired`,
   `customer.subscription.created`,
   `customer.subscription.updated` e
   `customer.subscription.deleted`.
3. Configure `STRIPE_SUBSCRIPTION_WEBHOOK_SECRET` na Vercel.
4. Mantenha `STRIPE_WEBHOOK_SECRET` e o endpoint Connect enquanto houver
   pagamentos Stripe antigos que ainda precisem ser confirmados ou estornados.
5. Habilite/configure o Customer Portal da Stripe para permitir que os
   responsáveis gerenciem cobrança.

Para encaminhar eventos de assinatura localmente, instale a Stripe CLI e use:

   ```powershell
   stripe listen --forward-to localhost:3000/api/webhooks/stripe-billing `
     --events "checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed,checkout.session.expired,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted"
   ```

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

Checkout Pro mostra os meios de pagamento elegíveis para a conta Mercado Pago
conectada. A aprovação e disponibilidade dependem da análise e configuração da
conta do vendedor.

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
