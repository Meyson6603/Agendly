# Checklist de revisão de segurança

## Identidade e autorização

- [ ] A sessão é validada no servidor antes de ler ou modificar dados privados.
- [ ] Cada ação aplica autorização no recurso e no tenant; não confia em IDs
      enviados pelo navegador (prevenção de IDOR).
- [ ] Papéis e permissões são verificados no servidor, não apenas ocultando botões.
- [ ] Login, recuperação e sessões têm controles de abuso, expiração e revogação
      adequados ao provedor escolhido.

## Entrada e saída

- [ ] Payloads, parâmetros de rota e query são validados com Zod na fronteira.
- [ ] Tipos, tamanhos, limites e formatos são restritos ao necessário.
- [ ] Saídas para HTML são escapadas pelo framework; HTML deliberado é sanitizado
      com biblioteca adequada.
- [ ] Consultas ao banco usam APIs parametrizadas do ORM, nunca concatenação de SQL.
- [ ] Erros enviados ao usuário não revelam stack traces, queries ou dados internos.

## Segredos e infraestrutura

- [ ] Segredos estão em variáveis server-only e não aparecem em código, logs,
      respostas ou bundles do cliente.
- [ ] Nenhum segredo usa `NEXT_PUBLIC_`; `.env*` está ignorado pelo Git.
- [ ] Chaves de API têm escopo mínimo, rotação e restrição de ambiente/domínio.
- [ ] CORS, cookies, CSRF e headers são adequados às origens e fluxos usados.

## Operação e evidências

- [ ] Logs omitem tokens, senhas, dados pessoais desnecessários e payloads sensíveis.
- [ ] Limites de taxa e proteção contra automação cobrem operações expostas.
- [ ] Dependências e configurações críticas foram revisadas antes de mudança.
- [ ] Cada risco reportado inclui caminho/linha, cenário de abuso e impacto; não
      classifique uma hipótese como vulnerabilidade confirmada.
