# G14 • Pokémon DAS Bridge

**Atualização de planejamento · 15/12/2026.** Combate P0 parcial. A [Fase 1.5](Gerador-Pokemon-Fase-1.5.md) está especificada, ainda sem implementação. Consulte o [plano de execução e testes](Validacao-Gerador-Fase-1.5.md) e comece por P0, G1 e G2. Reutilize o mesmo cálculo nos passos G3 e G4. Nenhuma mudança de versão ou do laboratório nesta revisão.

Somente localhost:30014, g14-pokemon-5e. Foundry 14.371, D&D 6.1.2, pokemon5e 0.13.0, Core 0.304.0, HUD 0.45.0, Animations 0.19.0, Rulepack 0.8.18. Versão de laboratório 0.1.0, distribuição pública 0.1.1 com a mesma mecânica. Instalado em Foundry-G14/Data/modules/pokemon-das-bridge. ZIP para extração nessa pasta, com module.json na raiz.

Selecione o token, clique na pata da HUD e escolha Ativar e sincronizar. Com mais de quatro golpes comuns, ajuste na ficha. Struggle, quando aprendido, é extra e pode ser usado a qualquer momento conforme o pack. Para reverter use Desligar e restaurar antes de desativar o módulo. Nenhum ator original recebeu adesão.

Execute `node --test tests/bridge.test.mjs`. Para regenerar, exporte localmente um array JSON de documentos do pack pokemon5e.pokemon_moves e rode `python tools/build.py arquivo.json` com o catálogo v2 em docs/catalogos. A aba física sheet29.xml depende desta edição. Não redistribuir o pack. O gerador usa nomes originais só na junção offline e exige ID de atividade. Não há busca por nome em runtime.

O código atual fica em scripts/. rules.mjs decide identidade e elegibilidade. equipment.mjs observa alterações do cliente autor. use.mjs registra preUseActivity antes do init do Core e revalida em preActivityConsumption. D&D cria um clone em dnd5e.mjs:18916. Alterar somente esse clone evita colisão de identificadores no registro global. DAS pointer.mjs:497 inicia mira e suspende o primeiro uso. Não chamar use outra vez após bar.use. Verificar ordem após atualização.

Próximos passos em Backlog-Pokemon-DAS-Bridge-v2.md. Expandir o gerador com novas políticas por família e ID, mantendo fases de resultado separadas. Passivas, tipos, multiacerto, condições e mídia seguem fora da versão. Nenhum registro de mídia ou condição adicionado.
