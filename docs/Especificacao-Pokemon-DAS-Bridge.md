# Pokémon DAS Bridge | Especificação de arquitetura

Proposta para um único módulo opcional de Foundry V14. Nenhum componente foi implementado. Baseline de referência em Auditoria-Tecnica-Pokemon-DAS.md. Os nomes internos abaixo são propostas, sem implicar APIs disponíveis.

## 1. Contrato de funcionamento

O jogador escolhe o token próprio, vê até quatro golpes ativos e indica alvo ou área. Um uso produz uma resolução, um débito de PP e uma contabilização de ação, mesmo com múltiplos ataques, reações e retransmissão. Cancelar antes da confirmação não gasta nada. Depois da confirmação, falha, erro técnico e interrupção por regra têm tratamentos distintos. A alternativa segura quando faltam dados é mostrar a atividade nativa e informar qual decisão falta.

Núcleo requerido para automação completa: Foundry, dnd5e, pokemon5e e dnd5e-combat. A HUD integrada depende de darsh-dnd-ui. Animations, BLFX, Sequencer, JB2A, PSFX, Token Magic FX e Tools são capacidades opcionais. Aiacos é referência, Homebrew pode apoiar curadoria. Nunca instalar, ativar ou reconfigurar dependências automaticamente.

## 2. Fronteiras internas

|Componente|Entrada e saída|Regra de segurança|
|---|---|---|
|Inicialização|Manifests, versão e capacidades → plano de registro|Um registro por cliente. Se faltar contrato, desligar apenas a integração afetada|
|Catálogo|ID de origem, subtipo, assinatura → ficha de regras|Não usar nome como identidade nem sobrescrever conteúdo do mundo|
|Adaptador de uso|Atividade preparada → alcance, alvo, custo, escolhas|Um dono por decisão. Não gravar correções em Item|
|Conteúdo DAS|Regras validadas → tabela e fontes|Evitar colisões. Excluir entrada inteira se campo essencial não for aceito|
|Resolução|Evento confirmado → consequências ordenadas|Só a autoridade executa mudanças. Interface apenas solicita|
|Condições e passivas|Estado, evento, fonte → efeitos e vencimentos|Sem recursão ou aplicação repetida|
|Equipe|Treinador, combate e turno → orçamento e ativo|Usar o mesmo orçamento após troca|
|Apresentação|Visão derivada → barra e indicações|Sem equipar armas, criar macros ou mudar layout salvo|
|Mídia|Evento, geometria, alvo e preferências → uma sequência|Falha visual nunca interrompe mecânica|

## 3. Geração externa e descoberta

1. Em desenvolvimento, fixar versão e hash dos packs. Extrair itens, efeitos, páginas e fontes do treinador fora do Foundry. Validar chaves órfãs, duplicadas e alterações de esquema. Produzir um índice pequeno de ID, elemento, assinatura e versão, com regras detalhadas em grupos carregáveis.
2. Para cada golpe armazenar origem, identificador, assinatura da atividade por função, IDs conhecidos, tipos de atividade, modo, distância normal/longa/unidades, template, quantidade, atributo, CD, fórmula por patamar, consumo, estado, texto de evidência e revisão humana. Marcar cada regra como proposta, validada, substituída ou bloqueada. Tratar status como conceitos separados dos identificadores históricos.
3. Resolver primeiro por origem de ator e item, depois por ID canônico. Sem origem, exigir arma pokemon, identificador único e assinatura compatível. Parear atividades por ID e depois por tipo, função, dano e custo. Ambiguidade desliga a regra. Não reordenar a ficha. Para passivas, exigir feat com subtipo adequado. Identificador homônimo do SRD sozinho nunca autoriza alteração.
4. Manter uma camada derivada por uso. Se o usuário mudou fórmula, custo ou ação, preservar a escolha e sinalizar conflito. Comparar o texto de escala antes de substituir dados materializados. Atualizações do catálogo geram diferenças e reabrem apenas entradas afetadas. Não escrever em _source, protótipos ou documentos preparados compartilhados.

## 4. Ciclo e APIs

Durante init, preparar traduções, detecção de versões e listeners para setup. Usar dnd5e-combat.registerContent com a função register fornecida e validação api.content.validate quando suportada. Testar o terceiro argumento de fontes com a versão em uso. O namespace interno não substitui o identifier físico. Para itens sem chave confiável, bloquear registro global por string. Se o DAS não permitir isolamento de uma regra, encaminhar ao uso nativo ou solicitar extensão pública futura sem alterar o Core.

Registrar ranges por ID de atividade quando valor positivo, unidade conhecida, sem modo longo perdido e sem conflito com edição local. A entrada fixa retorna long null. Para longo e arremesso manter a arma original ou exigir contrato mais rico. A correção de 15 ft de Vine Whip sozinha ainda deixa ataques ranged em melee e possíveis modificadores indevidos. Validar a modalidade em camada preparada isolada, com vínculo real para consumo. Se isso não for possível por API pública, limitar a primeira versão ao ajuste documentado.

