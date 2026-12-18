# Backlog incremental v2 | Pokémon DAS Bridge

## Prioridade atual · 17/12/2026

[18/12 • 06, 07 e 10](Campo-G14.md) · Ensaios de efeitos de turno, clima, terreno e golpes especiais. Validar os encadeamentos no G14 antes de ampliar a aplicação.

[18/12 • G4, 06, 07, 10 e 11](Evolucao-G14.md) · Prévia de evolução e defesas na ficha em desenvolvimento. Passivas, multiacerto, dreno, recuo, captura e troca apenas em testes. Preservar os ensaios em cópias antes da ativação.

[18/12 • Prévia G3 pela ficha](Previa-Progressao.md) · Simulação de PV, pontos e uma escolha de golpe por nível. Talentos integrados à simulação. Pendente confirmar a interface no G14, validar a evolução e testar gravações.

[Avanço offline de G3–G4 e 06/11](Previa-Progressao.md) · Cálculos em cópias de dados, sem ativação em jogo. Manter o ensaio dos fornecedores antes da integração à ficha.

[Auditoria de reaproveitamento no G14](Reuso-Pokemon-Assets-G14.md) · Testar primeiro os três módulos opcionais em cópias. Priorizar G1–G2 (forma com apelido, oito direções e retrato manual), depois 01–04 e 08–09 (movimento e impacto único), por fim 10 (equipe, campo e captura). Não desenvolver animação de caminhada, diálogos, pesca ou colisões no Bridge. Manter 05–07 e 11. O item 12 inclui regressão com e sem os opcionais. Nenhuma compatibilidade em cena presumida.

**17/12/2026 • [08 e 09 parciais](Midia-G14.md)**. Receitas e prévia publicadas na 0.3.0. A prioridade de 16/12 abaixo é histórica.

## Prioridade histórica · 16/12/2026

**Combate pela HUD do DAS e avaliação audiovisual antes de G3 e G4.** G1 e G2 continuam disponíveis na versão de desenvolvimento. A subida de nível e a evolução ficam na fila. Esta ordem substitui a de 15/12. A integração audiovisual ainda não foi implementada.

