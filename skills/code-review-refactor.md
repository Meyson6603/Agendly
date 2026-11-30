# Revisão e refatoração

## Revisão inicial

- Entenda a rota, seus consumidores e o comportamento observável antes de editar.
- Procure validação de payload, autenticação/autorização, efeitos colaterais,
  tratamento de erros e testes relacionados.
- Registre riscos por impacto e evidência; diferencie defeitos comprovados de
  hipóteses ou oportunidades de melhoria.

## Arquivos e responsabilidades

- Mantenha arquivos de código abaixo de 250 linhas. Extraia unidades coesas,
  não fragmentos artificiais criados apenas para reduzir a contagem.
- Componentes cuidam de apresentação e interação; services concentram regras
  de negócio; repositories encapsulam banco; schemas validam entradas.
- Extraia hooks quando o estado/efeito for reutilizado ou tiver ciclo de vida
  próprio. Não crie hooks para esconder uma única expressão simples.
- Extraia serviços compartilhados quando houver regra repetida, não apenas para
  mover uma chamada de função sem ganho de clareza.

## Higiene e segurança

- Remova código morto apenas após confirmar que não há referências dinâmicas,
  exports públicos ou uso por configuração.
- Elimine duplicação preservando diferenças intencionais e o comportamento atual.
- Use nomes consistentes e explícitos; evite abreviações ambíguas e booleanos
  sem significado claro.
- Prefira tipos específicos, validação Zod na borda e erros explícitos.
- Revise autorização por recurso/tenant, exposição de dados e logs antes de
  aprovar qualquer fluxo que trate informação privada.

## Validação

- Faça alterações pequenas, com teste que falharia antes quando o comportamento
  muda ou um bug é corrigido.
- Execute `npm run typecheck`, `npm run lint`, `npm run test` e `npm run build`.
- Não silencie alertas com casts, desativação ampla de regras ou catches vazios.