D&D chama dnd5e.preUseActivity de forma síncrona. Não depender da ordem de dois listeners para “consertar depois”. Preferir descritores corretos antes de activity.use. Confirmar em laboratório se o ponto público de preparação conserva parent, UUID, alvo e itemUses. Não passar um clone sem vínculo como fonte de PP. Se a ficha não permitir a mesma rota, documentar diferença e preservar ficha nativa. Cast vinculado exige verificar dnd5e.preUseLinkedSpell. Hooks de dano preApplyDamage e applyDamage servem em fases diferentes. No primeiro a mitigação já ocorreu. Não aplicar resistências outra vez.

### Política de seleção

|Intenção|Decisão|
|---|---|
|Ataque único|Deixar pointer do Core suspender e retomar. Manter alcance e linha de visão|
|Save contra criatura|Affects explícito e quantidade válida na atividade efetiva. Herdar do item apenas quando compatível|
|Autoaplicação|Sem mira. Checar aliados e efeitos em torno do usuário separadamente|
|Dano ou cura secundária|Usar alvos confirmados do evento pai, com exclusões por acerto e salvaguarda|
|Área|Preservar geometria, orientação, origem, unidades, prompt e escolha de aliados. Um template|
|Múltiplos|Distinguir alvos únicos, repetições permitidas e projéteis. Não usar maySeveral para ataque|
|Utility, check, summon, cast|Determinar objeto, ponto, perfil, vínculo ou usuário. Manter janela se a escolha mudar o resultado|

Um alvo manual válido deve ser respeitado quando aplicável. Não limpar seleção do usuário como efeito colateral da barra. Aproximação, porta, custo de deslocamento, cobertura e visão pertencem ao DAS. Em cena sem conversão confiável ou sem token próprio, não forçar movimentação.

## 5. Resolução e autoridade

Sequência proposta: intenção → validação de propriedade, atividade e turno → escolhas e mira → revalidação no mestre ativo → confirmação nativa e custo → ataque ou salvaguarda → mitigação nativa → consequências → registro de término. O momento exato de cobrança segue a regra nativa, inclusive em erro de ataque. Distinguir o resultado natural do dado escolhido após vantagem do total modificado. Cada alvo e cada acerto recebe subíndice. Persistência separada para eventos com duração.

A chave de idempotência combina sessão de combate, uso de origem, atividade, fase, alvo e subíndice. Uma tentativa repetida consulta o resultado já aplicado. Nunca deduplicar por nome e segundo. Serializar por treinador e por recurso disputado. Descartar solicitações antigas após troca ou mudança de turno. Conferir propriedade dos atores e permissão de cada comando. O cliente não envia dano arbitrário, caminhos de documento ou expressões para execução. Sem mestre autorizado, bloquear operações que exijam arbitragem. Em falha parcial, mostrar etapas concluídas, sem refazer dano ou PP.

|Família|Implementação preferida|Exceção a testar|
|---|---|---|
|Ataque, save, dano, cura, fixo|Atividade nativa com fórmula e CD preparadas|Crítico não dobra componente fixo. Conferir bônus tipado uma vez|
|Buff, debuff, precisão, crítico, velocidade|Active Effect com chaves atuais e vencimento|Limite de pilhas por regra e fonte|
|Área, projéteis, multiacerto|Conteúdo Core quando validado|Cada acerto pode ter gatilho próprio. Custo único|
|Recuo e drenagem|Consequência após resultado efetivo|Distinguir dano causado, PV perdidos, imunidade e excedente|
|Preparação, recarga, prioridade e reação|Estado por uso e janela de turno|Interrupção, derrota, troca e fim de combate|
|Movimento forçado, proteção, contra-ataque|Motor DAS e regra de conteúdo|Parede, oportunidade, alvo redirecionado e reentrada|
|Clima, terreno, barreira e armadilha|Zona com dono e eventos de entrada, saída e turno|Sobreposição, substituição e remoção do criador|
|Forma, cópia, invocação e troca|Rotina própria de ciclo de vida|Referência temporária, sem duplicar recursos ou copiar a própria cópia|
|Natural, probabilidade e passivas|Predicados sobre resultado já produzido|Uma rolagem adicional só se a regra exigir. Origem e profundidade limitadas|

Bloquear segunda não volátil antes de criar efeito. Guardar origem, alvo, regra, turno de início, último evento aplicado, vencimento e imunidade temporária. A ordem Paralyzed → Confused é obrigatória. Separar expiração por turno completo de relógio fora de combate. Tratar remoção antecipada, derrota, troca e descanso conforme a página ou exceção do golpe. Usar o mínimo de estado persistente necessário para reconexão, sob namespace próprio e apenas em futura execução autorizada. Nunca copiar todas as passivas para o treinador.