1. **[Fluxo básico do DAS (01–04) concluído no G14](#combate-basico-01-04).** Para golpes de alvo individual, selecionar na HUD e clicar no alvo sem T. Cancelamento ou alvo inválido preservam PP e ação. Um uso válido cobra uma vez, inclusive quando erra. Manter as exceções abaixo separadas.
2. **Investigar o PokéRogue em paralelo (preparação do 08).** Cruzar em lote os 800 identificadores e 916 atividades com as definições de golpe. Avaliar sons e visuais separadamente antes de ampliar a seleção manual de BLFX e PSFX. Conferir tempos, repetições, volume, variações e casos que usam a voz da espécie. Comparar a geometria de origem, destino e área no mapa com a apresentação em batalha lateral. Usar o Showdown como referência visual adicional.
3. **Validar o disparo pelo DAS (08, após 02 e 04).** Levantar o que DAS Animations, BLFX e Automated Animations já reproduzem. Escolher um responsável por canal e fase. Comparar o áudio específico com PSFX e os visuais com BLFX/JB2A. Confirmar em cena acerto, erro, cura, área e cancelamento. Não tocar impacto ao errar, duplicar áudio ou gravar alterações no Auto-Rec. A ausência de mídia nunca impede a ação.
4. **Consolidar o catálogo (09, após 07 e 08).** Reaproveitar a aba Mídia v2. Por golpe e atividade, registrar origem, fase, visual, som, alternativa, condições de uso e evidência. Separar correspondência de nome, arquivo verificado, prévia e combate validado. Automatizar por família e revisar exceções. Manter só referências e metadados no Git, sem mídia de terceiros ou carregamento remoto durante o combate.

### Visual dos atores

**Requisito do gerador, em paralelo à avaliação dos golpes.** Seguir o [modelo de pixel art e spritesheets](Gerador-Pokemon-Fase-1.5.md#pixel-art-e-spritesheets) do Pokémon LitM Tools. Ao criar o ator, configurar retrato e token de mapa automaticamente. Para Pokémon, exigir oito direções reais, incluindo as diagonais. Para treinadores, respeitar as direções da folha disponível. O andamento desta entrega é independente da escolha de efeitos de ataque.

**Aceite pendente no G14.** Conferir em cópias a criação, o arraste para a cena, os oito sentidos de movimento, a aproximação pela HUD do DAS e a recarga. Registrar a cobertura por espécie e forma. Um token estático permite jogar, mas continua pendente na contagem de oito direções.

**Base de comparação.** No [índice do Bridge](../scripts/catalog.mjs) em `c3615ac`, 795 de 800 identificadores coincidem exatamente com nomes de [arquivos JSON de batalha do PokéRogue](https://github.com/pagefaultgames/pokerogue-assets/tree/2417b23e196eef1473ae862df4e2c5c33fc0c2dc/battle-anims). Revisar `draco-power`, `halo-song`, `snowscape`, `tera-blast` e `vice-grip`. Essa contagem não mede cobertura audiovisual. Verificar [a procedência de cada som](https://github.com/pagefaultgames/pokerogue-assets/blob/2417b23e196eef1473ae862df4e2c5c33fc0c2dc/audio/REUSE.toml) e as condições aplicáveis ao uso em mesa e à distribuição antes de adotar uma fonte.

**Primeira amostra.** Tackle (contato), Ember (projétil), Thunderbolt (dois sons), Growl (voz da espécie), Synthesis (cura), Worry Seed (salvaguarda e cancelamento) e Flamethrower (área). Testar um representante por comportamento adicional. A decisão entre provedores depende dos resultados.

<a id="combate-basico-01-04"></a>
## Combate básico 01–04 · 16/12/2026

O mestre conduziu cinco rodadas no G14 local com duas cópias, atacante vinculado e defensor sintético. Um segundo cliente entrou com papel de jogador e posse apenas do atacante. Cliques simulados na HUD e no mapa, com indicação programática do token sob o cursor, sem T. A evidência anterior de mestre cobre ficha via Activity.use, aproximação, área e restauração.

|Item|Resultado observado|
|---|---|
|01 · Identificação e acesso|O jogador não conseguiu sincronizar o defensor nem usar seu golpe. Os testes automatizados rejeitam origem externa e ID trocado. Sem origem comprovável a Bridge se abstém.|
|02 · HUD|Worry Seed em reserva preservou 5 PP e a ação. Ao reequipar, um único atalho. Synthesis dispensou a escolha de Power, gastou 3→2 PP e curou 50→79 PV com rolagem 29. As três escolhas com operações reais continuam nativas.|
|03 · Mira|Esc em Worry Seed manteve 5 PP, zero alvos e ação livre. Elevação de 55 ft impediu o gasto. Na diagonal a três casas, 5→4 PP e uma salvaguarda 19. Uma parede real impediu Leech Seed mesmo após confirmação, com 4 PP e ação livre.|
|04 · Consumo|Vine Whip a 15 ft sem deslocamento errou com 17 contra CA 80. Gastou 15→14 PP e uma ação, sem dano. Leech Seed errou contra CA 80 por 5→4 PP. Na rodada seguinte, removida a parede e limpa a marca do veto, acertou com 22 contra CA 1, gastou 4→3 PP e uma ação. O dano 11 com vulnerabilidade reduziu 132→110 PV uma vez.|

**Cobertura.** Conferência estrutural em 166 documentos do pack, com 157 R1 e quatro ataques sem modalidade projetados à distância, mais cinco corpo a corpo com alcance ampliado. Os quatro são Bitter Malice, Confuse Ray, Gastro Acid e Pyro Ball. Os cinco são Vine Whip, Shadow Sneak, Fire Lash, Lunge e Volt Tackle. Apenas amostras por família foram disparadas em cena. Em Node, 18 testes passaram, incluindo conversão métrica, unidade desconhecida, edição de alcance, PP desatualizados, alvos duplicados e atalho obsoleto. Catálogo validado com 800 golpes e 916 atividades. ZIP local verificado.

**Exceções em aberto**

- P1 mantém 33 destinos individuais. Dez reações dependem do evento de origem e 11 destinos especiais dependem de seleção própria. Continuam bloqueados antes do gasto. A lista de destinos está na evidência de 15/12.
- R2 ainda exige modalidade dupla em Force Palm e regras de deslocamento ou preparação para Bounce, Dig, Dive, Dragon Ascent, Fly, Shadow Force, Skull Bash, Sky Attack e Spectral Thief. Doze R3 seguem sem distância confiável.
- Após veto, o DAS pode manter o alvo marcado. Logo após mudar a rodada, a HUD chegou a indicar ação indisponível. O aviso foi cancelado e a cura funcionou após atualizar a ação. Falta testar cena métrica e jogador com atacante sintético. A evolução e o Move Manager completo permanecem fora deste recorte.

Removidos usuário temporário, combate, parede, duas cópias, dois tokens e 16 mensagens de teste. Conferidos os totais iniciais de cinco atores, cinco tokens, 124 mensagens e um usuário. Pausa restaurada antes de reabrir sem depuração. Entrada local respondeu com redirecionamento para /join.

## Incremento após a8170af • [evidências no G14](Resultados-G1-G2.md)

| Etapa | Entregue | Pendente |
|---|---|---|
| P0 | Reserva e cancelamento em token sintético, erro contra CA 80 com um PP, revalidação do item na cobrança, capacidade por Extra Move. | Sessão real de jogador, desvios de geometria e políticas para 21 destinos especiais. |
| G1 | Prévia por forma e UUID, evolução de PV por média, marcos e índice local. 1.140 formas verificadas no mínimo e 16.863 pares de PV sem melhoria. | Conferir exceções com efeitos externos e identidade de imports antigos. |
| G2 | Criação do mestre e integração HUD verificadas em cópias. Busca, filtros, perfil, distribuição, travas, prévia de custos e recomendações. | Ampliar talentos além dos 18 com política de criação, curadoria de itens e classificação de utilidades. Testar permissões em cliente jogador. |
| G3/G4 | Cálculos e histórico preparados. | Progressão incremental, transações de inventário, reconciliação, evolução e reversão. |

## Evidência G14 • 0.1.0 • 15/12/2026

|ID|Resultado observado|Limites e próximos testes|
|---|---|---|
|01|800 identificadores e 916 atividades. Controle negativo SRD e ID alterado em Node. Cópias da cena reconhecidas pela origem do ator.|Sem origem comprovável a integração se abstém. Validar atores criados do zero e variantes de importação.|
|02|Na cópia vinculada, prévia 5, equipamento 4 + Struggle, nova prévia 0. Substituição, reaprendizagem com outro ID, recarga, reserva e restauração manual aprovadas. Power em 46/49, incluindo 18/18 curas. Synthesis na HUD gastou 3→2 e curou 50→73 com rolagem 23.|Três itens com múltiplas operações seguem para escolha nativa. Testar evolução pelo fornecedor, Move Manager completo, jogador e sincronização de token sintético. A ficha conserva o seletor original.|
|03|157/157 R1 conferidos no pack e aceitos por content.validate. Leech Seed projetou 80 ft e acertou a 20 ft. P1 com 33 destinos individuais, 10 reações bloqueadas e 11 ações bloqueadas. Worry Seed sem T abriu mira, Esc preservou 5 PP e zero alvos. A 40 ft mesmo forçando o aviso manteve PP e alvo, gerou aviso do mestre e permitiu uso válido no mesmo turno.|Pendente seleção especial para Curse, Dream Eater, Me First, Stone Edge, Swift, Tachyon Cutter, Teatime, Teleport, Tidy Up, Transform e Weather Ball. Reações precisam da origem do evento. Não liberar por confirmação genérica. Conferir diagonal, elevação, parede real, unidades métricas e exceções de cópias editadas. R2/R3 fora do lote.|
|04|Worry Seed 5→4 e uma salvaguarda 16. Growl 20→19 e uma salvaguarda 14. Tackle 20→19, ataque 27, dano 32, PV 132→100. Leech Seed 5→4, ataque 14, dano 18 de grama, vulnerabilidade nativa e uma alteração 100→64. Tackle a 20 ft aproximou 15 ft, ataque 26, dano 14. Sleep Powder, Vine Whip e Struggle abriram mira e cancelaram sem gasto.|O teste de ficha chamou Activity.use diretamente. Cliques simulados no canvas, com hover indicado quando a janela estava sem foco. Falta erro de ataque controlado, validar modalidade R2 de Vine Whip e medir orçamento em todos os cancelamentos. Não inferir efeitos secundários pelo cartão.|

Cinco testes Node em tests/bridge.test.mjs. O lote real usou documentos temporários de compêndio, sem disparar 157 ataques. O combate durou cinco rodadas. Removidos dois atores, dois tokens, combate e 25 mensagens exclusivas das cópias. Restaram os quatro tokens e 120 mensagens iniciais. Pausa restaurada antes de reabrir o G14 sem depuração. Fase 1 parcial, sem liberação para produção.

Complementa os testes de aceitação da v1. As primeiras 11 abas do catálogo v2 orientam a implementação. Estimativa de trabalho humano assistido por Codex, em dias-pessoa. Inclui revisão de código gerado. Não pressupõe taxa fixa de conversão de IA.

## Fase 1.5 · Fichas e progressão

**Plano histórico de 15/12/2026 · G1 e G2 já implementados na versão de desenvolvimento.** [Regras e interface](Gerador-Pokemon-Fase-1.5.md) · [Evidências, fila de trabalho e 20 testes de aceitação](Validacao-Gerador-Fase-1.5.md).

A fase de fichas abrange G1–G2 (gerador), G3 (subida de nível), G4 (evolução) e G5 (regressão). O item 10 continua responsável pela integração com a equipe, as trocas e a captura. Os orçamentos históricos abaixo não foram recalculados para o novo escopo.

A política para novos ganhos de PV é sempre a média fixa. Preservar valores anteriores. Atualizar esta seção com evidências após cada entrega. A leitura estática do catálogo não conclui testes no G14.

## Cenários de decisão

|Entrega cumulativa|Programação|Curadoria|Testes funcionais|Validação humana|Total|Confiança|
|---|---:|---:|---:|---:|---:|---|
|1 · Fluxo básico|9–15|2–4|4–7|1–2|16–28|Média|
|2 · Combate avançado|22–38|7–13|10–17|3–6|42–74|Média-baixa|
|3 · Avançado e audiovisual integral|29–51|17–33|15–27|5–10|66–121|Baixa|
|4 · Catálogo, passivas, equipe e regressão|42–74|25–49|22–41|8–16|97–180|Baixa|

A estimativa anterior de 117–231 cai para 97–180 por reaproveitar a barra, seus handlers, a validação de conteúdo e os testes automatizados. As faixas são propostas de orçamento. Não representam produtividade medida. Os 16–28 dias iniciais ainda dependem de prova de mira antes de consumir. O cenário 3 presume mídia licenciada suficiente e possibilidade de compor variantes. Arte original, licenças e mudanças de APIs externas não entram na faixa.

Processamento automatizado separado do esforço humano: extrair 800 golpes, 916 atividades e 309 passivas por versão, validar regras e comparar 5.023 cópias localmente. Reexecutar suítes a cada alteração. Registrar duração e custo do ambiente de execução no primeiro ciclo, sem converter tempo de máquina em dias humanos. Para calibrar curadoria, cronometrar 30 golpes distintos por comportamento, 12 passivas e uma sequência por família visual. Separar aprovação artística do teste técnico. Manutenção futura fora do total, reservar inicialmente 1–3 dias por atualização compatível e reestimar alterações de modelo ou hook.

## Sequência e critérios de conclusão

|ID|Prioridade|Depende de|Dias adicionais|Entregável e aceite|
|---|---|---|---:|---|
|01|P0|—|2–4|Fixar versões e fixtures, conferir diagnóstico local e origem. Um item SRD homônimo nunca recebe regra Pokémon|
|02|P0|01|4–7|Integrar handler da barra, H1 e U1/U2. Quatro ativos e Struggle. A cura não oferece Power como segunda operação quando inequivocamente auxiliar|
|03|P0|01,02|5–9|Resolver R1 e P1 antes de consumo. Cancelamento preserva PP, alvo e ação. Nenhum gasto sem destinatário válido|
|04|P0|03|5–8|Validar fluxo básico em ficha e HUD. Medir aproximação, acerto, dano, salvaguarda e cura com um débito|
|05|P1|04|6–11|R2/R3 e T3–T5. Verificar alcance estendido, arremesso, reação, ponto e grupo. Nenhuma segunda mira para etapa filha|
|06|P1|04|8–14|Condições e passivas de referência. Validar 302 aliases e isolar 22 divergências. Turnos e cura encerram efeitos conforme regra|
|07|P1|05,06|12–21|Compilar famílias principais e testar multiacerto, drenagem, recuo, preparação, campo e economia. Provar STAB, mitigação e crítico únicos|
|08|P1|02,04|7–13|Priorizar DAS, conferir impacto do Assets e resolver mídia ausente por fase e testar os 13 modelos, sem escrita padrão em Auto-Rec ou dupla reprodução|
|09|P1|07,08|17–34|Curar propostas e preencher lacunas dos 800. Cada linha possui vídeo, som, alternativa e validação ou bloqueio explícito. Só declarar integral sem bloqueios|
|10|P1|06,07|10–19|Reusar vínculo de treinador quando disponível. Conferir equipe ativa, permissões e evolução. Troca com iniciativa e orçamento preservados. Tools e captura opcionais não criam duplicatas|
|11|P1|07,10|14–26|Fechar classificação das 309 passivas e 800 golpes. Evidência positiva e negativa por regra, decisão humana explícita para G|
|12|P2|09,11|7–14|Regressão, tradução, jogadores, reversão e estabilidade em laboratório externo. Publicação somente após todos os P0|

## Lotes por causa, sem repetição de testes equivalentes

- **P1/P2** — começar com Worry Seed, controle Sleep Powder e um caso coletivo Teatime. A primeira evidência obrigatória é a ordem entre interrupção e consumo. Se não houver ponto seguro, bloquear o uso e oferecer escolha explícita. Aplicar o mesmo teste automatizado a todas as 54 entradas. Confirmar 26 saves de ação, dez reações e os destinos restantes. Nunca generalizar creature para todas.
- **T3/T4** — testar uma atividade self com alvo e uma com regra externa adicionada, depois Zing Zap em dois alvos. Verificar uma rolagem por ataque, um PP e um gatilho de flinch por resultado. Testar área com template e aliado que exclui o autor.
- **R1/R2/R3** — verificar as 157 entradas com validateEntry e fonte. Testar Leech Seed, Vine Whip e uma modalidade ausente. Usar 17 limites da planilha como controles, depois medir origem real, diagonal, elevação e parede. As 12 entradas sem número exigem leitura de regra.
- **H1/U1/L1** — testar primeiro equipamento em cópia virgem, desequipamento, esquecimento pelo Move Manager, reaprendizagem com ID diferente e recarga de sessão. Confirmar ausência de duplicatas e preferência manual. Revisar as 49 Power e 18 curas. Comparar labels.target nas duas línguas para uma entrada sem count e outra com count. Não alterar 251 golpes por defeito de apresentação presumido.
- **Condições** — comparar ID canônico, descrição do golpe, efeito da cópia e página. Cobrir Thunderbolt, Zing Zap, Lovely Kiss, Yawn, Petal Dance e Eerie Impulse. Testar uma imunidade, uma recuperação, um estado recorrente e uma troca por caminho distinto. Não gastar turnos repetindo variantes de cor ou nome.
- **Mídia** — testar disparo mecânico com um representante por fase distinta. A prévia isolada não substitui o teste em cena. Controlar colisão BLFX/Automated Animations, nome traduzido, item renomeado, ataque múltiplo e remoção de loop. Reclassificar em lote as 212 entradas sem correspondência, 141 com som apenas, 15 de ciclo especial e 432 propostas visuais após comparar as novas fontes.
- **Governança** — para cada nova incompatibilidade anexar trecho de código, predicado, população, exceções, amostra funcional e estado restaurado. Guardar classificações propostas separadas das aprovações. Não repetir uma bateria inteira por golpe se o contrato e o caminho de execução forem iguais.
