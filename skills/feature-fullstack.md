# Fluxo para uma funcionalidade full-stack

1. **Defina o comportamento:** documente atores, permissões, estados, casos de
   erro e critérios de aceite antes de alterar o banco.
2. **Modele o dado:** atualize o schema do ORM tipado (Prisma/Drizzle), incluindo
   relações, constraints e índices justificados pelas consultas.
3. **Crie a migration:** gere pelo ORM, revise o SQL, aplique em banco local e
   teste upgrades. Planeje rollback e compatibilidade de deploy.
4. **Valide na borda:** crie schemas Zod para parâmetros, query, body e formulários.
   Derive tipos estáticos do schema sempre que possível; não confie nos tipos do
   cliente como validação.
5. **Implemente a regra:** coloque autorização e lógica de negócio em `services`.
   Mantenha acesso ao banco em `repositories`; não faça consultas em componentes.
6. **Exponha a operação:** use Route Handler ou Server Action enxuta, verifique a
   sessão e o dono/tenant do recurso, valide input e retorne erros adequados.
7. **Construa a UI:** componha Server Components por padrão e isole interatividade
   em Client Components. Inclua estados de carregamento, vazio, sucesso e erro.
8. **Teste:** cubra regras, validação e autorização; acrescente teste de integração
   para o caminho crítico sem depender de serviços reais em testes unitários.
9. **Verifique:** rode `npm run typecheck`, `npm run lint`, `npm run test` e
   `npm run build`; revise a diff e atualize documentação relacionada.

Não implemente persistência ou mensagens de sucesso como se a operação tivesse
ocorrido quando o backend ainda não estiver configurado.
