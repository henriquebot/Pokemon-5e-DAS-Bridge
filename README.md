# Pokémon DAS Bridge

> **0.3.2** — G14 • Os 800 golpes têm efeitos associados por identificador, em 110 receitas compartilhadas. O Bridge registra os golpes reconhecidos diretamente no DAS Animations 0.19.0. Mídia automática ligada por padrão, com opção de desligar. Áreas seguem o DAS. Requer mídia instalada. 39 testes aprovados e 856 atividades conferidas no seletor do DAS. Reprodução em cena pendente. [Teste e cobertura](docs/Midia-G14.md).

> **Versão 0.2.0** — o mestre pode abrir **Atores → Criar Pokémon** para buscar uma forma, ajustar o nível e conferir a ficha antes de criar. Veja os [testes e limites](docs/Resultados-G1-G2.md).

![Foundry VTT 14](https://img.shields.io/badge/Foundry_VTT-14.371-663399) ![D&D 5e](https://img.shields.io/badge/dnd5e-6.1.2-922B21) [![Release](https://img.shields.io/github/v/release/henriquebot/Pokemon-5e-DAS-Bridge)](https://github.com/henriquebot/Pokemon-5e-DAS-Bridge/releases/latest)

Selecione um golpe na HUD do DAS e clique no alvo no mapa. O Bridge ajusta a mira e o alcance de golpes compatíveis do Pokémon 5e. O DAS e o sistema D&D 5e resolvem as rolagens, os custos e os pontos de vida.

**Versão experimental · interface em português.** Há 21 atividades com destino especial bloqueadas antes do consumo. Consulte a [cobertura](#cobertura) antes de ativar o módulo na sua campanha.

## Instalação

1. Instale as dependências da tabela abaixo.
2. Na tela de configuração do Foundry, abra **Módulos adicionais → Instalar módulo**.
3. Cole este endereço em **URL do manifesto** e clique em **Instalar**.

```text
https://github.com/henriquebot/Pokemon-5e-DAS-Bridge/releases/latest/download/module.json
```

4. Abra o mundo e ative **Pokémon DAS Bridge** em **Gerenciar módulos**. Para atualizar, use o botão de atualização do Foundry.

| Componente obrigatório | Versão de referência | ID |
| --- | --- | --- |
| Foundry VTT | 14.371 | — |
| D&D 5e | 6.1.2 | `dnd5e` |
| Pokémon 5e | 0.13.0 | `pokemon5e` |
| DAS Core | 0.305.1 / 0.306.0 | `dnd5e-combat` |
| DAS HUD | 0.45.0 | `darsh-dnd-ui` |

## Primeiro uso

Selecione um token Pokémon. Clique na **pata** da HUD para ver o que será equipado. Escolha **Ativar e sincronizar** para aquele ator. Se ele tiver mais de quatro golpes comuns, escolha os ativos na ficha. Struggle ocupa uma posição extra quando presente.

Com a mira do DAS habilitada, experimente **Worry Seed** sem marcar um alvo antes. Pressione **Esc** para cancelar ou clique na criatura para continuar. Em **Synthesis**, o atalho do item encaminha diretamente para a cura. Atalhos específicos de atividade mantêm a escolha do jogador.

Para desfazer o equipamento automático, use **Desligar e restaurar** em cada ator antes de desativar o módulo. A sincronização é opcional. Os ajustes de mira e os bloqueios valem enquanto o módulo estiver ativo.

## Cobertura

| Família | Comportamento na versão 0.2 |
| --- | --- |
| Identificação | 800 golpes e 916 atividades catalogados. Confere origem, subtipo, identificador e IDs das atividades. |
| Alcance | Correções temporárias em 161 ataques à distância e cinco corpo a corpo com alcance ampliado. Os documentos de origem são preservados. |
| Mira | 33 atividades recebem mira individual. Outras 21 ficam bloqueadas para evitar consumo sem destino validado. |
| Power | 46 de 49 casos têm uma operação principal inequívoca, incluindo 18 curas. Os outros três conservam o seletor. |

<details>
<summary>Quais atividades ficam bloqueadas?</summary>

**Reações** — Baby-Doll Eyes, Crafty Shield, Encore, Grudge, Heal Block, Lucky Chant, Magic Coat, Snatch, Spite e Strength Sap.

**Outros destinos especiais** — Curse, Dream Eater, Me First, Stone Edge, Swift, Tachyon Cutter, Teatime, Teleport, Tidy Up, Transform e Weather Ball.

</details>

A cobertura do catálogo mede regras verificadas em lote. Os testes em mesa incluíram Worry Seed, Sleep Powder, Vine Whip, Leech Seed, Tackle, Growl e Synthesis. Evolução completa, permissões de jogador e mapas em unidades métricas ainda precisam de validação. A release 0.2.0 não adiciona passivas, condições ou animações.

**0.2.1 • Laboratório G14** — [Condições Pokémon](docs/Condicoes-G14.md) integra o próprio Bridge. A opção inicia em simulação e usa os resultados do DAS.

## Suporte e desenvolvimento

O [arquivo técnico do projeto](docs/README.md) reúne as auditorias, especificações, planilhas, decisões de implementação e evidências de testes. Para retomar o trabalho, consulte o [guia de continuidade](docs/HANDOFF.md) e o [backlog atual](docs/Backlog-Pokemon-DAS-Bridge-v2.md).

[Relatar um problema](https://github.com/henriquebot/Pokemon-5e-DAS-Bridge/issues/new/choose) · [Histórico de versões](CHANGELOG.md) · [Testes e empacotamento](CONTRIBUTING.md)

Projeto independente da comunidade. Pokémon, Foundry VTT, D&D e os módulos integrados pertencem aos respectivos titulares. A distribuição inclui o código do Bridge e seu índice de compatibilidade. Os compêndios e recursos audiovisuais são instalados separadamente.
