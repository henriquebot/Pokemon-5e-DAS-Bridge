# Auditoria complementar | Pokémon DAS Bridge

15/12/2026 · Atualização incremental. Consultar as primeiras 11 abas do catálogo v2 para as novas evidências. As 19 seguintes preservam a linha de base, inclusive as pendências históricas.

## Parecer

Manter a HUD nativa. O melhor primeiro investimento é uma camada de decisão antes do consumo, com identificação da atividade real e do destinatário. O teste de Worry Seed reproduziu perda de PP sem alvo. O teste de Synthesis revelou uma escolha entre a cura e uma atividade auxiliar. Equipamento é suficiente para tornar uma arma elegível na lista automática, mas não governa sozinho sua retirada. Os três comportamentos têm tratamento reutilizável.

## Ambiente efetivamente confirmado

Título [G14] Pokémon 5e, cena Crossroads - Natural, apenas o mestre na lista ativa. Interface nativa de módulos com caixas marcadas. Foundry 14.371, D&D 6.1.2 e 65 módulos ativos. Pokémon 0.13.0, Core 0.304.0, Combat UI 0.45.0, Animations 0.19.0, Homebrew 0.7.0 e Rule Pack 0.8.18. Também ativos Loot & Trade 0.27.1 e Shadows & Ambience 0.17.0. Tools e Pokéball Capture não foram identificados como ativos. Move Manager presente na ficha.

BLFX Animation Editor Premium 3.6.3, Pack-01 1.0.35, Pack-02 1.0.4, JB2A Free e Patreon ambos 0.9.5, PSFX-Patreon 0.9.0, Sequencer 4.3.2, Automated Animations 8.0.8 e Token Magic FX 0.8.4. PSFX gratuito desmarcado. DAS em Completo. STAB 2024 por proficiência. Remoção dos tipos de dano D&D e das condições homônimas Poisoned/Paralyzed marcada. BLFX Auto Recognition, Custom Auto-Rec Updates e animação de status ligados. Editor para jogadores desmarcado. A coexistência de reconhecedores exige verificar duplicação por evento.

## Diagnóstico por causa

