---
description: Executa fluxo completo de desenvolvimento com planejamento, TDD e revisao de codigo.
name: ai-team-dev-flow
argument-hint: objetivo da entrega (ex. implementar upload e download com testes)
agent: ai-team-dev
---

# Fluxo AI Team Dev

Execute um fluxo completo para `${input:objetivo:objetivo da entrega}`.

Passos obrigatorios:

1. Planejar a implementacao por etapas com arquivos afetados, riscos e criterios de aceite.
2. Definir e/ou criar testes no estilo TDD para cobrir sucesso e erro.
3. Implementar o necessario para passar nos testes sem ampliar escopo.
4. Revisar o resultado com foco em arquitetura, seguranca e duplicacao.
5. Retornar um resumo final com:
   - arquivos alterados
   - comandos executados
   - resultado dos testes
   - pendencias e proximos passos