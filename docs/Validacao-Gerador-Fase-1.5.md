# Fase 1.5 · Execução e validação

[Especificação](Gerador-Pokemon-Fase-1.5.md) · [Pendências de combate](Backlog-Pokemon-DAS-Bridge-v2.md) · [Laboratório](HANDOFF.md)

## Ponto de partida em 15/12/2026

Estudo estático com o fornecedor [0.13.0](https://github.com/MissingGlitch/pokemon5e-foundry-module/tree/2211dc578a91ff0d97a158853c191187329991b7/packs), D&D 5e 6.1.2 e o índice do [Bridge 0.1.1](https://github.com/henriquebot/Pokemon-5e-DAS-Bridge/tree/03718af1150f03f7dc48b990e6bdbcccc3e71344). Os números abaixo medem dados disponíveis e consistência aritmética. Ainda falta implementar o gerador e validá-lo no Foundry.

| Medida | Resultado | Consequência |
|---|---:|---|
| Atores de Pokédex e classes correspondentes | 1.140 de cada | Contar formas separadamente. A classe coincide com o nível mínimo em todas as fichas lidas. |
| Classes só com HitPoints | 1.139 | Nenhuma classe analisada oferece melhoria de atributos ou talento. Shedinja tem progressão vazia. |
| Famílias por número de estágios | 256 de um, 521 de dois, 363 de três, contando as fichas | Ler o denominador da evolução, tratando None como família de um estágio. |
| Formas com mais de quatro UUIDs iniciais distintos válidos no índice | 686 | Pré-selecionar o conjunto mesmo no nível mínimo. |
| Golpes ligados ao índice por identificador e ID | 800 de 800 | Validar as atividades específicas na cópia antes de permitir uso. |
| Tipos e habilidades no pacote | 18 e 309 | Só 11 das 309 habilidades têm efeitos embutidos. A presença de efeito não comprova execução correta. |
| Naturezas e talentos da pasta 2024 | 25 e 28 | 20 naturezas e 7 talentos têm efeitos embutidos. Não somar o bônus duas vezes. Evitar misturar os 20 registros de natureza e os 31 de talento da outra edição. |
| Fichas com todos os PV iniciais reproduzidos | 1.140 de 1.140 | Comparação com PV de origem, complemento e ganho ajustado de classe. |
| Pares de forma e nível, do mínimo até 20 | 16.863 | A progressão incremental por média bateu com a soma das parcelas em todos, mantendo CON inicial e sem evoluir. |
| Disponibilidade bruta para quatro vagas | 15.931 com quatro ou mais, 912 com uma a três, 20 sem opção | Os 20 casos sem opção pertencem a Ditto. Não usar isso como taxa de funcionamento em combate. |

**Como repetir a contagem.** Usar localmente as cópias originais dos packs, com os IDs embutidos preservados. Associar cada classe ao respectivo ator pelos IDs de itens. Conferir a biografia pública, nível mínimo, dado, CON e PV da ficha. Começar com Starting no nível mínimo. Nos níveis seguintes acrescentar as faixas da forma até o nível avaliado. Excluir TM e Egg, deduplicar por ID, remover links não resolvidos e filtrar conservadoramente qualquer golpe com atividade cujo intent exista e seja diferente de single no índice atual. Classificar pelo número de opções restantes. Para PV, comparar a adição nível a nível com a soma do complemento e de todos os valores de HitPoints ajustados. Tratar Shedinja separadamente. Não aplicar melhorias, efeitos, histórico evolutivo nem o ranking nesta medição. Ao alterar o catálogo, registrar diferenças por causa antes de atualizar as referências.

### Exceções verificadas

- **Extra Move** — O [Move Manager](https://github.com/MissingGlitch/pokemon5e-foundry-module/blob/0.13.0/esmodules/html_inputs/inputMoveManager.js#L504-L511) procura o nome exato e aceita até cinco no caminho normal. O pacote contém Extra Move '24 e Extra Move '18. Ambos usam o identificador extra-move. O registro de 2024 traz repeatable falso, embora a descrição e a regra permitam duas aquisições. O [plano de equipamento](../scripts/rules.mjs#L27-L31) só equipa automaticamente grupos regulares de até quatro. Unificar a capacidade na lógica do Bridge, revisar reaquisição no G14 e sinalizar limitações do seletor nativo. Nunca habilitar globalmente a opção de exceder o limite.
- **Edições** — AC Up tem versões com efeitos diferentes. Confirmar na prévia o efeito 2024 de +2 em CA uma vez. Conferir Adamant com +1 FOR e −1 SAB uma vez. Usar UUID e edição, pois vários talentos usam o identificador genérico feature.
- **Referências quebradas** — Scovillain aponta Spicy Extract para Item.undefined. Existe candidato com identificador spicy-extract. Somente usar correspondência revisada por versão, forma e seção. Meloetta (Pirouette) aponta Form Change (Meloetta) para Item.undefined. Manter Serene Grace disponível e a pendência visível. Não corrigir os packs.
- **Repetições** — Muk (Alola) repete Harden e Bite, Dugtrio (Alola) repete Growl. Smeargle repete Sketch. Não ocupar várias vagas com o mesmo ID automaticamente. Preservar as repetições brutas para revisar a mecânica de Sketch.
- **Faixas coincidentes** — Decidueye (Hisui), Bisharp, Charjabug, Zekrom, Melmetal e Silvally listam uma faixa igual ou inferior ao mínimo. Mostrar a distinção entre golpes iniciais e os liberados para substituição posterior.
- **Ditto** — Transform é seu único golpe inicial e está bloqueado no Bridge atual. Manter o golpe na ficha quando escolhido explicitamente, sem contornar a validação de alvo. Informar a limitação antes de criar. Struggle não substitui uma sugestão.
- **Histórico** — Temas de evolução podem referenciar tanto atores quanto itens incorporados em atores. Verificar o tipo terminal do UUID. Não transformar uma forma especial em evolução normal por proximidade no texto.

## Ordem de execução

| ID | Situação | Entrega e critério para avançar |
|---|---|---|
| P0 | Parcial | Fechar ou registrar com evidência os limites de combate dos itens 01–04. Priorizar jogador, reserva, alvo, cancelamento, erro e consumo. Não anunciar produção com bloqueios. |
| G1 | Especificado | Leitura por UUID, modelo comum, seleção por forma e nível, cálculos puros e prévia sem escrita. Testes 01–06. |
| G2 | Especificado | Gerador do mestre completo, sugestões, ajustes, criação e HUD. Testes 07–11 e regressões do P0. |
| G3 | Especificado | Subida de nível de atores existentes, marcos, talentos, escolhas e recuperação de falhas. Testes 12–15. |
| G4 | Especificado | Evolução, bifurcações, itens, preservação de identidade e integração. Testes 16–19. |
| G5 | Pendente dos anteriores | Regressão em cópias locais, perfil de jogador, reabertura, custos e verificação do pacote. Teste 20. |

A análise de dados e os testes puros podem prosseguir enquanto houver limitações conhecidas de combate. Um bloqueio de um golpe afeta as sugestões desse golpe. Antes de declarar uma etapa concluída, registrar no backlog a revisão, os testes executados, a evidência e o que permaneceu pendente.

## Casos de aceitação

Valores de PV com CON constante, sem bônus externos, exceto onde indicado. Os casos abaixo são resultados esperados para a implementação.

| ID | Preparação | Resultado esperado |
|---|---|---|
| 01 | Pesquisar uma forma regional pelo nome, sem acento e pelo número | Distinguir formas por UUID. Trocar a busca durante o carregamento não exibe o resultado anterior. |
| 02 | Ivysaur direto no nível 4, 5 e 6 | Recusar 4. No 5 obter 45 PV e nenhum marco retroativo. No 6 obter 51 PV, com d8 e CON +1. |
| 03 | Bulbasaur direto no 1 e 4, CON +1 | 17 e 32 PV. No 4 oferecer dois pontos ou um talento de custo dois. |
| 04 | Bulbasaur no 4 com CON alterada de 12 para 14 nesse marco | Subir de 32 para 36 PV já com a retroatividade. Reabrir mantém 36. |
| 05 | Shedinja do 5 ao 20 e Ditto no 1 | Manter Shedinja em 1 PV. Informar a limitação de Transform em Ditto. |
| 06 | Entradas sintéticas de uma, duas e três etapas | Receber 4, 3 e 2 pontos por marco. Conferir teto 20 antes do último e 22 ou 30 no 20, com SR 14 e 15. |
| 07 | Magikarp no 1 e Scovillain no mínimo | Magikarp recebe Splash sem preenchimento artificial. Pendência de Spicy Extract não bloqueia os outros golpes. |
| 08 | Ataque +5 contra CA 15 e salvaguarda +2 contra CD 13 | Acerto estimado 55% e falha de salvaguarda 50%. Conferir dano residual e ausência de MOVE em fórmulas sem esse termo. |
| 09 | Mesma semente, ranking repetido, mudança de perfil, troca e travamento | Mesmo resultado sob as mesmas entradas. Preservar escolhas e evitar redundância. TM e Egg exigem origem. |
| 10 | Ator novo com quatro golpes mais Struggle | Um ator, quatro golpes equipados e Struggle extra na HUD quando disponível. Nenhum débito, lançamento ou atalho duplicado. |
| 11 | Cancelar a criação, confirmar duas vezes e testar jogador sem permissão | Cancelar não grava. Duplo clique cria uma vez. Sem permissão, rejeitar no ponto da escrita. |
| 12 | Subir do 3 ao 8, depois recarregar e tentar reaplicar | Só marcos 4 e 8. Uma troca por nível, sem recobrar ganhos. Preservar danos, PP de golpes mantidos e escolhas manuais. |
| 13 | Extra Move zero, uma e duas vezes. Testar em PT e EN | Capacidades 4, 5 e 6, além de Struggle. Bloquear terceira compra. Testar remoção sem apagar golpes excedentes. Gifted indisponível antes do 10. |
| 14 | Natureza, AC Up, Hidden Ability e Ambidextrous | Nenhum bônus duplicado. Habilidade oculta exige elegibilidade. Item adicional exige vaga, posse e confirmação. |
| 15 | Ator alterado por outro usuário durante a prévia e falha após primeira escrita | Recusar plano vencido, desfazer apenas alterações próprias e permitir recuperação sem duplicar custos. |
| 16 | Bulbasaur 5 com 37 PV e CON +1, evolução para Ivysaur no 6 sem mudar CON | 37 + 12 + 6 = 55 PV. Seis pontos evolutivos, nenhum talento comprado com esses pontos. Preservar níveis antigos. |
| 17 | Eevee no 7 para o 8 com evolução elegível | Escolher ramo. Separar 14 pontos evolutivos de 3 normais. Somar 16 PV evolutivos uma vez. Usar dado novo no nível 8. Adiar preserva o item. |
| 18 | Evolução com golpe antigo fora da lista da forma final | Reter o golpe e PP. Ao esquecer, exigir origem legal para reaprender. Talentos, natureza, identidade e controles permanecem. |
| 19 | Evolução que exige item com duas tentativas simultâneas | Consumir uma única unidade após validação. Condição ausente não gasta nada. Testar falha intermediária e restauração. |
| 20 | G14 com cópias vinculada e sintética, mestre e jogador, reabrir o mundo | Validar alcance, alvo sem T, cancelamento, acerto, erro, cura e PP pelo DAS. Sem alterações nos originais ou em itens comuns. ZIP inclui todos os recursos necessários, sem dados privados. |

## Instrução curta para o Codex local

Trabalhe no repositório atualizado, com alterações locais preservadas. Leia AGENTS.md, docs/HANDOFF.md e a seção P0 do backlog v2. Registre as pendências de combate com evidência. Execute G1 e G2 da Fase 1.5 conforme os dois documentos vinculados, com testes automatizados por comportamento e validação em cópias no laboratório indicado. Use os contratos comuns de G3 e G4 desde o início. Não modifique fornecedores, atores originais ou ambientes externos. Antes de encerrar, rode os comandos de CONTRIBUTING.md, registre resultados e próximos passos no backlog e no HANDOFF. Não publique uma release automaticamente.