Os códigos abaixo são filtros na aba **Causas por atividade**. Há uma linha para cada uma das 916 atividades, incluindo sua chave real e o nome auxiliar recuperado do [pack 0.13.0](https://github.com/MissingGlitch/pokemon5e-foundry-module/tree/2211dc5/packs/pokemon_moves). A população é completa para os predicados informados. Isso não prova sintomas em todas as cópias.

### P0 · Mira e PP

**T1/P1.** Worry Seed pela barra, sem T, passou de 5 para 4 PP. Cartão de 30 ft e CON 15 exibiu “No Targets”. Não houve seletor. Já Sleep Powder abriu mira pela barra e pela ficha, cancelada em ambos os casos sem gasto. Struggle mostrou mira e 5 ft sobre Squirtle. Não se reproduziu a geometria da medida antiga de 6,25 ft.

O [D&D mixin, linhas 233–274](https://github.com/foundryvtt/dnd5e/blob/release-6.1.2/module/documents/activity/mixin.mjs#L233) chama preUseActivity antes de consume. O [pointer do Core](https://github.com/Darshyne/dnd5e-combat/blob/v0.304.0/module/scripts/ui/pointer.mjs#L496) só suspende o caminho comum quando precisa de mira. [targetRule](https://github.com/Darshyne/dnd5e-combat/blob/v0.304.0/module/scripts/core/engine/targeting.mjs#L20) retorna null para save sem affects reconhecido. Sem veto, o consumo segue. O problema é a ausência de destinatário obrigatório antes da cobrança. A tecla T é um contorno possível, sem prova de que seja a única alternativa.

Todos os 54 riscos têm itemUses próprio e nenhum abre clique na simulação bruta. Trocar isoladamente affects por creature mudou os 54 retornos. **Não aplicar isso em massa.** Há 30 saves, 16 utility, 5 damage e 3 heal. Dez reações T5 devem verificar a origem do evento, restando 44 ações. Os 26 saves de ação P2 compartilham o padrão estrutural de Worry Seed. Incluem Growl, Lovely Kiss e Teatime, que pede todos no alcance. O texto determina a política final. As outras cinco linhas sem seletor da v1 são entradas sem tipo de Aromatic Mist, Growth, Helping Hand, Sing e Spite. Há outras atividades nesses itens. Corrigir a entrada executável.

**T3.** O [adaptador rangeUnitsOf](https://github.com/Darshyne/dnd5e-combat/blob/v0.304.0/module/scripts/adapter/content/content.mjs#L544) pode neutralizar self quando há um alvo elegível, sem área, em cura ou ação/bônus sem regra própria. Com as ativações do pack e sem sobreposição, 488 retornos de clique passaram a 498, ou 494 golpes com pelo menos uma atividade elegível. Os dez adicionais foram False Surrender, Ice Spinner, Kowtow Cleave, Memento, Octolock, Outrage, Rapid Spin, Revival Blessing, Shadow Punch e Steel Roller. Não se deve forçar uma segunda mira nessas operações. Em T4, Dragon Darts, Safeguard e Zing Zap merecem revisão de grupo. A triagem textual não é exaustiva. Nenhum attack do pack declara count diferente de vazio ou 1. O Core exclui attack de maySeveral, portanto distribuir projéteis requer regra específica de distribuição reutilizável.

**L1.** Sleep Powder mostrou “Qualquer undefined criaturas”, mas funcionou na mira. [tooltip.mjs:74](https://github.com/Darshyne/darsh-dnd-ui/blob/v0.45.0/module/scripts/apps/tooltip.mjs#L74) imprime labels.target da atividade primária. [target-field.mjs:106](https://github.com/foundryvtt/dnd5e/blob/release-6.1.2/module/data/shared/target-field.mjs#L106) formata count ausente com Any ou Every e chave plural. 259 atividades de 251 golpes compartilham creature sem count e sem área. A origem exata de undefined entre preparação e tradução permanece inconclusiva. Não inventar count para corrigir texto.

### P0 · HUD, aprendizagem e diálogos

**H1.** Bulbasaur nível 20 apresentou Worry Seed, Struggle, Double-Edge, Sleep Powder e Synthesis. Desequipar Sleep Powder não retirou o atalho mesmo fechando a ficha. CA 13, 112 PV e 10 PP permaneceram. O usuário já confirmou inclusão ao equipar. Não foi testado um primeiro equipamento em ator virgem ou persistência após recarregar.

[items.mjs:71 e 157](https://github.com/Darshyne/darsh-dnd-ui/blob/v0.45.0/module/scripts/adapter/items.mjs#L71) distingue validRefs, que inclui itens ainda existentes, de autoEntries, que filtra armas desequipadas. [bar.mjs:139](https://github.com/Darshyne/darsh-dnd-ui/blob/v0.45.0/module/scripts/apps/bar.mjs#L139) limpa, restaura e popula. Ensaio local com as funções reais de [layout.mjs](https://github.com/Darshyne/darsh-dnd-ui/blob/v0.45.0/module/scripts/core/layout.mjs#L241) confirmou retenção após retirar a entrada do conjunto elegível, sem duplicação ao retornar. A exclusão do ID acionou limpeza. A mesma separação alcança as 800 armas e potencialmente as 5.023 cópias. 5.013 cópias vêm desequipadas.

[Move Manager:479–493](https://github.com/MissingGlitch/pokemon5e-foundry-module/blob/2211dc5/esmodules/html_inputs/inputMoveManager.js#L479) compara nomes, remove itens e cria outros do compêndio sem aguardar entre as duas chamadas nesse trecho. Uma substituição pode gerar eventos intercalados. Esperar estabilização, resolver por identidade e preservar layout manual. O indicador equipado não prova aprendizado nem preservação de proficiência, dano e CA em todas as espécies.

**U1/U2.** Na HUD Synthesis abriu Curar e Power (Move Ability). Escolhendo Curar, 6d6 + 7 resultou 28, PP 3→2. PV já estavam no teto. A [barra:883–903](https://github.com/Darshyne/darsh-dnd-ui/blob/v0.45.0/module/scripts/apps/bar.mjs#L883) encaminha a atividade se houver referência direta, senão o item. [Item.use:753–765](https://github.com/foundryvtt/dnd5e/blob/release-6.1.2/module/documents/item.mjs#L753) filtra canUse e oferece escolha com mais de uma opção ou chooseActivity, salvo Shift. O pack tem 91 itens multiatividade, 49 com cast nomeado Power (Move Ability), 18 desses com heal. Candidatos a selecionar a atividade principal por ID. Não apagar o cast, utilizado na determinação do atributo. O número efetivo de opções depende de canUse.

### P1 · Alcance

Extraímos rangeOf, reachCells e gapCells da tag 0.304.0 para ensaio local com adaptadores controlados. [validateEntry:628](https://github.com/Darshyne/dnd5e-combat/blob/v0.304.0/module/scripts/core/content/entry.mjs#L628) aceitou 176 entradas ranges com ID real e rejeitou controle inválido. A precedência retornou os 176 valores alternativos. R1 contém 157 candidatos ranged com override em ft, sem longo ou conflito detectado. R2 contém 15 textos melee com cadastro ranged e quatro modalidades ausentes, Bitter Malice, Confuse Ray, Gastro Acid e Pyro Ball. R3 contém 12 ataques nulos sem alternativa. Não preencher por suposição.

Nos 17 controles em Limites v2, alcance normal, longo 30/60 e 4,5 m com fator de teste 10/3 concordaram quanto a exceder o longo. Grid de 5 ft, distância injetada, arremesso desabilitado. Nada disso testa o navegador de caminhos, diagonais, obstáculos, elevação ou fatores reais. Parede e cones mantêm a classificação de configuração. Não há justificativa para modificar a geometria global.

## Mecânica e audiovisual

446 testes do Core e 53 da UI passaram em execução local sequencial. As 18 suítes estão discriminadas em Ensaios v2. Cobrem entre outros movimento, área, condições, drenagem, contra-ataque, reação, multiataque e resistência. Não demonstram compatibilidade de Pokémon. As 302 ocorrências antigas agrupam 89 confused, 58 poisoned, 55 flinched, 49 paralyzed, 46 asleep e 5 burned. Há quatro efeitos Thunderbolt com PKMNparalyzed coerentes com o texto, ao contrário do canônico envenenado. Lovely Kiss tem também uma ocorrência legada no bestiário. Zing Zap canônico exige flinch em 18+ por alvo. Nunca replicar indiscriminadamente o efeito canônico.

No Sequencer, 28 folhas foram documentadas pelos prefixos blfx, blfx02, jb2a e psfx. Sete vídeos e um som avançaram com readyState 4, um por vez. A aba Registro local traz IDs e durações. O áudio avançou no player, sem validação auditiva de qualidade. Não há comprovação de sincronismo, origem/destino ou disparo de combate. O prefixo não identifica sozinho o pacote físico, sobretudo com dois JB2A ativos. Sem cópia de mídia ou alteração de Auto-Rec.

Treze famílias visuais propostas. Dez golpes têm associação conceitual prioritária a asset registrado, 422 têm uma proposta de composição, 141 apenas alternativa sonora, 15 pendem de identidade específica e 212 não têm correspondência nesta amostra. Assim, 432/800 têm proposta visual inicial, 54%. Não há 432 sequências completas. A meta de 100% requer resolver as lacunas e testar cada família.

## Classificação e limites

|Método previsto|Golpes|Passivas|
|---|---:|---:|
|A · nativo candidato|23|0|
|B · normalização determinística proposta|20|1|
|C · uma regra|104|56|
|D · composição|450|180|
|E · revisão assistida|185|62|
|F · rotina especial candidata|16|9|
|G · decisão contextual|2|1|

A–D somam 597/800 e 237/309. Não representam funcionamento comprovado. Dos 726 em revisão na v1, 431 migraram para D, 93 para C, 182 para E, 16 para F, dois para G e um para cada A/B. As dimensões são independentes. Um golpe D pode receber correção R1 em lote.

Critérios v2 registra as 21 expressões sobre texto inglês. Adicionar área, múltiplas atividades e grupo. Priorizar decisão explícita do mestre em Camouflage, Nature Power e Speed Boost. F isola cópias, trocas complexas e interceptações críticas por lista nominal na planilha. E absorve tipo ausente, destino incerto, modalidade duvidosa, consumo ausente, cinco ou mais padrões e casos sem evidência suficiente. C/D separam um de vários componentes. A/B cobrem rotas simples sem ou com ajuste. Para passivas, considerar Levitate como ajuste de prefixo candidato, revisar estrutura incompleta e padrões genéricos. Vinte e uma expressões são sinais, não 21 implementações prontas. Revisar falsos negativos de linguagem antes de promover A. Não substituir regras por dados da PokéAPI.

## Restauração e lacunas

Reequipado Sleep Powder. Restituídos manualmente os PP de Synthesis e Worry Seed. Comparação dos campos visíveis coincidiu com o estado inicial. CA e PV preservados, HUD liberada, nenhuma posição modificada, painéis fechados, aba Configurações restaurada. Removidos somente os cartões novos identificados. O registro de rolagem de Synthesis permaneceu oculto e não foi excluído. Não houve restauração de metadados de modificação ou verificação de flags internas. Sem combate criado, alteração de módulos ou arquivos na VM.

Conectores de depuração recusaram conexão. A interface do Brave permitiu ensaios, sem acesso direto às variáveis do jogo. Diagnostico-F12.js é opcional, somente leitura e validado sintaticamente. Não foi executado no cliente. Faltam confirmação de dados preparados, persistência entre sessões, dano/STAB e condições em combate, imunidades, recuperação natural, equipe, permissões, transições de turno e disparo audiovisual integrado. Evitou-se executar efeitos duradouros sem controle da restauração interna. Não há liberação para produção.

### Revisão cruzada dos 302 status

A aba Status incorporados abrange 39 nomes de efeito e 265 nomes de Pokémon distintos. Para cada linha, procurar o valor de Validar contra na coluna de efeitos do golpe homônimo da aba Golpes. Há 280 correspondências textuais e 22 exceções. Filtrar por Yawn (13), Thunderbolt (4), Eerie Impulse (3), Petal Dance (1) e Lovely Kiss (1). Em Yawn o sono depende da permanência após o fim do turno seguinte. Em Petal Dance verificar a sequência de repetições e o destinatário da confusão. Em Eerie Impulse separar salvaguarda individual e flinch. A presença do ID em qualquer efeito do item não garante que o vínculo, a duração e o gatilho de cada cópia estejam corretos. Usar essa junção para triagem e nunca como autorização para alterar os 280 documentos.
