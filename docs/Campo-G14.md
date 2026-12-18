# G14 em desenvolvimento • 18/12/2026

## Alcance da rodada

A aba Golpes do catálogo e os identificadores do pack 0.13.0 orientam as simulações. As contagens abaixo se sobrepõem. A release 0.3.2 permanece intacta.

| Cobertura | Caminho | Limite |
|---|---|---|
| 94 golpes com gatilhos de condições | Observador do mestre no G14, modo simulação | Só os 80 anteriores participam da aplicação opcional, desativada por padrão |
| 44 ataques especiais | special em scripts/battle-preview.mjs | 24 multiacertos, 11 recuos e 9 drenagens. Recebe resultados e dano efetivo, sem rolar ou gastar recursos |
| 27 passivas e 7 estados | project em scripts/field-preview.mjs | Projeções isoladas em Node, sem integração à ficha |
| 4 climas e 4 terrenos | project | A simulação recebe uma instância de clima e uma de terreno já selecionadas |

As 14 prévias adicionais não interceptam efeitos nativos. Blaze Kick, Confusion, Freeze-Dry e Ice Punch dependem do d20 natural e do acerto. Flatter e Swagger exigem falha, Fire Blast exige margem de pelo menos cinco. Axe Kick, Infernal Parade, Mountain Gale, Nuzzle, Pyro Ball, Shell Side Arm e Sludge exigem acerto e falha do mesmo alvo, com a atividade de salvaguarda encadeada no mesmo item. O Core pode omitir o encadeamento conforme o conteúdo do item. Sem evidência, a prévia fica sem disparo.

## Convenções para reproduzir os ensaios

- Cada passiva usa identificador e origem do pack. Air Lock e Cloud Nine exigem participante ativo. O clima continua contando enquanto as passivas climáticas estão suspensas.
- O chamador fornece eventos do próprio turno, tipos, área, contato com o chão, dados finais, proficiência e tempo decorrido a partir da ativação. Psychic Terrain exige o fim do turno do lançador. Sunny Day e Rain Dance cobrem o campo inteiro.
- Hail e Sandstorm exigem turno próprio explícito. O teste devolve em seen o ID recebido em ticks para limitar a uma ocorrência por instância, ator e turno. Essa interpretação da reentrada precisa de confirmação. Valores negativos indicam dano, positivos indicam cura.
- A projeção indica modificadores independentes. Dobrar MOVE é opcional. STAB representa apenas o fator sobre um bônus já elegível. A composição de vantagens, a ordem dos modificadores, o término automático dos estados e o acúmulo de áreas continuam pendentes. Guts preserva o dano de queimadura no início conforme a definição do estado. Revisar a divergência com o texto da passiva antes de aplicar.
- A simulação de paralisia recebe o d4 do turno antes do d20 de confusão. O modelo não tira ações do jogador. A projeção de congelamento usa a proficiência da origem. Nenhuma prévia altera PP, PV, mira, relógio ou efeitos.

## Verificação

Conferidos Core 0.306.0, Combat UI 0.45.0, Animations 0.19.0, Homebrew 0.7.0, Rule Pack 0.8.18, dnd5e 6.1.2, Foundry 14.371 e Pokémon 5e 0.13.0. O Core fornece a atividade da salvaguarda em plan.save.activity e o indicador chained. Não foi necessário substituir o fluxo do DAS.

Node 24 com 74 testes aprovados. Catálogo com 800 golpes e 916 atividades. Empacotamento local e comparação de mídia executados. Nenhuma sessão aberta ou nova validação em jogo.

Para repetir localmente, execute os comandos de CONTRIBUTING.md. Para a futura conferência no laboratório com cópias, mantenha a aplicação desligada e observe a notificação do mestre. Compare Blaze Kick com natural 17 e 18 em acertos, Fire Blast com margens 4 e 5 e Nuzzle com e sem salvaguarda encadeada. Espere uma única indicação positiva por alvo elegível. Verifique que o Bridge não criou um efeito. Os testes de campo e ataques especiais continuam exclusivos do Node.
