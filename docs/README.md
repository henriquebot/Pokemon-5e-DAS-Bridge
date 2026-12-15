# Arquivo técnico do Pokémon DAS Bridge

**Fase 1.5 em planejamento** · [Gerador, subida de nível e evolução](Gerador-Pokemon-Fase-1.5.md) · [Investigação, ordem de execução e testes](Validacao-Gerador-Fase-1.5.md)

O [guia de continuidade](HANDOFF.md) descreve o ambiente e os pontos de integração. O [backlog v2](Backlog-Pokemon-DAS-Bridge-v2.md) registra o que foi comprovado em mesa e as limitações. As classificações das planilhas são hipóteses até a validação de cada comportamento.

| Material | Base original | Revisão atual |
| --- | --- | --- |
| Auditoria técnica | [v1](Auditoria-Tecnica-Pokemon-DAS.md) | [v2](Auditoria-Tecnica-Pokemon-DAS-v2.md) |
| Arquitetura | [v1](Especificacao-Pokemon-DAS-Bridge.md) | [v2](Especificacao-Pokemon-DAS-Bridge-v2.md) |
| Backlog e aceite | [v1](Backlog-Pokemon-DAS-Bridge.md) | [v2](Backlog-Pokemon-DAS-Bridge-v2.md) |
| Catálogo Excel | [v1](catalogos/Catalogo-Pokemon-DAS.xlsx) | [v2](catalogos/Catalogo-Pokemon-DAS-v2.xlsx) |

As revisões v2 complementam as originais. Em caso de divergência, prevalecem as decisões mais recentes documentadas no backlog. O endereço da sessão histórica foi omitido da auditoria pública.

## Ferramentas e evidências

- [Diagnóstico de leitura](../tools/Diagnostico-F12.js) restrito ao mundo de laboratório em localhost, com um mestre conectado. Revise a saída antes de compartilhá-la.
- [Leitor e verificador do catálogo](../tools/catalog.py) e [gerador do índice](../tools/build.py). Consulte o [guia de desenvolvimento](../CONTRIBUTING.md) para reproduzir a validação.
- [Testes de regressão](../tests/bridge.test.mjs) e [fluxo de integração contínua](../.github/workflows/check.yml).
- [Notas originais](historico/CHANGELOG.md) e [pacote 0.1.0](historico/pokemon-das-bridge-0.1.0.zip) para comparação histórica. Use o [manifesto atual](../README.md#instalação) para instalar.

O ZIP distribuído pelo Foundry contém apenas o manifesto e os scripts de execução. As planilhas, ferramentas e anotações ficam no repositório.
