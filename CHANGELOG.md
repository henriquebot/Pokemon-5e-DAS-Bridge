# Histórico de versões

## 0.3.2 — 2026-12-17

G14 • Os 800 golpes têm efeitos associados por identificador, em 110 receitas compartilhadas. O Bridge registra os golpes reconhecidos diretamente no DAS Animations 0.19.0. Mídia automática ligada por padrão, com opção de desligar. Áreas seguem o DAS. Requer mídia instalada. 39 testes aprovados e 856 atividades conferidas no seletor do DAS. Reprodução em cena pendente.

## 0.3.1 — 2026-12-17

Com Dylan’s Animated Tokens ativo, o Bridge desativa uma vez o espelhamento do Boss Loot Premium e do DAS Lumière, inclusive em mundos existentes. A opção afeta todos os tokens no respectivo escopo. Alterações posteriores são preservadas. O ajuste manual corrigiu a virada do Ivysaur no G14. 36 testes automatizados passaram. A configuração automática ainda precisa de validação em cena.

## 0.3.0 — 2026-12-17

Mídia opcional para 338 dos 800 golpes, conforme os pacotes locais disponíveis. Prévia de 12 golpes para o mestre. Em Configurações → Pokémon DAS Bridge, ative “Golpes • completar mídia ausente” após conferir a prévia. A opção começa desligada. Sem mídia de terceiros no ZIP. 32 testes automatizados passaram. Validação em cena pendente.

## 0.2.1 — 2026-12-17

Atualize pelo Foundry com o manifesto atual. Nenhuma dependência nova.

- Somente no G14, simulação de sete condições para 80 golpes com aviso ao mestre ativo. Para gravar efeitos, é preciso ativar a opção do Bridge no mundo.
- Integração experimental com DAS Core 0.305.1 e 0.306.0. Testes automatizados locais, ainda sem validação no Foundry.
- [Limites e roteiro de testes](docs/Condicoes-G14.md). Dano recorrente e outras consequências continuam manuais.

## 0.2.0 — 2026-12-16

Versão experimental para Foundry VTT 14.371. Teste em uma cópia do mundo.

- Como mestre, abra **Atores → Criar Pokémon**, escolha a forma e o nível e confira a prévia da ficha.
- Na HUD do DAS, escolha um golpe individual compatível e clique no alvo sem pressionar T. Cancelar ou selecionar um alvo bloqueado preserva PP e ação. Um ataque válido consome uma vez mesmo se errar.
- A HUD verifica permissões, reservas e atalhos desatualizados. Nove correções adicionais de modalidade e alcance abrangem cinco ataques corpo a corpo e quatro à distância.
- Dez reações e 11 ações especiais permanecem bloqueadas. Após um veto, a marca de alvo pode continuar visível. Subida de nível e evolução de atores existentes ficam para uma versão futura.

Para atualizar, use **Módulos adicionais → Atualizar**. Para instalar, cole a [URL do manifesto](https://github.com/henriquebot/Pokemon-5e-DAS-Bridge/releases/latest/download/module.json) no instalador de módulos.

## 0.1.1 — 2026-12-15

Primeira distribuição pública experimental para Foundry VTT 14.371. Inclui manifesto de atualização, ZIP instalável, documentação em português e validação do pacote. A mecânica é a mesma da 0.1.0.

- Sincronização opcional de equipamento por ator, com prévia e restauração pela HUD.
- Seleção automática da operação principal em 46 casos com Power.
- Correções temporárias de alcance em 157 atividades e mira individual em 33 casos.
- Bloqueio preventivo de 10 reações e 11 ações especiais. [Lista e limitações](README.md#cobertura).

## 0.1.0 — 2026-12-15

Versão de laboratório. Testes representativos de mira, cancelamento, aproximação, ataque, salvaguarda, dano, cura e consumo de PP.
