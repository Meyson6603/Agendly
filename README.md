# Agendly

Agendly é a interface inicial de um SaaS de agendamentos para barbearias, salões,
designers de unhas, estúdios de estética e outros pequenos negócios.

> **Estado do produto:** o login com Google usa Auth.js e OAuth. O formulário
> tradicional de e-mail/senha ainda é apenas uma interface com validação Zod; não
> autentica nem cria contas. Não há banco de dados e o painel da home é ilustrativo.

## Requisitos

- Node.js 20.9 ou superior
- npm

## Executar localmente

```powershell
npm ci
npm run dev
```

Abra <http://localhost:3000>.

## Rotas

| Caminho     | Descrição                                |
| ----------- | ---------------------------------------- |
| `/`         | Página inicial e apresentação do produto |
| `/login`    | Formulário de acesso com validação       |
| `/cadastro` | Formulário de cadastro com validação     |

As telas oferecem tema claro e escuro. O login Google só funciona depois de
configurar as credenciais descritas abaixo.

## Stack

- Next.js App Router e React
- Auth.js com Google OAuth e sessão JWT
- TypeScript em modo `strict`
- Tailwind CSS e estilos modulares em `src/styles`
- Zod para validação de dados na borda
- Vitest para testes automatizados
- ESLint e Prettier para qualidade e formatação

## Comandos de qualidade

```powershell
npm run typecheck
npm run lint
npm run test
npm run format:check
npm run build
```

## Organização do código

- `src/app`: rotas, layouts e metadados.
- `src/components`: componentes reutilizáveis de interface.
- `src/lib/schemas`: schemas Zod e seus testes.
- `src/styles`: tokens e estilos separados por página/componente.
- `skills/`: guias de engenharia, segurança, banco de dados e deploy.
- `AGENTS.md`: convenções e verificações obrigatórias para agentes de código.

Para futuras funcionalidades com banco, mantenha regras de negócio em services,
acesso a dados em repositories e valide toda entrada com schemas Zod. Consulte
`skills/feature-fullstack.md` antes de implementar um fluxo persistente.

## Configurar o login com Google

1. No Google Cloud Console, crie um OAuth Client ID do tipo aplicação Web.
2. Adicione `http://localhost:3000/api/auth/callback/google` como URI de
   redirecionamento autorizada.
3. Copie `.env.example` para `.env.local` e preencha `AUTH_GOOGLE_ID` e
   `AUTH_GOOGLE_SECRET` com as credenciais emitidas pelo Google.
4. Gere `AUTH_SECRET` com `npx auth secret` e coloque o valor em `.env.local`.
5. Reinicie o servidor de desenvolvimento.

Para produção, cadastre as mesmas variáveis como segredos no ambiente da Vercel
e adicione `https://seu-dominio/api/auth/callback/google` às URIs de
redirecionamento autorizadas no Google Cloud Console.

Nunca versione `.env.local` nem exponha essas credenciais com o prefixo
`NEXT_PUBLIC_`. O arquivo `.env.example` contém apenas nomes de variáveis.

## Deploy na Vercel

Importe o repositório na Vercel, configure as variáveis OAuth no ambiente
Production/Preview e mantenha o build padrão do Next.js (`npm run build`).
Consulte `skills/vercel-best-practices.md` para o checklist antes de publicar.
