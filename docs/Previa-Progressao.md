# Prévia offline de progressão e proteções • 17/12/2026

Base 0.3.2, commit 2b105de. Sem instalação, chamadas ao Foundry ou escrita em atores. O [botão do Pokémon 5e](https://github.com/MissingGlitch/pokemon5e-foundry-module/blob/main/esmodules/html_inputs/inputEvolvePokemon.js) declara a evolução ainda não implementada. O Bridge já fornece progress, hitPoints e eligible. A prévia combina essas funções e deixa o fornecedor responsável pela ficha. A [matriz de reaproveitamento](Reuso-Pokemon-Assets-G14.md) continua valendo antes da integração em cena.

Conferência de versões sem alteração na base de referência do G14. Foundry 14.371, dnd5e 6.1.2, Pokémon 0.13.0, Core 0.306.0, HUD 0.45.0, Animations 0.19.0, Homebrew 0.7.0 e Rule Pack 0.8.18. O seletor local do DAS resolveu novamente 800 identificadores e 856 atividades. As 916 atividades do índice passaram na conferência de catálogo. Reprodução em cena continua pendente.

## G3 e G4

[forecast](../scripts/career.mjs) recebe uma fotografia normalizada e isolada, o nível final, decisões por nível e um Map de formas revisadas. Devolve uma cópia projetada, etapas e custos propostos. Não recebe um Actor diretamente. Usar IDs estáveis, atributos permanentes, complemento fixo de PV, ganhos de classe sem CON, talentos adquiridos e PP gastos. Os [exemplos executáveis](../tests/career.test.mjs) usam IDs sintéticos. Ausência de escolha de marco sugere pontos. A prévia não aprova esses gastos em nome do jogador.

- Níveis em ordem, média fixa, CON retroativa, desmaio, dano e PV temporários preservados. Não reapresenta marcos antigos. Talentos anteriores entram na verificação de duplicatas sem reaplicar bônus. Uma troca por nível, vagas extras até seis, Struggle separado.
- Somente evoluções comuns com ligação revisada, nível e condição confirmados. O dado anterior é convertido antes da troca. O orçamento evolutivo tem limite de quatro por atributo e teto 20. O bônus de PV entra uma vez antes dos ganhos comuns. Itens são descontados só na projeção. As escolhas de novos golpes usam a lista atual. Adiar não gasta item.
- 1.368 comparações sintéticas entre previsão direta e incremental, seis dados, três famílias, quatro valores de CON e 19 níveis. Bulbasaur com 37 PV máximos chegou a 55 como Ivysaur no 6. Eevee separou 14 pontos de evolução e 3 do marco 8. O teste de duas evoluções preservou os três dados históricos.

Antes de ligar à ficha, faltam extração segura do histórico real, revisão das famílias e condições, reconciliação de evolução após nível concedido, integração com defesas, traços e aparência, interface, permissões, bloqueio de prévia vencida, transação e recuperação. A simulação não confirma que a ficha ou o inventário reais se comportam assim.

## Etapas 06 e 11

A [prévia de proteções](../scripts/passive-preview.mjs) reaproveita reason e exige a origem da passiva. Sweet Veil protege o próprio portador e aliados até 15 pés contra sono. Flower Veil cobre aliados de grama a até 15 pés. Pastel Veil considera o portador em combate. Shields Down requer forma Meteoro confirmada e uma condição não volátil. Distância, participação e lado precisam vir de fontes verificadas. A regra não deduz essas informações de nomes.

A [matriz de regressão](../tests/passive-preview.test.mjs) cruza 309 identificadores com sete condições, totalizando 2.163 pares. Testa a lista anterior de 15 imunidades e a exceção Corrosion, os quatro novos casos e controles negativos. Os demais pares não representam validação do texto integral das passivas. Não há novo hook nem alteração da aplicação de condições. Próximo teste em cópias autorizadas deve conferir distância na borda, aliados, forma, imunidade e ausência de dupla aplicação.

## Repetição

Execute os três comandos de CONTRIBUTING.md. Para conferir também o seletor, use `node tools/check-das-media.mjs CAMINHO_DARSH_ANIMATIONS/module/scripts` com a versão 0.19.0. Nesta rodada passaram 50 testes Node e a montagem do pacote de verificação com 22 arquivos. Sem versão nova nesta branch.

## 18/12/2026 • Prévia de nível na ficha

Na branch de desenvolvimento, o menu da ficha do Pokémon no G14 oferece **Simular subida de nível**. A ação usa o mesmo [controle de cabeçalho do D&D usado pelo DAS Homebrew](https://github.com/Darshyne/darsh-homebrew/blob/a6a4ce2/module/scripts/header-controls.mjs#L40). O formato segue a [API do Foundry 14.371](https://foundryvtt.com/api/v14/functions/hookEvents.getHeaderControlsApplicationV2.html). As sete versões de módulos e sistema consultadas seguem iguais às da conferência de 17/12. A prévia não chama os botões do fornecedor, não inicia usos de atividade e não altera dados de ficha.

**Escopo** • Ficha de NPC criada pelo Bridge, com posse, origem confirmada, histórico do esquema 1, sem evolução anterior e abaixo de 20. A prévia lê a classe, fotografia atual dos atributos e PV, golpes mantidos e PP gastos. Consulta a biografia da forma original e só os golpes por nível. Uma referência ausente é omitida. Divergência de nível, marcos, origem, ganho histórico ou PV máximos suspende o cálculo. A prévia considera os atributos preparados ao abrir a janela. Reabra após qualquer alteração e confira sem bônus temporários de atributo.

**Ensaio curto em cópia quando autorizado**

1. Na ficha de nível 3, abra o menu e selecione **Simular subida de nível**. Escolha 8. Confira os marcos 4 e 8 e o lembrete de dano no 5.
2. Retire os pontos sugeridos no 4 e coloque dois em CON. Observe o saldo e os PV. Para o exemplo com 27 PV máximos e CON 12, o nível 4 deve atingir 36 com CON 14.
3. Com quatro vagas ocupadas, escolha um golpe novo. Confira o aviso, escolha o golpe a substituir e veja os PP já gastos. Use **Restaurar sugestões** e feche. A ficha deve continuar no nível 3.

**Limites** • Uma escolha de golpe por nível nesta tela, sem compra de talentos, evolução ou confirmação de escrita. A prévia não atualiza o dano de ficha. Ainda faltam reconciliação de efeitos e bônus, validação da ficha sintética, abertura em mesa como mestre e jogador e teste dos módulos opcionais. Nenhum botão de gravação foi conectado.

**Verificação** • 55 testes Node, incluindo leitura parcial, perda de acesso e interação simulada. Chromium isolado com dados fictícios, larguras de 360 e 610 px, verificou redistribuição de pontos, barra cheia, troca e restauração sem rolagem horizontal. O teste não carregou o Foundry nem seu tema.

## 18/12/2026 • Talentos na prévia G3

A prévia agora consulta o índice de pokemon5e.pokemon_features, usa a mesma pasta do gerador e filtra pelos 18 IDs revisados em talents24. Os nomes vêm do pack instalado. Os níveis 4, 8, 12, 16 e 20 oferecem apenas opções compatíveis com o histórico dos marcos do Bridge, os atributos e a forma. Se o índice estiver indisponível, os atributos continuam acessíveis. O cálculo reaproveita progress e forecast. As versões de referência do G14 permaneceram iguais.

Escolher um talento custa dois pontos e recalcula a sugestão de pontos desse marco. O bônus próprio de atributo é separado. Gifted exige nível 10 e só aparece no próximo marco elegível. Hidden Ability depende de uma referência oculta resolvida na biografia original. Extra Move aumenta a capacidade antes do aprendizado do nível e admite duas aquisições. O contador não inclui Struggle. Remover uma vaga ocupada sinaliza a necessidade de revisão e não apaga golpes.

**Ensaio em cópias quando autorizado**

1. Simule do nível 3 ao 12 com quatro golpes. Escolha Extra Move no 4 e aprenda um golpe sem esquecer outro. No 8 escolha novamente e confira seis vagas. No 12 confira que a terceira compra não aparece.
2. No 12 selecione Gifted e alterne o bônus. Confira CON, PV máximos e dano preservado. Restaure as sugestões e confira a habilidade oculta em uma forma compatível.
3. Feche e confirme que não houve alterações no ator. Talentos incluídos manualmente fora do histórico, traduções sem marcador Hidden na origem, mudanças de CA, itens e efeitos de combate ainda exigem revisão. O cálculo não grava a escolha nem equipa itens.

**Verificação** • 59 testes Node. Interação simulada em Chromium com dados fictícios a 360 e 610 px, incluindo barra cheia após retirada de Extra Move, troca de habilidade oculta, Gifted e restauração. Catálogo, ZIP e seletor DAS conferidos. Sem execução no Foundry ou nova publicação.
