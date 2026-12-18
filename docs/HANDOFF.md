# G14 • Pokémon DAS Bridge

**18/12/2026 • [Campo, passivas e golpes especiais](Campo-G14.md)**. 74 testes. 94 golpes em prévia de condições, 80 na aplicação opcional. 44 ataques, 27 passivas e 8 campos em ensaios offline. Sem publicação.

**18/12/2026 • [Evolução e defesas na prévia](Evolucao-G14.md)**. 433 caminhos simulados, quatro divergências documentadas. Passivas, golpes especiais e equipe em testes isolados. 67 testes aprovados. Sem publicação ou gravação.

**18/12/2026 • [Talentos na prévia G3](Previa-Progressao.md)**. Filtro dos 18 IDs revisados, bônus e vagas por nível. 59 testes Node. Somente simulação, ainda sem ensaio no G14.

**18/12/2026 • [Simular subida de nível](Previa-Progressao.md)**. Prévia G3 na ficha em desenvolvimento. Sem gravação ou nova versão. 55 testes Node e interação com dados fictícios em Chromium. Ainda falta conferir no G14.

**17/12/2026 • [Prévia offline de G3, G4 e proteções](Previa-Progressao.md)**. Base 0.3.2. Cálculos isolados e 50 testes aprovados. A interface da ficha, o ensaio em cópias e a gravação continuam pendentes.

**17/12/2026 · 0.3.2** · G14 • Os 800 golpes têm efeitos associados por identificador, em 110 receitas compartilhadas. O Bridge registra os golpes reconhecidos diretamente no DAS Animations 0.19.0. Mídia automática ligada por padrão, com opção de desligar. Áreas seguem o DAS. Requer mídia instalada. 39 testes aprovados e 856 atividades conferidas no seletor do DAS. Reprodução em cena pendente. [Teste no G14](Midia-G14.md). O mestre confirmou movimento normal na 0.3.1.

**17/12/2026 · Próximo ensaio** · [Auditoria de reaproveitamento no G14](Reuso-Pokemon-Assets-G14.md). Antes de escrever código, testar o recurso existente no G14 em cópias. Registrar lacunas reproduzíveis. Começar por aparência e movimento, depois dano, equipe e captura. O F12 confirmou 22 fases com visuais registrados, sem teste de reprodução automática.

**17/12/2026 • [Mídia 08–09](Midia-G14.md)**. Pacote experimental 0.3.0. 338 atividades condicionais, prévia local de 12, zero testes em cena. Preservar a simulação de condições.

**0.2.1 • Condições.** A funcionalidade integra o próprio Bridge. [Limites, testes e próximos passos](Condicoes-G14.md). Manter a simulação na primeira rodada do G14. Usar Atualizar pelo manifesto original. Ainda sem teste no Foundry.

**16/12/2026 · Distribuição 0.2.0.** A versão experimental reúne G1, G2 e combate básico 01–04. A instalação usa o mesmo manifesto público. Veja o [histórico](../CHANGELOG.md). As referências a versões anteriores abaixo registram o estado de cada rodada.

