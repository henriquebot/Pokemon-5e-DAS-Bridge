# Evolução e regras em simulação • 18/12/2026

Branch de desenvolvimento sobre o Bridge 0.3.2. Nenhuma alteração do manifesto ou dos mundos. A versão pública ainda não contém essa interface. As verificações da rodada mantiveram Foundry 14.371, D&D 6.1.2, Core 0.306.0, UI 0.45.0, Animations 0.19.0, Homebrew 0.7.0, Rule Pack 0.8.18 e Pokémon 5e 0.13.0.

## O que aparece na ficha

Na prévia **Simular subida de nível** do G14, **Defesas de origem** mostra as relações entre tipos. A seção **Evolução** aparece para ligações reconhecidas. A opção inicial mantém a forma. A simulação separa orçamento evolutivo, bônus de PV e melhorias do nível. Os pontos evolutivos sugeridos são distribuídos em rodízio e podem ser editados. Nenhuma melhoria, pedra, permissão ou troca é gravada.

1. Com uma cópia elegível na futura validação, simule Bulbasaur do nível 5 ao 6. Selecione Ivysaur. Confira o novo d8, o bônus de 12 PV e seis pontos. Mantendo CON +1 e 37 PV máximos de partida, o total é 55. A sugestão pode alterar CON.
2. Em Eevee, simule 7 → 8. Os cinco ramos de pedra exigem a origem exata do item e quantidade disponível na própria ficha. Itens do treinador ficam fora da leitura. Para Espeon, Umbreon e Sylveon, o usuário confirma as condições apenas para simulação. Confira 14 pontos evolutivos e três de marco. Compare as defesas e as habilidades. Teste Extra Move e volte a manter a forma.
3. Os golpes herdados permanecem com PP gastos. Novas opções vêm da nova forma. Feche sem alteração e confira a ficha original. Retrato, movimento, CA, proficiências, efeitos, gravação e reconciliação posterior à subida ainda estão pendentes. O menu exige histórico do Bridge e não contempla formas já evoluídas em sessões anteriores.

## Evidência e limites

A origem é o [pacote 0.13.0 consultado](https://github.com/MissingGlitch/pokemon5e-foundry-module/tree/2211dc578a91ff0d97a158853c191187329991b7). O botão do fornecedor ainda se declara não implementado. O leitor usa a biografia original inteira, exige UUID terminal de ator, efeito padrão de PV e pontos e uma condição reconhecida. Formatos não reconhecidos, transformações especiais e texto traduzido podem ficar fora. A presença de uma regra na prévia não comprova validade em jogo.

Entre 1.140 fichas, 415 formas de origem ofereceram 433 caminhos, incluindo 12 origens ramificadas e os oito caminhos de Eevee. Os 433 passaram em uma projeção sintética cada, com classe e destinos do pack, atributos de teste, itens simulados e pré-requisitos declarados satisfeitos. O número não inclui todos os requisitos especiais do pack. Quatro caminhos reconhecidos pelo texto falharam na verificação de estágio ou família.

| Caminho excluído | Motivo na biografia |
|---|---|
| Pawniard → Bisharp | O total passa de três estágios para dois |
| Chingling → Chimecho | Ambos indicam primeiro estágio |
| Budew → Roselia | Ambos indicam primeiro estágio |
| Roselia → Roserade | Salto direto do primeiro ao terceiro estágio |

Para repetir, execute `node tools/check-evolution.mjs atores.json habilidades.json golpes.json` com três arrays locais do pack original, atores com itens incorporados e IDs preservados. Não adicione os arquivos ao Git. Chromium isolado em 360 e 610 px verificou seleção de Vaporeon, confirmação de Umbreon, saldo inválido, volta à forma inicial e interação de talentos. O ensaio usou uma ficha fictícia e os metadados das formas. Ainda não houve abertura no Foundry.

## Regras disponíveis apenas para simulação

- **Tipos e passivas** • Aba Tipagens do catálogo v2, 324 combinações simples e 2.754 duplas. A imunidade prevalece. Resistência e vulnerabilidade opostas se anulam na projeção. Não há multiplicação de dano no sistema. A ficha resume somente a tipagem. Os testes cobrem efeitos parciais de Levitate, Flash Fire, Volt Absorb, Water Absorb, Sap Sipper, Filter, Battle Armor, Shell Armor, Skill Link e Rock Head. Não aplicam cura, vantagem ou outros benefícios secundários dessas passivas. As proteções de condição anteriores permanecem isoladas.
- **Golpes** • Double Hit e Double Kick aceitam duas rolagens. Triple Kick interrompe no erro. Bullet Seed, Double Slap e Fury Swipes usam uma sequência de d4 limitada a cinco acertos. Com Skill Link, o segundo acerto é garantido após o primeiro sucesso. Take Down e Double-Edge calculam um quarto do dano informado. Absorb, Mega Drain e Giga Drain usam metade com arredondamento para baixo. A origem, o golpe e a atividade devem coincidir. A rotina recebe resultados, não rola dados, aciona efeitos, cobra PP nem aplica novamente STAB, crítico ou mitigação.
- **Equipe** • planTeam recebe um retrato da equipe e um evento confirmado. Projeta reserva quando não há vaga, evita repetir o mesmo evento e rejeita versão vencida, vínculo anterior, troca por derrotado ou reserva. Mantém a iniciativa e os recursos fornecidos. A autorização, o resultado de captura e o limite da equipe são entradas simuladas. Faltam vínculo real, validação de permissões no servidor, custo da troca, Rapid Switching, animação e integração com a cena. Sem novos hooks.

**Verificação** • 67 testes Node aprovados. Catálogo com 800 golpes e 916 atividades, seletor DAS com 800 identificadores e 856 atividades, pacote local com 27 arquivos. O ZIP serve apenas para verificar a montagem.
