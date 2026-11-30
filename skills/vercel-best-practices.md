# Vercel e Next.js: práticas de produção

## Renderização e bundle

- Prefira Server Components; eles são o padrão do App Router e mantêm código e
  dependências fora do bundle do navegador.
- Use `"use client"` apenas na menor subárvore que precisa de estado, eventos,
  APIs do browser ou efeitos. Não transforme layouts inteiros em Client Components.
- Importe bibliotecas pesadas apenas onde forem usadas; avalie dependências novas
  e evite carregar editores, gráficos ou SDKs globais sem necessidade.
- Prefira `next/image` para imagens de conteúdo e `next/font` com fontes locais
  quando for importante evitar chamadas externas no build/runtime.
- Otimize imagens de origem, dimensões, formatos e prioridade. Não marque várias
  imagens como `priority`.

## Cache e runtime

- Defina explicitamente a política de cache de acordo com a validade do dado:
  use `fetch` com `revalidate` para conteúdo público estável e `no-store` para
  dados pessoais ou altamente mutáveis.
- Revalide por tag ou caminho após mutações. Nunca compartilhe dados privados em
  cache público.
- Reduza cold starts mantendo handlers enxutos, evitando inicialização pesada no
  escopo do módulo e importando dependências somente quando necessário.
- Use o runtime Node.js quando a dependência exigir APIs nativas ou Node. Escolha
  Edge somente quando compatível e validado.
- Defina `maxDuration` apenas quando a rota realmente precisar de mais tempo e
  confirme o limite disponível no plano/projeto Vercel. Prefira tarefas longas
  assíncronas ou filas em vez de manter uma Serverless Function aberta.

## Configuração segura

- Cadastre variáveis separadamente para Development, Preview e Production.
- Nunca exponha tokens, segredos ou URLs privadas com prefixo `NEXT_PUBLIC_`.
- Mantenha `.env*` fora do Git; compartilhe nomes e valores fictícios apenas em
  `.env.example`.
- Antes de deploy, confira logs, headers, redirects, domínio, região e variáveis
  configuradas para o ambiente correto.

## Checklist pré-deploy

- `npm run typecheck`, `npm run lint`, `npm run test` e `npm run build` aprovados.
- Rotas essenciais, páginas de erro, metadados e comportamento mobile revisados.
- Cache não revela dados entre usuários; segredos não aparecem no bundle.
- Imagens e fontes não dependem de arquivos locais ausentes no ambiente de build.
- Limites de execução e recursos do plano foram confirmados para as rotas usadas.
