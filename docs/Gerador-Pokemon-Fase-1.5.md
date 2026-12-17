# Fase 1.5 · Gerador, subida de nível e evolução

**Especificação para implementação · 15/12/2026 · Bridge 0.1.1**  
[Plano de trabalho e testes](Validacao-Gerador-Fase-1.5.md) · [Backlog geral](Backlog-Pokemon-DAS-Bridge-v2.md) · [Continuidade](HANDOFF.md)

**Objetivo de mesa.** O mestre busca uma espécie, informa o nível, confere uma ficha sugerida e clica em **Criar Pokémon**. O novo ator já traz os golpes escolhidos e equipados na HUD do DAS. Ao ganhar níveis, o jogador vê apenas as decisões que ainda precisa tomar.

O gerador integra o módulo `pokemon-das-bridge`. A proposta mantém o combate na HUD atual e usa um único cálculo de progressão para criar, subir de nível e evoluir. Este documento descreve a próxima entrega. A versão 0.1.1 continua experimental.

## 1. Experiência no Foundry

**Entrada.** Botão **Criar Pokémon** na seção de atores do mestre. Ação **Subir de nível** na ficha ou na pata do DAS para um Pokémon identificado. Evolução aparece na mesma prévia ao cumprir o requisito. Oferecer também **Evoluir** para revisar uma evolução elegível. Verificar a permissão real de criar ou editar em cada operação.

**Uma janela com duas colunas**, em ApplicationV2, com etapas acessíveis por teclado. Em janelas estreitas, alternar entre lista e detalhes preservando escolhas. Rodapé fixo com resumo, voltar, cancelar e confirmar. Nada é gravado até a confirmação.

| Tela | Conteúdo | Caminho rápido |
|---|---|---|
| Espécie | Busca por nome, número e forma, inclusive sem acentos. Filtros de tipo, SR e nível mínimo. Retrato, tipos, nível mínimo e família no detalhe. | Selecionar uma espécie abre a prévia. |
| Prévia | Nível, origem, perfil, PV, CA, atributos, natureza, habilidade, talentos e golpes. Cada sugestão explica em uma linha por que entrou. | Informar nível e criar. Sem uma sequência de caixas por nível. |
| Ajustes opcionais | Editar escolhas, travar campos, sortear novamente, escolher pasta, apelido, sexo, aparência disponível e item. Mostrar pendências junto do campo. | Alterações recalculam somente as sugestões livres. |
| Confirmação | O rodapé mostra vagas, mudanças, recursos consumidos e alertas. Em ator existente, exibir antes e depois. | Um clique, protegendo contra duplo envio. |

Cada golpe mostra tipo, atributo de poder, PP, alcance, função, patamar e situação no DAS. Ao clicar em **Trocar**, ordenar alternativas legais pela contribuição ao conjunto. Indicar o motivo das indisponíveis. Destacar **Bloqueado**, **Requer intervenção** e **Sem teste em mesa** com texto e ícone. A interface não deve inferir que todo golpe catalogado é automático.

Não oferecer bioma, região, geração ou arte shiny como filtros garantidos. Habilitá-los quando houver fonte confiável para a forma selecionada. Nenhuma consulta externa é necessária para calcular a ficha.

### Pixel art e spritesheets

**Decisão de 17/12/2026** · [Auditoria de reaproveitamento no G14](Reuso-Pokemon-Assets-G14.md). Priorizar Pokémon Assets para selecionar a folha e Dylan’s Animated Tokens para animá-la. Verificar a criação do ator e o arraste antes de adaptar o gerador. Manter prévia, escolha manual e alternativa estática.

**Requisito de 16/12/2026 · implementação pendente.** No gerador, mostrar o retrato em pixel art e uma prévia do token de mapa na mesma janela. Um clique em **Criar Pokémon** configura o novo ator e o token padrão, sem exigir que o mestre abra as opções do token. Reutilizar a configuração visual para treinadores quando houver uma folha disponível. Manter **Retrato como token** como escolha manual.

