# Pokémon DAS Bridge | Especificação incremental v2

Aplicar sobre a especificação original. Esta versão substitui as decisões de HUD, destino, custo e mídia. Mantém um único módulo, sem dependência de fork, IA em execução ou consulta externa durante o combate.

## 1. Contrato de integração confirmado em código

A [API de extensões da UI 0.45.0](https://github.com/Darshyne/darsh-dnd-ui/blob/v0.45.0/module/scripts/core/extensions.mjs#L348) oferece api.ext.bar.registerUseHandler, registerDecorator, registerTab, registerButton, registerAction, resolve, current, choose, use e refresh. Verificar capacidades no cliente antes de registrar. O callback aceita id, função e ordem. O [despacho de clique](https://github.com/Darshyne/darsh-dnd-ui/blob/v0.45.0/module/scripts/apps/bar.mjs#L858) aguarda os handlers. Retornar true assume o clique. bar.use retoma sem chamar os handlers outra vez. [useFromBar](https://github.com/Darshyne/darsh-dnd-ui/blob/v0.45.0/module/scripts/adapter/engine.mjs#L263) preserva a rota antimagic do Core quando disponível.

1. Resolver referência no ator exibido. Conferir propriedade e vínculo com token, subtipo pokemon e assinatura do catálogo. Em dúvida devolver o fluxo ao DAS sem aplicar regra homônima.
2. Se for um slot manual de atividade, conservar a escolha. Se for item com uma operação mecânica e Power auxiliar, resolver Item.id.Activity.id da operação, verificar canUse e encaminhar via bar.use. Não simular Shift. Se houver duas operações reais, usar choose. Não reabrir o item por fallback depois de assumir o clique.
3. Antes de confirmar, distinguir próprio, alvo explícito, área, grupo, ponto, evento e etapa filha. Sem destino obrigatório, suspender antes de consumir. Se a API de mira não suportar projeção segura, oferecer escolha pelo próprio drawer da HUD com alvos elegíveis e revalidação. Não presumir que bar.use injeta alvo ou permite alterar o modelo. Essa é a principal prova técnica remanescente.
4. A ficha não passa pelo handler da barra. Usar dnd5e.preUseActivity como veto síncrono anterior a consume somente se a operação estiver sem destino e sem mira pendente. Evitar dois proprietários do mesmo evento. Confirmar a ordem do pointer em laboratório. Nunca autorizar cobrança contando com restituição posterior.
5. A segunda etapa recebe a lista imutável de alvos confirmados e o subconjunto atingido ou que falhou na salvaguarda. PP e ação pertencem ao uso pai. Em reconexão deduplicar por uso, fase, alvo e índice de acerto. O mestre ativo valida direitos e resultado sem aceitar valores de dano arbitrários enviados pelo cliente.

## 2. Aprendizagem, slots e equipamento

O conjunto aprendido vem dos itens reais e do perfil do treinador, nunca da lista completa de golpes possíveis da espécie. Reconhecer arma pokemon pelo identificador e assinatura. Struggle é uma ação extra contextual. Se houver mais de quatro, preservar escolha explícita, sem ordenar pelo nome ou apagar movimentos. Equipar apenas os ativos reconhecidos, após prévia e adesão à futura política. A primeira ativação registra valor anterior e último valor aplicado. Ao desligar, oferecer restauração apenas se o jogador não alterou depois. Manter modo de leitura que só usa os slots existentes.

Reagir a createItem, updateItem, deleteItem e evolução no ator afetado. Agregar eventos próximos numa fila por ator. Após operações assíncronas do Move Manager, reler conjunto até estabilização com limite de tentativas e abandonar se houver conflito. Um só cliente autorizado aplica a diferença mínima de system.equipped. Não tocar em CA, proficiência, armas comuns, mão secundária, masteries, preparação de magia ou fórmulas. Evitar eventos recursivos com marcador próprio e comparação de valores. Sem varrer compêndios no ready.

H1 determina inclusão, não remoção. Para slots antigos ainda válidos, usar decorator para indicar reserva ou bloqueio e handler para impedir uso indevido. Não editar flags privadas da UI. Se o jogador desejar quatro espaços exatos, usar registerTab e ações registradas dentro da mesma HUD, sem duplicar a barra. Mostrar PP restantes, alcance efetivo, elemento textual, condição e motivo de indisponibilidade. Validar persistência com ator sintético e vinculado, usuário jogador e nova sessão.

## 3. Gerador de regras

Usar as chaves da aba Causas por atividade. O resultado compilado por entrada deve guardar versão do pack, identificador, ID real, assinatura sem campos derivados, papéis, intenção, política de custo, lista de componentes, exceções e evidência. Dados originais têm prioridade sobre aproximações por nome. Resolver origem do ator e item antes do identificador. Não registrar globalmente os 35 homônimos sem uma chave de fonte estável. Excluir regra ambígua e notificar apenas uma vez.

|Grupo|Regra de geração|Impedimento|
|---|---|---|
|R1|Gerar ranges por ID de atividade com número positivo e ft|Longo, arremesso, edição local ou atividade substituída|
|R2/R3|Revisar modalidade e texto antes de criar entrada|Não alterar apenas distância quando a modalidade diverge|
|T1/P1|Obrigar definição da intenção antes da cobrança|Área, reação ou efeito filho não recebe creature por padrão|
|P2|Propor alvo único somente se texto e estrutura concordarem|Teatime, Curse e outros casos condicionais|
|T3|Deixar rangeUnitsOf resolver self quando aplicável|Reavaliar se houver regra externa no item|
|T4/T5|Separar distribuição de ataques e herança da reação|Não consumir por alvo|
|L1|Conferir labels.target em pt-BR e inglês|Não preencher contagem para esconder falha de tradução|
|U1/U2|Ocultar Power da escolha de execução quando for auxiliar|Manter a atividade para cálculo do atributo|

Registrar em setup com dnd5e-combat.registerContent. [registerExternal](https://github.com/Darshyne/dnd5e-combat/blob/v0.304.0/module/scripts/runtime/content/content.mjs#L77) recebe source, table e opções sources/aliases. Validar campos antes, como Aiacos. A validação de ranges prova sintaxe, sem garantir precedência, identidade ou modalidade. Homebrew serve para revisão de propostas. Não salvar conteúdo por sua interface em lote. As 21 expressões da planilha classificam candidatos. Não interpretar texto livre em combate. Para cada componente guardar evento, predicado, sujeito, operação, duração, pilhas e encerramento.

**Interação crítica.** O adaptador rangeUnitsOf consulta a presença de entry. Adicionar uma regra de conteúdo a um golpe T3 pode desligar a exceção automática de self. Testar a matriz sem regra, com regra de alcance e com outra regra externa antes de publicar tabelas.

## 4. Condições, passivas e equipe

Aplicar uma camada de aliases PKMN → pk5e após confirmar estado, gatilho, alvo e duração. Quarentena para as 22 divergências e para Thunderbolt, Zing Zap e Lovely Kiss canônicos. Impedir duplicação entre Active Effect, regra de conteúdo e executor próprio. Efeitos sem duração explícita exigem a referência da condição. Controlar imunidade temporária, exclusividade não volátil e transferência de ação. Não substituir Pokémon por estados nativos removidos na configuração.

STAB 2024 pertence ao atualizador Pokémon quando a fórmula já contém proficiência. Validar bônus em dano real, nunca somar de novo pelo Bridge. Levitate requer verificar o tipo preparado pokemon_ground. Absorções devem confirmar dano evitado antes da cura. Intimidate e Regenerator dependem da transição de ativo, não de seleção visual. Sturdy precisa interceptar o resultado antes da alteração de PV. Synchronize exige marca de origem para bloquear ciclo. As demais famílias seguem a v1.

O Move Manager gerencia itens. O vínculo treinador–equipe e o orçamento compartilhado continuam sob responsabilidade proposta do Bridge. Separar seleção visual de troca real. Vincular UUID, ativo por posição, permissões e perfil de classe. Na troca preservar ação, bônus, reação e movimento comprometidos, aplicar exceção Rapid Switching conforme árvore, bloquear derrotados. Captura futura por adaptador opcional de Pokéball Capture, com destino, reserva e confirmação de resultado uma vez. Tools permanece opcional para Pokédex e encontros. Sem contrato verificado, não criar nem duplicar atores por integração. Aprendizagem e evolução disparam reconciliação apenas da equipe alterada.

## 5. Geração audiovisual

Catálogo local de chaves, sem distribuição de assets. Primeiro validar geometria e disponibilidade. Ordenar por compatibilidade com origem, alvo e área, depois elemento e cor, intensidade, duração e possibilidade de variação. Preferir BLFX, integração via Animations, JB2A, PSFX, Token Magic e composições próprias. Não presumir que uma chave de impacto contém projétil. Registrar som e imagem em canais separados.

Treze modelos iniciais na aba Mídia v2. Corpo a corpo e impacto ancoram no contato. Projétil, feixe, cone e área usam a geometria real. Aura e cura seguem o beneficiário. Rajada distribui traços por acerto. Carga e disparo separam preparação de liberação. Campo persistente, transição e forma ou duplicata exigem limpeza explícita. Intensidade por patamar e dados, escala pelo tamanho visual, duração e quantidade limitadas no cliente. Fallback sonoro não conta como vídeo.

Com Custom Auto-Rec Updates ativo, o registro de darsh-animations pode resultar em escrita no ready. Para futura integração persistente exigir adesão, prévia de diferenças e preservação de entradas do mestre. Por padrão usar apenas resolução transitória segura. Detectar conflito com Automated Animations e BLFX Status Condition Animation por fase. Não disparar uma segunda sequência por hook de dano. Nunca carregar a biblioteca completa. Uma ausência de mídia não impede a mecânica.

## 6. Operação e liberação

Manter cache por revisão do item, nível, tipos, idioma e versão. Invalidar por evento e descartar na troca de cena. Um handler por capacidade, sem varredura por quadro. Estado temporário limitado por uso e turno, sem histórico crescente. Monitorar em laboratório externo com cinco jogadores por 105 minutos, comparando latência, memória e tráfego com linha de base. Sem testes de carga na VM. Aceite mínimo inclui uso único, restauração, nenhuma ação extra por troca, nenhum alvo indevido, nenhum registro persistente sem opção de reversão e nenhuma alteração quando a identificação falhar.
