# Mídia dos golpes no G14 • 17/12/2026

Primeiro lote das etapas 08 e 09 na branch de desenvolvimento sobre 0.2.1. Ainda sem validação no Foundry. O ZIP de verificação não substitui a versão pública.

## Como conferir em menos de dois minutos

1. No laboratório com a branch instalada e licenças adequadas, selecione dois tokens visíveis separados por quatro quadrados. Abra Configurações → Pokémon DAS Bridge → Prévia local dos 12 golpes. A prévia do mestre dispensa mira, uso de ficha e F12. O segundo cliente deve permanecer em silêncio.
2. Compare Water Gun (preparo azul e respingo), Thunderbolt (raio), Flamethrower (cone), Sleep Powder (nuvem rosa) e Synthesis (verde no primeiro token). Confira se a direção e a escala funcionam na grade. Depois compare Tackle, Take Down e Skull Bash. Ausência de referência pode deixar só um canal ou gerar aviso.
3. Em futura rodada autorizada com cópias, marque **Golpes • completar mídia ausente**. Compare com a opção desligada. Confira Ember no acerto e no erro, cancelamento da mira, dois alvos no cone, resistência aos pós e Synthesis recuperando PV. Em dois clientes deve haver uma só reprodução por destinatário, sem novo gasto de PP. Desmarque para desligar. A simulação de condições é independente.

## O que a cobertura mede

[Planilha por atividade](catalogos/Midia-G14.csv) gerada por `python tools/media.py` com Mídia v2, Golpes v2 e o índice do Bridge. As duas colunas por nome indicam candidatos do PokéRogue, sem efeito na execução. Vídeo e som seguem a ordem das fases. Dentro de uma fase o primeiro ID local disponível vence. Sem opções, omite o canal.

- 800 golpes, 916 pares únicos. 338 golpes com uma atividade executável cada, distribuídos em 17 receitas. Incluem os 12 prioritários, 218 contatos genéricos e 19 curas ao todo. 578 atividades bloqueadas, incluindo Power, a salvaguarda auxiliar de Skull Bash e casos sem geometria segura. Áreas além do primeiro cone, campos persistentes, multiacerto detalhado, transições e duplicatas continuam em revisão.
- 28 chaves no Registro local v2, sete vídeos e um áudio com prévia histórica. As chaves adicionais são condicionais, incluindo alternativas de cor. A verificação da base Sequencer não comprova que o arquivo existe em disco ou que todos os jogadores possuem o pack. Zero prévias novas ou golpes validados em jogo.
- Sem chamada de combate, mudança de item, consumo, mira, movimento de token ou escrita no Auto-Rec. O único observador da resolução é o mestre ativo. O Bridge exige identidade por origem, identificador e atividade conforme identify, mesma fonte e cena, token visível e resultado final. Exige acerto explícito, falha na salvaguarda ou PV recuperados. Animações de preparação são introduções após o veredito. O cone aponta ao primeiro alvo com falha, sem reconstruir a região. Vine Whip aproxima o cipó com um corte tingido. Não representa arrasto.
- A opção inicia desligada. Uma sequência por resolução, cache das últimas 2.048, volume 35%, sem repetição automática. A descrição do DAS e aaResolve são consultadas sem trocar configurações. A propriedade de outro provedor reserva ambos os canais, inclusive para receitas genéricas. Assim, com DAS e JB2A completos, o visual próprio pode aparecer só na prévia. Sem DAS Animations, BLFX ou AA ativos impedem a reprodução automática por falta de confirmação. Falhas são isoladas e não há nova tentativa após início. Não há garantia sobre duplicações já existentes entre terceiros.
- A prévia intencional usa somente Sequencer local. A execução aceita apenas referências registradas sob modules/, sem arquivos externos. Os packs pagos exigem instalação e autorização adequadas ao uso da mesa. Nada foi redistribuído.

## Conferência de versões e referências

Em 17/12/2026, base [Foundry 14.371](https://foundryvtt.com/releases/14.371), [D&D 6.1.2](https://github.com/foundryvtt/dnd5e), [Pokémon 0.13.0](https://github.com/MissingGlitch/pokemon5e-foundry-module). [Core 0.306.0](https://github.com/Darshyne/dnd5e-combat/tree/9ace3f5) avançou desde 0.304.0 da auditoria. Conferidos done, alvo, cura por damage.applied e undo. [UI 0.45.0](https://github.com/Darshyne/darsh-dnd-ui/tree/4b0965b), [Homebrew 0.7.0](https://github.com/Darshyne/darsh-homebrew/tree/a6a4ce2) e [Rule Pack 0.8.18](https://github.com/Aiacos/das-rulepack) mantêm as versões auditadas. Nenhuma integração de HUD ou regra foi substituída.

[Animations 0.19.0](https://github.com/Darshyne/darsh-animations/tree/dadba98/module/scripts) já delega animações ao BLFX 3.6.3 e fornece describe, aaResolve e sources. Evitamos registrar exceções globais por nome ou identificador. Conferidos o código de [Sequencer 4.3.2](https://github.com/fantasycalendar/FoundryVTT-Sequencer/tree/4.3.2), tabelas JB2A e PSFX do DAS e [auditoria local](Auditoria-Tecnica-Pokemon-DAS-v2.md) para BLFX premium 01 1.0.35 e 02 1.0.4, JB2A, PSFX e AA. Não houve nova inspeção dos packs privados. Token Magic permanece a cargo do DAS.

[PokéRogue](https://github.com/pagefaultgames/pokerogue-assets/tree/849ba48668371eef36029e9a84ab66b8abdc6ab0) é referência de composição lateral. A licença geral dos assets inclui restrição não comercial e exceções por arquivo. Sem autorização adicional, nenhuma mídia dessa origem integra o Bridge. Para refazer o índice, passe como argumento a tools/media.py a árvore recursiva JSON do GitHub. Foram 795 nomes exatos de battle-anims e 641 candidatos por nome de áudio normalizado, removendo prefixo PRSFX, pontuação e números finais de variante. Isso não identifica vozes, nem garante vínculo com o golpe.

Nos 12 JSON prioritários, Ember dispara no quadro 5. Flamethrower tem dois arranjos de 18/19 quadros com três sons nos quadros 0/2/4 e pitch 100/105/95. Thunderbolt combina volumes 70/100 nos quadros 1/14. Water Gun tem duas variantes de 16 quadros. Vine Whip usa volume 80 no quadro 2. Tackle tem seis quadros. Os dois pós têm 29, Synthesis 49, Confuse Ray usa pitch 65 no quadro 3, Skull Bash soa no 5 e Take Down tem dois sons em 0/4 nas duas variantes. O Bridge não converte esses tempos diretamente para o mapa.

## Verificação local

32 testes Node aprovados, incluindo todos os pares, concorrência, desfazer durante consulta, origem inválida e falha de provedor. Catálogo e ZIP verificados com os comandos de CONTRIBUTING. Faltam ensaio de instalação, curadoria artística, avaliação de coexistência real e publicação dos dois assets.
