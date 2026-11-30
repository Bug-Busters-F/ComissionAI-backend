# Demonstração local

Campanha: **Demonstração — Comissão VERMELHO 2026**. Vendas da marca VERMELHO (40), loja 99016 e cargo VENDEDOR LOJA (100) recebem 5% durante novembro de 2026. Não há orçamento nem avaliação técnica obrigatória.

## Resultado esperado

| Consulta | Competência | Resultado |
|---|---|---|
| Simulação da campanha, cenário 100% | Outubro/2026 | 4 vendas · R$ 100.000,00 · comissão R$ 5.000,00 |
| Apuração da campanha | Novembro/2026 | 4 vendas · R$ 100.000,00 · comissão R$ 5.000,00 · nenhum impedimento |
| Cálculo da competência | Novembro/2026 | 6 vendas · comissão R$ 5.400,00 · nenhum impedimento |

A referência contratual da campanha é 2,5% (R$ 2.500,00); a campanha aumenta a comissão em R$ 2.500,00. Duas vendas PRETO, fora do público, somam R$ 20.000,00 e mantêm 2% (R$ 400,00). As matrículas `DEMO-001` a `DEMO-004` permitem conferir a campanha na memória de cálculo; `DEMO-005` e `DEMO-006` mostram o público não afetado.

As planilhas em `bases/` contêm apenas dados sintéticos, sem fórmulas. As taxas contratuais são frações: `0.025` e `0.02`. RH contém os vínculos dos dois meses. Os resultados são produzidos pelos serviços reais, sem mock, sem chamada ao modelo para preparar esta campanha.

## Reproduzir

Com PostgreSQL, backend e IA iniciados e com a mesma chave interna configurada, execute na raiz do repositório:

```bash
read -rsp 'Senha do administrador local: ' DEMO_PASSWORD
export DEMO_PASSWORD
node scripts/preparar-demonstracao.mjs
unset DEMO_PASSWORD
```

Requer Node 20+ com `fetch`/`FormData`. Usuário padrão: `admin@comissai.local`; substitua com `DEMO_EMAIL` se necessário. O roteiro aceita apenas endereço local, não apaga bases/campanhas existentes e reutiliza seus próprios arquivos e campanha. Evite importar manualmente as mesmas bases antes de executá-lo. O mês de demonstração deve estar aberto e sem outras taxas/vendas que conflitem com esses códigos.

Em Campanhas, abra os detalhes da campanha para ver a simulação persistida e a apuração. Em Dados, abra novembro/2026 para consultar o cálculo e suas memórias. `resultado-local.json` registra os identificadores da execução validada neste ambiente; em outro banco os identificadores serão diferentes.

As bases compartilhadas permanecem sujeitas às permissões e validações normais. Nenhum banco ou volume existente é apagado pelo roteiro.