- **Ficha e mapa.** Separar o retrato do ator, o quadro parado usado pela textura do token e a folha de animação. Nunca exibir a folha inteira no mapa, na ficha ou na HUD. Usar a identidade da espécie e da forma, independentemente do apelido e da tradução.
- **Movimento.** Para Pokémon, usar uma folha de oito direções com diagonais próprias. Ler os quadros por direção e a animação de repouso dos metadados de cada folha. Para treinadores, aceitar também quatro direções. Preservar a área ocupada na grade, a escala visual ajustada pelo mestre e as regras de orientação e visão do DAS.
- **Integração proposta.** Avaliar Dylan’s Animated Tokens como no LitM. Verificar a presença do módulo e dos arquivos autorizados no laboratório. Se faltar a animação correta, usar o quadro estático correspondente ou, na ausência dele, a imagem original do ator. Informar a limitação na prévia. A criação e o combate continuam disponíveis. Não alterar os atores existentes, os compêndios ou os padrões globais.
- **Validação.** Usar cópias no G14. Testar uma folha de oito direções, uma de treinador, uma forma alternativa e uma ausência de folha. Conferir repouso, deslocamento manual e automático pelo DAS, diagonais, parada e recarga como mestre e jogador. Verificar seleção, visão, alcance e ancoragem dos efeitos. Conferir se a arte manual é preservada.

