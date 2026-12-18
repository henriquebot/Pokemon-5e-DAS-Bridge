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
