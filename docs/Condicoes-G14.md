# Condições Pokémon no Bridge

Funcionalidade experimental do próprio Pokémon DAS Bridge, na etapa 06. Mantém a instalação e a API pública existentes. A release 0.2.0 permanece inalterada. Ainda não houve teste no Foundry desta implementação.

## Instalação experimental

No laboratório, instale o mesmo módulo pelo [manifesto G14](https://raw.githubusercontent.com/henriquebot/Pokemon-5e-DAS-Bridge/g14-test/module.json). A versão de teste é 0.2.1-g14.1. O canal g14-test é separado de Latest. Para voltar ao canal público use o manifesto de instalação do README. Se necessário reinstale apenas o módulo, sem excluir o mundo. A nova versão do Core manteve o evento de resolução e os campos de decisão usados aqui. Comparação de código e testes simulados em 17/12/2026. Falta validar no G14 real.

## Integração

O Bridge reutiliza os sete IDs do Pokémon 5e e observa o evento público [dnd5e-combat.resolution](https://github.com/Darshyne/dnd5e-combat/blob/v0.305.1/docs/reference/HOOKS.md) do DAS Core. O mestre ativo verifica o item com identify, o ID da atividade, a origem e os UUIDs do token e do ator antes da aplicação. O resultado de cada alvo é avaliado separadamente. Não há dependência nova. Evite duplicar as regras no Homebrew.

A tabela em scripts/condition-data.mjs cobre 80 golpes, com 18 falhas simples, 15 falhas por cinco ou mais, 5 acertos e 42 acertos com limiar de d20 natural. Os três golpes com duas condições contam uma vez cada. A regra exige acerto também para os limiares naturais. Sem resultado suficiente, não deduz o valor do dado. Dizzy Punch considera o nível 17 quando disponível.

| Condição | ID | Golpes | Imunidade por tipo |
|---|---|---:|---|
| Sono | pk5easleep | 6 | — |
| Queimadura | pk5eburned | 15 | Fogo |
| Congelamento | pk5efrozen | 5 | Gelo |
| Paralisia | pk5eparalyzed | 12 | Elétrico |
| Envenenamento | pk5epoisoned | 8 | Veneno e Aço |
| Confusão | pk5econfused | 16 | — |
| Hesitação | pk5eflinched | 21 | — |

Uma não volátil por vez. Confusão e hesitação são voláteis. As proteções incluem 15 passivas e a exceção de Corrosion somente para imunidade de tipo ao envenenamento. O [índice das 309 passivas](catalogos/Passivas-309.csv) agrupa as descrições do catálogo v2 por mecanismo principal. As 16 famílias orientam o trabalho futuro. Uma entrada no índice não comprova automação integral. O identificador inmmunity reproduz o pack 0.13.0.

## Roteiro de validação

1. Usar cópias no laboratório g14-pokemon-5e com Foundry 14.371, dnd5e 6.1.2, Pokémon 5e 0.13.0 e Core 0.305.1 ou 0.306.0. A configuração fica no Bridge. Fora do G14 fica oculta. Se faltarem IDs ou as versões das dependências divergirem, consulte o console do mestre.
2. Começar com **Aplicar condições Pokémon nos alvos (G14)** desmarcada. Apenas a rotina de condições simula. Jogar um golpe real continua podendo consumir PP ou alterar o mundo pelo sistema ou outros módulos. Usar cópias. O mestre ativo recebe o aviso “Bridge • Condições em simulação” e a decisão por alvo na tela. A decisão também aparece no console.
3. Conferir Sleep Powder com falha e sucesso, Insomnia e outra não volátil. Para Flamethrower com CD 15 testar totais 10 e 11. Para Thunderbolt testar acerto 18 e 19 naturais, com paralisia apenas em 19 ou 20. Verificar Lovely Kiss, Thunder Fang e um item convencional de mesmo nome. Se o pack criar efeitos divergentes, manter a simulação.
4. Para testar gravação, marcar a opção do Bridge e recarregar os clientes. Verificar o token sintético, a ficha original e o cliente do jogador. O marcador é um Active Effect com flags.pokemon-das-bridge.condition. Acompanhar três turnos completos de sono, a proteção após cura até o fim do próximo turno e o término de voláteis. Conferir alvo sem imunidade e com imunidade.
5. Remover marcadores e proteções das cópias antes de desmarcar a opção. Desativar a gravação não apaga efeitos persistidos.

## Limites e evidências

Testes locais com Node, verificação de 800 golpes e 916 atividades e empacotamento do Bridge. Os testes simulam também um token sintético, repetição de evento, origem alheia, mestre secundário e simulação. Falta homologar a duração no jogo. O filtro de duplicação cobre só marcadores simples de origem reconhecida em resolução pendente. Desfazer, mudança de iniciativa, troca de cena, combate interrompido, reconexão e efeitos de terceiros exigem conferência manual.

O mestre ainda resolve dano contínuo, penalidades, salvaguardas de recuperação, transferência ao treinador, degelo e demais consequências. Zing Zap, Yawn e outros gatilhos complexos continuam fora da tabela. Não houve migração de compêndios ou cópias antigas. A rotina não executa comandos de uso do golpe.