**Referências de implementação.** [Importador do LitM](https://github.com/henriquebot/pokemon-litm-tools/blob/632071431598d055dc6e959ae61f3b02a1fe9fdf/scripts/importer-app.js#L508-L527) · [Configuração do token padrão](https://github.com/henriquebot/pokemon-litm-tools/blob/632071431598d055dc6e959ae61f3b02a1fe9fdf/scripts/importer-app.js#L985-L1020) · [Ordem das oito direções no Dylan](https://github.com/righthandofvecna/dylans-animated-tokens/blob/2b4928450fb5788ce074315e4d0d9caff27b23f7/js/spritesheets.mjs#L106-L121).

## 2. Regras, preferências e escolhas do mestre

**Referência proposta** — Pokémon 5e comunitário, revisão 2024, em conjunto com o conteúdo local 0.13.0. A média de PV foi solicitada para a mesa. Os demais padrões de sugestão abaixo são decisões de produto, editáveis pelo mestre. Ler a configuração real de STAB do fornecedor, que é independente da edição de talentos. Nunca alterar a configuração do mundo para acomodar uma ficha.

| Origem | Padrão sugerido | Restrições |
|---|---|---|
| Selvagem | Natureza pela tabela d100, uma habilidade normal sorteada entre as válidas, atributos sugeridos, sem item. Golpes recomendados pelo perfil. | Não atribuir treinador, bônus de vínculo, TM, golpe de ovo, talento especial de chefe ou habilidade oculta grátis. |
| De treinador | Sugerir natureza, habilidade, melhorias e golpes em conjunto. Item opcional. | Respeitar escolhas existentes e recursos disponíveis. Não retirar nada de inventários na prévia. |
| Inicial de jogador | Permitir escolha de natureza e habilidade normal. | Forma não evoluída, SR até ½, estatísticas de partida da ficha. Se houver exceção de campanha, indicar o desvio. |
| Existente | Manter a identidade, histórico, itens, PP e escolhas. Mostrar somente o incremento. | Capturar ou trocar de dono não recria o ator nem recupera PV, estados ou PP. |

**Perfis.** Equilibrado por padrão. Físico prioriza golpes efetivamente baseados em FOR ou DES. Especial prioriza os que usam INT, SAB ou CAR. Defensor privilegia resistência, redução e sustentação. Controle privilegia condições e posição. Suporte privilegia aliados e cura. Aleatório sorteia entre conjuntos válidos. CON entra quando permitida pelo golpe. Os nomes físico e especial são atalhos da interface. O atributo listado pelo golpe prevalece sobre classificações dos videogames.

**Individualidade.** Gerar uma semente por prévia, com opção de repetir. Apenas **Sortear novamente** ou uma nova criação muda a semente. Desempatar por identificador estável. Alterar o nível mantém a natureza e a habilidade escolhidas. Se um campo travado perder validade, pedir decisão local. Não trocar silenciosamente uma escolha do jogador.

**Itens.** Sem item por padrão. Propor uma lista curta de itens seguráveis compatíveis, com origem e motivo, distinguindo passivo, consumível e requisito de evolução. Tratar um espaço normal e um adicional com Ambidextrous como política de capacidade. Verificar cada item por UUID e categoria revisada. Uma pedra evolutiva nunca entra como equipamento automático. Não presumir que todo trinket é segurável, que o efeito é automatizado ou que o treinador possui o item. Ao transferir, mostrar quantidade e exigir fonte e autorização. Manter a criação rápida independente da transferência.

## 3. Dados e identidade

| Fonte local | Ler | Cuidado |
|---|---|---|
| `pokemon5e.pokedex_bestiary` | UUID do ator, dados de NPC, classe, formas, tipos, traços, biografia pública | A classe carrega o nível. Usar a biografia original para as opções. Uma cópia pode ter biografia editada. |
| `pokemon5e.pokemon_moves` e [índice](../scripts/catalog.mjs) | UUID, identificador, atividades, dados de escala, PP, alvos e tipo | Resolver pelo Item original e ID de atividade. O índice cobre compatibilidade, sem declarar que o efeito completo funciona. |
| `pokemon5e.pokemon_features` | Tipos, naturezas, habilidades, talentos e efeitos | Separar edição e pasta. Nomes repetidos e identificadores genéricos existem. Resolver pelo UUID, nunca pela tradução. |
| `pokemon5e.items_and_consumables` | Itens seguráveis, inventário e pedras | Usar uma lista revisada por versão, com exceções documentadas. |
| D&D 5e e DAS | Nível e PV preparados, escala, equipamento e uso | O Builder prevê o resultado e verifica o que o fornecedor aplicou. Uma alteração deve ter um único responsável. |

Carregar o índice básico sob demanda. Buscar o documento completo apenas para a espécie escolhida e dependências necessárias. Para filtros avançados, usar um índice local de metadados versionado e gerado fora do combate. Invalidar por versão, identidade e revisão. Cancelar buscas antigas ao trocar a espécie. Não ler 1.140 atores completos no ready, abrir centenas de fichas ou criar documentos no mundo para calcular sugestões.

**Extração.** Interpretar a estrutura de `system.details.biography.public` com HTML inerte e os marcadores de UUID. Separar Starting, Level N, TMs e Egg por seção. Tratar frações de SR, formas regionais, variações de espaços, listas vazias e links para itens embutidos. Distinguir referências a Actor das referências a Actor.Item. Considerar classe, atributos e itens do ator como dados estruturados. Não reimportar HTML como conteúdo executável nem usar eval em fórmulas. Exibir o texto original sanitizado para condições sem interpretação segura.

**Degradação local.** Uma referência inválida desabilita só a opção afetada. Em conflito de identidade, nível mínimo ou cálculo de PV, bloquear a gravação afetada até revisão. Preservar a origem de compêndio na criação pelo fluxo de importação compatível. Confirmar que [identify](../scripts/rules.mjs) reconhece o item resultante. Manter identidade do ator ao evoluir e registrar a forma atual separadamente da origem histórica. Nunca adivinhar por nome.

## 4. Três entradas para o mesmo cálculo

1. **Criar a forma escolhida.** Tomar o bloco no nível mínimo como fotografia inicial. Validar nível inteiro entre esse mínimo e 20. Aplicar melhorias somente nos níveis posteriores ao mínimo. Não somar artificialmente os bônus de uma linhagem anterior. No nível mínimo usar apenas Starting. Acima do mínimo, selecionar até a capacidade legal entre Starting e as faixas da forma até o nível final. Esta seleção direta é uma conveniência de criação para encontros. Para reproduzir a carreira de um parceiro, usar a progressão passo a passo.
2. **Subir um ator existente.** Partir do nível, dos PV e das escolhas atuais. Processar cada nível na ordem, reunindo os resultados em uma prévia. Permitir preencher vagas válidas e trocar no máximo um golpe conhecido por nível. Cada troca precisa de registro no nível em que ocorreu. Não ofertar novamente marcos históricos sem informação. Para imports antigos, mostrar **Histórico anterior desconhecido** e permitir revisão explícita separada.
3. **Evoluir durante a progressão.** Validar forma de origem, destino, nível, condição e eventual item. Oferecer manter a espécie. Se adiar, registrar o próximo nível de elegibilidade. Se aceitar, aplicar primeiro a transformação, depois os benefícios normais daquele nível. Se a evolução for processada após o ganho já registrado, reconciliar apenas a diferença, inclusive a troca de dado daquele nível. Um nível nunca é cobrado ou concedido duas vezes.

Ao gerar diretamente uma forma, respeitar a escolha do mestre mesmo se ela já puder evoluir. O nível mínimo de uma ficha encontrada e a condição de transformação de outra são conceitos distintos. Ivysaur pode ser criado no nível 5. Bulbasaur só pode evoluir para ele a partir do nível 6 nessa base.

### Progressão

- Em cada nível, atualizar o dado de vida e os PV. Ler proficiência derivada. Revisar listas de golpes em 2, 6, 10, 14 e 18 conforme a espécie. Aumento de dano nos patamares 5, 10 e 17 conforme o golpe.
- Nos níveis 4, 8, 12, 16 e 20 conceder 4, 3 ou 2 pontos para famílias de um, dois ou três estágios, respectivamente. Usar o total da família, inclusive na última forma. Teto 20. No marco 20, teto 22, ou 30 com SR de pelo menos 15. Respeitar exceções explícitas como Gifted.
- Exibir **Atributos ou talento** a cada marco elegível, com opção sugerida e saldo visível. A referência permite empregar até dois pontos em um talento. Para a primeira implementação propor custo 2, um talento por marco e saldo em atributos. Registrar essa convenção na prévia. Aplicar os bônus próprios do talento uma vez. Manter a política isolada para revisão.
- Avaliar os seis atributos pelo ganho de modificador, acerto, CD, dano, PV e perfil. Enumerar as distribuições legais do pequeno orçamento de cada marco. Comparar com talentos elegíveis e simular de novo o conjunto de golpes. Sugerir um talento somente com benefício verificável. Sem avaliação confiável, priorizar atributos e manter a escolha manual. Critérios de desempate incluem preservar escolhas e reduzir pontos sem ganho imediato.
- Verificar pré-requisitos e repetições por ID e edição. Gifted exige nível 10. Hidden Ability acrescenta uma habilidade oculta válida. Ambidextrous abre um espaço adicional de item. Extra Move acrescenta uma vaga por aquisição, até seis golpes, além de Struggle quando presente. Respeitar traços de espécie, efeitos nativos e exceções revisadas.
- A progressão comum de D&D só oferece o que existe nas classes do pacote. Oferecer o fluxo do Bridge por ação própria. Ao detectar alteração externa, oferecer reconciliação dos ganhos ainda não aplicados. Não interceptar todo updateActor para reaplicar benefícios.

### PV pela média

Preservar os PV iniciais publicados e os ganhos históricos. Para novos níveis, usar a média fixa de D&D 5e. Com dado de N faces, o valor é N/2 + 1. Somar o modificador de CON, com mínimo de 1 por nível. Nunca rolar PV. Aumentos permanentes de CON repercutem retroativamente.

No D&D 6.1.2, o máximo bruto do NPC pode representar só o complemento fixo. A classe traz os ganhos em HitPoints. Para um ator regular, calcular o complemento inicial como máximo permanente preparado menos a contribuição histórica de classe e os demais bônus já contabilizados. Conservar esse complemento. Verificar a soma de cada parcela com a CON final. Não gravar o total calculado como complemento. Separar PV temporários, modificadores temporários e bônus de efeitos.

Antes de mudar o dado numa evolução, materializar o valor numérico dos dados antigos marcados max ou avg, sem incluir CON. Esses marcadores são reinterpretados com o dado atual pelo sistema. Preservar os números efetivamente obtidos nos níveis anteriores, adicionar o bônus de evolução uma vez e usar o novo dado a partir do nível da mudança. Conferir também a fórmula de dados de vida do NPC e a recuperação em descanso.

Ator novo começa cheio. Para ator existente, propor manter o dano sofrido e os PV temporários. Manter desmaiado em zero, sem cura ou PP gratuitos. Exibir qualquer exceção antes da confirmação. Shedinja com Paper Thin preserva 1 PV e dispensa a progressão comum.

### Evolução

Preservar UUID do ator, apelido, natureza, treinador, vínculo, inventário, talentos, efeitos persistentes elegíveis, estados, golpes conhecidos, PP gastos e permissões. Manter os atributos obtidos. Distribuir o orçamento da evolução definido na ficha, até quatro pontos por atributo e teto 20, sem reduzir atributos já acima dele. Só permitir compra de talento com esse orçamento se houver exceção expressa. Separar esse saldo do marco normal.

Somar duas vezes o nível em PV permanentes na evolução comum. Atualizar dado, CA natural, movimento, sentidos, tipos, traços, proficiências e resistências conforme a forma. Manter proficiências anteriores e agregar as novas. Se a habilidade ficar incompatível, escolher entre as novas e revisar a oculta se o talento existir. Preservar golpes herdados já conhecidos. A partir da evolução, novas escolhas vêm da lista da forma nova. Não reaprender um golpe antigo esquecido sem outra fonte válida.

Exibir bifurcações reais e motivos de indisponibilidade. Se o requisito depende de horário, local, amizade, troca ou interpretação da mesa sem fonte segura, marcar para o mestre confirmar. Tratar transformação temporária e famílias com regras especiais separadamente. Não acionar o botão experimental de evolução do fornecedor.

## 5. Como recomendar os golpes

**Critério de produto.** Recomendar um conjunto útil para um adversário desconhecido. O jogador pode substituir qualquer sugestão legal. A fórmula é uma heurística inicial explicável, com parâmetros centralizados e testes próprios. Evitar a promessa de uma combinação universalmente ótima.

1. **Filtrar.** Juntar as fontes permitidas para o nível e a forma. Deduplicar por UUID. Separar TMs, ovos e exceções com origem comprovada. Excluir do preenchimento automático as atividades que o Bridge bloqueia. Um golpe com operação principal válida pode continuar candidato quando apenas a atividade auxiliar for inaplicável. Mostrar a causa de toda exclusão. Se faltar uma opção utilizável, oferecer criar com pendência explícita. Nunca inventar golpes para preencher a barra.
2. **Projetar.** Usar o melhor atributo legal de MOVE conforme o fornecedor e a escolha manual. Ler o patamar da escala do item, as atividades reais e os PP máximos. Avaliar o dano médio dos dados e os únicos modificadores previstos na fórmula. Incluir STAB uma vez por alvo e golpe, conforme a configuração real. Distinguir ataque, salvaguarda, automático e cura. Não copiar percentuais dos videogames. Não contar efeitos de texto como se fossem aplicações automáticas.
3. **Estimar.** Para uma comparação reproduzível, usar alvo neutro hipotético com CA 12 + proficiência do usuário e bônus de salvaguarda igual à mesma proficiência. Esses números servem só à recomendação. Com ataque A, usar p = limitar((21 + A − CA)/20, 0,05, 0,95). Para salvaguarda com bônus S, usar p de falha = limitar((CD − S − 1)/20, 0, 1). Valor esperado = p × benefício integral + (1 − p) × benefício residual comprovado. Usar p = 1 para aplicação certa. Desconsiderar crítico, condições específicas e vantagem na estimativa básica. Se a fórmula for especial ou desconhecida, marcar incerteza. Não projetar dano fictício.
4. **Pontuar.** Escalas entre 0 e 1. D é o dano esperado direto dividido pelo maior dano esperado elegível, ou zero sem referência. U é utilidade validada por função e probabilidade, com 1 para efeito principal e 0,5 para secundário antes de ponderar a chance. P = mínimo(PP máximos / 15, 1). R vale 1 para opção de alcance de pelo menos 30 ft e 0,5 para alcance menor positivo, incluindo corpo a corpo. Usar distância normalizada pelo sistema. F é aderência ao perfil, 1 para função principal, 0,5 para complementar e 0 para irrelevante. No Equilibrado, F = 0,5 para todos. A é a confiança operacional, 1 para fluxo comprovado, 0,5 para mecanismo parcial e 0 para execução manual. Um efeito desconhecido não recebe crédito mecânico. Registrar motivos.
5. **Montar.** Começar pelas escolhas travadas. Base = 35D + 20U + 10P + 5R + 20F + 10A. Em Controle, Suporte ou Defensor, transferir 15 pontos de D para U. Se não há ataque funcional, reservar uma vaga para dano quando existir. Para cada inclusão, recalcular a contribuição ao conjunto. Somar 12 para um novo tipo ofensivo, 10 para a primeira opção útil de controle, cura ou proteção e 5 para a primeira alternativa próxima ou distante. Descontar 18 por redundância de função, tipo e alcance simultâneos. Fazer uma rodada de trocas individuais que melhorem a soma do conjunto, calculando cada bônus de diversidade uma vez e mantendo travas e requisitos. Desempate estável. Não favorecer STAB duas vezes.
6. **Explicar.** Exemplos de justificativa na interface incluem “usa seu melhor atributo”, “cobre outro tipo”, “preserva PP” e “única opção de cura”. Mostrar o que seria perdido ao substituir. Cada recomendação aponta a origem e o nível. Nunca decidir o alvo ou lançar um golpe durante a geração.

Sem histórico suficiente para classificar uma habilidade, talento ou efeito, manter a opção visível e declarar o limite. Combos e sinergias entram por regras curtas associadas a IDs revisados. Comparar apenas opções permitidas. Um conjunto especializado não deve perder escolhas travadas ao mudar de perfil.

## 6. Gravação e integração

- Calcular tudo em memória com entradas explícitas. Separar leitura do compêndio, cálculo de progressão, seleção de golpes, interface e gravação. Centralizar capacidade e elegibilidade no Bridge para compartilhar com a HUD e a sincronização.
- Registrar em flags próprias, com versão de esquema, forma atual, origem, nível inicial, ajustes permanentes, escolhas travadas, melhorias por nível, evoluções e ganhos de PV. Usar chaves estáveis por ator, marco e transformação. Guardar apenas dados necessários para manter o histórico e prevenir duplicação.
- Na confirmação, conferir novamente usuário, revisão do ator, itens, PP, fontes, vagas e recursos de evolução. Recusar prévia vencida. Um único cliente autorizado efetua as alterações. Serializar operações por ator, inclusive solicitações concorrentes. Desabilitar o botão enquanto grava.
- Preservar itens manuais alheios à operação, IDs dos golpes retidos e respectivos gastos. Criar os novos a partir de documentos válidos com atividades intactas. Struggle fica fora do limite e não deve ser duplicado. No novo ator, oferecer **Equipar e sincronizar na HUD** já marcado. No existente, manter a preferência atual. Atualizar só o necessário e sincronizar uma vez no fim, após a atualização do fornecedor. Sem mexer em atalhos particulares ou em atores alheios.
- As escritas entre documentos não têm garantia de atomicidade. Validar antes, guardar a diferença anterior, registrar etapas, interromper em conflito e desfazer apenas mudanças próprias ainda intactas. Se não for seguro restaurar, sinalizar pendência de recuperação e impedir novo débito. Nunca apagar o ator original. Nenhuma escrita na VM ou nos compêndios.
- Verificar no estado final nível, PV, modificadores, tamanho do conjunto, identificação, PP e HUD. Reabrir para provar persistência. Alterar equipamento não implica conjurar, atacar ou disparar mídia.

## Referências para manutenção

- [Progressão e evolução](https://poke5e.app/pt/rules/pokemon-leveling), [treinador inicial](https://poke5e.app/rules/trainer-class), [habilidades](https://poke5e.app/rules/abilities), [naturezas](https://poke5e.app/rules/natures), [talentos](https://poke5e.app/rules/feats), [combate](https://poke5e.app/rules/combat), [itens](https://poke5e.app/pt/items), [captura](https://poke5e.app/rules/catching-pokemon) e [encontros](https://poke5e.app/rules/encounters). Referência comunitária, revisão 2024.
- O [gerador de encontros do site](https://github.com/Auroratide/poke5e/blob/19a9b18e23c5b8ae55f0b9e28de90b9f7ed0c3bd/src/lib/poke5e/encounters/Encounter.ts#L157-L194) usa a forma base, [ajusta PV pelo nível](https://github.com/Auroratide/poke5e/blob/19a9b18e23c5b8ae55f0b9e28de90b9f7ed0c3bd/src/lib/dnd/level/DynamicLeveler.ts) e [sorteia até quatro golpes](https://github.com/Auroratide/poke5e/blob/19a9b18e23c5b8ae55f0b9e28de90b9f7ed0c3bd/src/lib/moves/MovesetGenerator.ts). O ranking e a aplicação dos marcos posteriores ao mínimo são escolhas do Bridge. O [formulário de talentos do site](https://github.com/Auroratide/poke5e/blob/19a9b18e23c5b8ae55f0b9e28de90b9f7ed0c3bd/src/lib/poke5e/level-up/effects/AsiOrFeat/AsiOrFeatFieldTemplate.svelte) exibe um saldo diferente com talento e requer ajuste manual. Manter a política de custo explícita.
- Pokémon 5e 0.13.0 · [packs](https://github.com/MissingGlitch/pokemon5e-foundry-module/tree/0.13.0/packs), [Move Manager](https://github.com/MissingGlitch/pokemon5e-foundry-module/blob/0.13.0/esmodules/html_inputs/inputMoveManager.js#L504-L511), [escala e STAB](https://github.com/MissingGlitch/pokemon5e-foundry-module/blob/0.13.0/esmodules/html_inputs/inputUpdateMoves.js#L90-L180), [evolução pendente](https://github.com/MissingGlitch/pokemon5e-foundry-module/blob/0.13.0/esmodules/html_inputs/inputEvolvePokemon.js).
- D&D 5e 6.1.2 · [nível do NPC](https://github.com/foundryvtt/dnd5e/blob/release-6.1.2/module/data/actor/npc.mjs#L364-L394) e [cálculo de PV](https://github.com/foundryvtt/dnd5e/blob/release-6.1.2/module/documents/advancement/hit-points.mjs#L107-L137). Conferir os contratos após atualização.
