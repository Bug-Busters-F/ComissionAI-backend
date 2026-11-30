# Integração do fluxo simplificado

- A avaliação técnica do programa é opcional: aprovar/rejeitar registra autoria, parecer e data, sem avançar/devolver a esteira ou invalidar a simulação apenas pela avaliação.
- A simulação gera/usa o programa atual, sem exigir homologação prévia. Alterações efetivas de regras ou código continuam invalidando resultados e exigindo nova simulação.
- A apuração usa a versão e assinatura do programa da simulação aceita. Integridade, isolamento de versões, dados, períodos, aceite e publicação continuam sendo verificados.
- Orçamento não é extraído, aplicado ou usado como bloqueio. A antiga alteração de orçamento responde 410; calibração não é exposta por padrão. Colunas históricas foram preservadas para evitar apagar registros anteriores.
- Detecção de anomalias não é agendada; suas rotas não são expostas por padrão. Histórico antigo permanece armazenado.
- A Home não apresenta pendências de orçamento; a fila técnica é fornecida somente ao analista de código.

- Atualizações tardias do processamento de importação adquirem trava e respeitam lotes já excluídos, evitando restaurar seu estado após a remoção.

A demonstração reproduzível e seus resultados estão em `demo/README.md`.

## Verificação em 30/11/2026

- Frontend: 677 testes passaram; 1 teste opcional ignorado. Build de produção concluído.
- Backend: 611 testes executados, sem falhas ou erros; 9 testes opcionais ignorados. Build Docker concluído.
- IA: 499 testes executados, sem falhas; 5 testes opcionais ignorados.
- Serviços reais: criação, simulação, aceite, encaminhamento, ativação, apuração e cálculo de competência confirmados por API. Demonstração repetida sem duplicação dos dados.
- Outubro/2026 e novembro/2026 possuem bases completas de demonstração. Campanha local #10 ativa, R$ 5.000,00 apurados; novembro calculado com R$ 5.400,00 e nenhum impedimento. As demais bases existentes foram preservadas.
