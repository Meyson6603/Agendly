# Banco de dados em ambientes serverless

## Conexões e pool

- Nunca abra um novo pool por requisição. Reutilize o cliente ORM em escopo de
  módulo, seguindo a recomendação oficial do driver para serverless.
- Use pooling gerenciado pelo provedor (por exemplo, PgBouncer ou pooler do banco)
  quando cada instância serverless puder criar conexões concorrentes.
- Configure limites de conexões, timeouts e região considerando o total de
  instâncias, não apenas uma função isolada.
- Mantenha `DATABASE_URL` somente no servidor e fora de variáveis `NEXT_PUBLIC_*`.

## Consultas e índices

- Verifique relações carregadas e evite N+1; use `include`/joins tipados ou
  carregamento em lote e selecione somente as colunas necessárias.
- Use paginação com limite máximo, ordenação determinística e filtros validados.
- Crie índices para filtros, ordenações e chaves estrangeiras observados nos
  caminhos de consulta. Confirme com `EXPLAIN` e dados representativos.
- Evite índices especulativos: eles têm custo de escrita e armazenamento.

## Transações e consistência

- Agrupe operações que devem ser atômicas em uma transação do ORM.
- Mantenha transações curtas; não inclua chamadas de rede ou trabalho demorado
  dentro delas.
- Aplique autorização dentro do fluxo de leitura/escrita, vinculando o recurso
  ao usuário/tenant autenticado. IDs recebidos do cliente não são autorização.
- Planeje idempotência e tratamento de concorrência em operações repetíveis.

## Migrations

- Versione migrations imutáveis e revisáveis; nunca edite uma migration já
  aplicada em ambientes compartilhados.
- Teste criação e evolução do schema em banco descartável antes de deploy.
- Use estratégia expand/contract para alterações incompatíveis em produção:
  adicionar, migrar dados, trocar consumidores e remover em entrega posterior.
- Não execute migrations destrutivas automaticamente sem backup, plano de rollback
  e confirmação explícita.