## 6. HUD e equipe

Projetar quatro slots ativos na HUD existente usando ponto público, se disponível. Não há comprovação de uma API para substituir o filtro de equipamento. Plano alternativo dentro do mesmo módulo: faixa adjacente desacoplada, com o mesmo fluxo activity.use e sem substituir DOM de terceiros. Quatro golpes escolhidos pelo jogador, com ordenação estável e escolha explícita se houver excedente. Struggle como exceção contextual. Ícone, tipo em texto, alcance, PP restantes, custo e motivo de bloqueio visíveis. Passivas e condições em faixa informativa. Reserva, troca, itens, captura e ações do treinador em comandos distintos.

A equipe referencia UUID de treinador, integrantes, ativo por posição, responsáveis e perfil 2018/2024. Não inferir vínculo apenas por token selecionado. Um turno de referência coordena iniciativa e orçamentos do treinador e dos participantes conforme o perfil. No uso de múltiplos Pokémon, política explícita de compartilhamento. Nunca resetar ao criar token, trocar seleção ou substituir ativo. Manter movimento gasto, reações e bloqueios. Rapid Switching 2024 no nível 15 habilita uma escolha exclusiva de ação ou movimento na entrada. Aplicar a regra 2018 somente com origem correspondente.

Troca confirma reserva elegível, custo, espaço legal e propriedade antes de retirar o ativo. Cancelamento mantém o original. Derrota bloqueia comandos e oferece substituição sem renovar orçamento. Captura depende de regra e item, resultado único e destino com permissão. Armazenamento por referência, evolução com prévia das diferenças, aprendizagem com escolha do golpe a substituir e preservação dos demais PP. Integração Tools por contrato de leitura se existir. Não acionar gerador de encontros nem criar cópias para alimentar Pokédex.

## 7. Audiovisual

Priorizar BLFX Premium e seus packs por meio de DAS Animations, depois JB2A Patreon via Sequencer, PSFX para áudio, Token Magic FX para realce e composições próprias por último. Separar evento visual de ataque, deslocamento do projétil, contato, consequência e som. Um emissor por fase. Se BLFX ou Automated Animations já cobre o caso, não duplicar. Falta de chave deixa a fase silenciosa ou usa fallback autorizado. Conferir macros visuais antes de reutilizá-las.

Registrar por darsh-animations.register no init para coleta em setup, com animations, without e sources apenas quando necessário. Evitar api.sync forçada e escrita direta no BLFX. Como o registro pode causar importação no ready, oferecer modo efêmero padrão e adesão explícita do mestre à sincronização futura. Mostrar prévia de adições, colisões e remoções. Preservar nomes traduzidos e aliases por atividade. Sem garantia de reversão das entradas persistentes, manter apenas reprodução transitória. Desativar não deve deixar automação mecânica dependente do Bridge.

Pontuar candidatos por geometria, elemento, cor, categoria, quantidade, duração e intensidade. Reduzir escala e volume para ataques frequentes. Em Thunderbolt concentrar o raio em um alvo. Em Earthquake limitar ao perímetro. Em Razor Leaf distribuir folhas por alvo. Em Recover aderir ao beneficiário real. Variação visual jamais altera área mecânica. Filtros persistentes recebem chave por uso e limpeza em término, troca, cena e desconexão.

## 8. Capacidade, manutenção e aceite

Carregar somente índice compacto no início. Não percorrer packs no ready. Cache fraco por documento e revisão, cache limitado por cena para resolução de mídia e expiração de resultados encerrados. Invalidar por alteração de item, tipo, nível, idioma, cena e versão. Um conjunto de hooks com IDs guardados e descarte explícito. Sem polling por quadro. Transmitir IDs e resultados compactos, nunca mídia ou catálogos. Opção de reduzir efeitos no cliente. Telemetria local optativa sem nomes nem conteúdo de fichas.

Metas propostas para laboratório externo com cinco clientes por 105 minutos: zero leituras integrais de packs pelo Bridge na partida, zero consumo duplicado, zero hooks extras após vinte reaberturas e nenhuma zona ou filtro órfão. Medir tempo p95 de clique até mira, memória retida após limpeza, quadros e mensagens comparados à sessão sem Bridge. Meta inicial de acréscimo p95 inferior a 50 ms em cache quente, sujeita a medição. Registrar CPU e latência em ambiente ARM equivalente, sem teste na infraestrutura compartilhada.

Liberar por etapas somente após cumprir o backlog. Fixar matriz de versões testadas, comparar mudanças públicas de contrato, regenerar índice e reexecutar controles a cada atualização. Um recurso sem capacidade compatível deve ficar indisponível com explicação e sem impedir o restante da mesa.