**16/12/2026 · Combate básico 01–04 concluído no G14.** Consulte a [matriz de mestre e jogador](Backlog-Pokemon-DAS-Bridge-v2.md#combate-basico-01-04). A HUD encaminha o golpe à atividade nativa. A Bridge confere a posse, a reserva, os PP e o alvo antes do consumo. As correções de modalidade e distância ficam na cópia de uso. Os testes com jogador complementam a rodada anterior de mestre. O laboratório foi restaurado sem depuração. Sem release.

Ao retomar combate, separar as reações, os destinos especiais e os alcances condicionais do fluxo individual. O DAS pode manter a marca após veto. Limpe a seleção antes de testar uma nova mira. Em troca de rodada, aguarde a HUD mostrar a ação disponível. A conversão métrica foi testada em Node. As anotações de planejamento abaixo são históricas.

**16/12/2026 · Próxima rodada.** Seguir a [prioridade atual do backlog](Backlog-Pokemon-DAS-Bridge-v2.md). Concluir o combate básico pela HUD do DAS e, em paralelo, avaliar em lote o áudio e os visuais do PokéRogue. Na parte visual do gerador, incluir [pixel art e spritesheets](Gerador-Pokemon-Fase-1.5.md#pixel-art-e-spritesheets) com oito direções para Pokémon. Verificar se Dylan’s Animated Tokens está ativo no G14 e validar o movimento junto com o DAS. Manter G3 e G4 na fila. Os 795 nomes coincidentes ainda precisam de validação. Trabalhar apenas no G14 local com cópias para os testes em cena. Esta revisão altera somente o planejamento.

**Implementação após a8170af.** G1 e G2 estão na main de desenvolvimento e instalados no G14. A versão pública permanece 0.1.1. Consulte [resultados e limites](Resultados-G1-G2.md) antes de continuar. Para abrir o gerador, use Atores → Criar Pokémon como mestre. A prévia lê o índice de biografias sob demanda e carrega as dependências da forma escolhida. Os componentes de execução são scripts/*.mjs e scripts/generator.css.

Use `node --test`, `python tools/catalog.py` e `python tools/package.py`. O roteiro de leitura tools/validate-g14.mjs requer o módulo atualizado. Para G3/G4, reaproveitar progression.mjs, recommend.mjs e o histórico de flags descrito no relatório. Não chamar a criação sobre um ator existente. Próxima prioridade de combate é testar com jogador em sessão autorizada. Preservar o histórico abaixo.

**Atualização de planejamento · 15/12/2026.** Combate P0 parcial. A [Fase 1.5](Gerador-Pokemon-Fase-1.5.md) está especificada, ainda sem implementação. Consulte o [plano de execução e testes](Validacao-Gerador-Fase-1.5.md) e comece por P0, G1 e G2. Reutilize o mesmo cálculo nos passos G3 e G4. Nenhuma mudança de versão ou do laboratório nesta revisão.

Somente localhost:30014, g14-pokemon-5e. Foundry 14.371, D&D 6.1.2, pokemon5e 0.13.0, Core 0.304.0, HUD 0.45.0, Animations 0.19.0, Rulepack 0.8.18. Versão de laboratório 0.1.0, distribuição pública 0.1.1 com a mesma mecânica. Instalado em Foundry-G14/Data/modules/pokemon-das-bridge. ZIP para extração nessa pasta, com module.json na raiz.

Selecione o token, clique na pata da HUD e escolha Ativar e sincronizar. Com mais de quatro golpes comuns, ajuste na ficha. Struggle, quando aprendido, é extra e pode ser usado a qualquer momento conforme o pack. Para reverter use Desligar e restaurar antes de desativar o módulo. Nenhum ator original recebeu adesão.

Execute `node --test tests/bridge.test.mjs`. Para regenerar, exporte localmente um array JSON de documentos do pack pokemon5e.pokemon_moves e rode `python tools/build.py arquivo.json` com o catálogo v2 em docs/catalogos. A aba física sheet29.xml depende desta edição. Não redistribuir o pack. O gerador usa nomes originais só na junção offline e exige ID de atividade. Não há busca por nome em runtime.

O código atual fica em scripts/. rules.mjs decide identidade e elegibilidade. equipment.mjs observa alterações do cliente autor. use.mjs registra preUseActivity antes do init do Core e revalida em preActivityConsumption. D&D cria um clone em dnd5e.mjs:18916. Alterar somente esse clone evita colisão de identificadores no registro global. DAS pointer.mjs:497 inicia mira e suspende o primeiro uso. Não chamar use outra vez após bar.use. Verificar ordem após atualização.

Próximos passos em Backlog-Pokemon-DAS-Bridge-v2.md. Expandir o gerador com novas políticas por família e ID, mantendo fases de resultado separadas. Passivas, tipos, multiacerto, condições e mídia seguem fora da versão. Nenhum registro de mídia ou condição adicionado.
