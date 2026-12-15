# Backlog técnico | Pokémon DAS Bridge

Planejamento para uma etapa futura. A auditoria não autoriza desenvolvimento ou testes na mesa. A ordem abaixo presume laboratório externo isolado e conteúdo licenciado. Cada entrega pertence ao mesmo módulo.

## Esforço e marcos

Estimativa inicial em dias-pessoa de trabalho focado. Inclui implementação e testes do componente. Não inclui aquisição de assets, criação de arte original, espera por APIs de terceiros ou manutenção continuada. Faixas não são métricas observadas. Reestimar após os primeiros 30 golpes e 12 passivas, cronometrando separadamente conversão, revisão e regressão.

|ID|Prioridade e complexidade|Dependências|Dias|Entrega|
|---|---|---|---:|---|
|01|P0 média|—|3–5|Ambiente e testes de contrato|
|02|P0 alta|01|5–9|Índice e identidade segura|
|03|P0 alta|02|4–8|Alcance e movimento|
|04|P0 alta|02,03|5–10|Mira e atividades compostas|
|05|P0 alta|02,04|5–9|PP, dano e escalonamento|
|06|P0 alta|04,05|4–8|Barra e paridade com ficha|
|07|P1 muito alta|05|10–18|Condições e temporalidade|
|08|P1 muito alta|04,05,07|18–35|Famílias mecânicas|
|09|P1 muito alta|07,08|12–25|Passivas e interações|
|10|P1 muito alta|05,06,07|12–24|Equipe, turnos e progressão|
|11|P1 alta|02,04|7–14|Integração audiovisual|
|12|P1 alta|08,09,11|24–50|Curadoria e cobertura do catálogo|
|13|P2 alta|01–12|8–16|Regressão, estabilidade e reversão|

**Primeiro fluxo jogável 01–06 em 26–49 dias-pessoa. Programa completo em 117–231 dias-pessoa**, cerca de 6–12 meses para uma pessoa a 20 dias produtivos por mês. A primeira faixa cobre os casos de controle e infraestrutura de uso, sem garantir catálogo completo ou condições avançadas. A reserva de curadoria equivale a cerca de 10–22 minutos por entrada para 1.109 entradas a oito horas/dia, além do desenvolvimento das famílias. Se regras únicas forem frequentes, a faixa aumenta. Testar mídia premium e autorização de uso cedo, mesmo que a curadoria final venha depois.

## Critérios por tarefa

### 01 · Fixar contratos

- Usar a matriz Compatibilidade e as tags do relatório. Em laboratório confirmar ID do mundo, versões ativas, modelo preparado, nível de automação, auto usage, módulos de alvo, perfil STAB e licença de mídia. Registrar diferenças em relação aos packs públicos.
- Ler as implementações antes de chamar diagnóstico. Criar testes separados de inicialização com e sem Core, HUD, BLFX, Tools e Homebrew. Detectar hook de conteúdo em setup, validação, registro audiovisual e ponto de extensão de barra.
- Aceite: nenhum documento alterado ao iniciar. Se HUD não tiver extensão, decidir pela faixa complementar interna. Se não houver isolamento de regras por fonte, bloquear mapeamentos ambíguos.

### 02 · Construir índice externo

- Usar Golpes, Cópias, Diferenças de atividade e Status incorporados. Congelar controles 800/916/1.140/5.023/309, 35 IDs compartilhados e 135 listas divergentes. Em versão nova gerar relatório de variação em vez de forçar totais antigos.
- Montar assinatura por origem, ator.item, subtipo e atividade. Testar cópia sem compendiumSource, importação com ID novo, tradução, homônimos Rage e Fly, ID estável com texto editado, ordem alterada e efeito legado. Validar pares atividade–efeito e vínculos cast.
- Aceite: nenhuma regra Pokémon afeta um item SRD. Cada uma das 5.023 cópias recebe resolução inequívoca ou motivo explícito de quarentena. Nenhum documento regravado.

### 03 · Restaurar alcance

- Implementar projeção do campo ranges somente no subconjunto validado. Conferir 188 nulos, separar os 176 com alternativa e revisar os outros 12. Tratar reach, ranged, arremesso e longo separadamente. Validar unidade contra fatores do sistema.
- Testar Tackle a 5 e 10 ft, Vine Whip a 10, 15 e 20 ft, Leech Seed a 80 e 85 ft, Growl a 100 ft e Struggle nos modos disponíveis. Em posição legal, o golpe dentro do limite não provoca aproximação. Fora dele, usar decisão do DAS conforme deslocamento e obstáculos.
- Repetir com grade métrica equivalente, tokens 1×1 e 2×2, diagonal, elevação, parede e ponto deslocado. Registrar distância da régua, menor par de centros, gapCells, reachCells, rangeProblems e rangeStatus. Não fechar a divergência 6,25/10 sem sequência reproduzível.

### 04 · Unificar uso e mira

- Revisar as 54 linhas marcadas e as 11 sem tipo. Para cada uma guardar intenção, alvo permitido, contagem, herança e template. Não converter um efeito no próprio usuário em ataque.
- Comparar Growl com Sacred Flame e Leech Seed com Fire Bolt pelo caminho ficha e barra. Testar sem alvo, alvo legítimo prévio, alvo residual, sem token próprio, dois clientes, cancelamento e movimento durante a escolha.
- Zing Zap exige dois alvos distintos, um ataque por alvo e um só custo. Testar dano secundário, cura, save em área, cast vinculado e invocação com perfil. Aceite: nenhum T necessário nos casos elegíveis, nenhuma janela removida quando há decisão real e nenhum débito ao cancelar.

### 05 · Garantir custo e cálculo

- Inspecionar Bide, Heal Bell, Healing Wish, Metal Burst, Sheer Cold, Sticky Web e Struggle antes de inferir itemUses. Validar PP máximo, gasto, recuperação, clique repetido, uso parcial e reação. Registrar o momento de confirmação.
- Comparar atributo permitido, empate, CD, fórmula base e crítico em 1/4/5/9/10/16/17. Incluir Sing, Spite, as 125 diferenças de listas de limiar e STAB 2018/2024. Não acionar o atualizador do Pokémon como leitor.
- Gerar fixtures para 18×18 tipos simples e 153 pares defensivos por 18 ataques. Conferir traits por efeito, duplicação, imunidade, dano ímpar 7, save parcial e parcelas diferentes. Aceite: um consumo e uma mitigação, sem aplicar STAB sobre fórmula já ajustada.

### 06 · Exibir quatro golpes

- Validar filtro em adapter/items.mjs:165 com arma pokemon desequipada, equipada e natural de controle. Não equipar para exibir. Exibir PP, ícone, tipo, alcance, custo, condições, passivas e indisponibilidade por motivo.
- Testar zero, três, quatro e mais de quatro golpes, troca de token, papel jogador, proprietário e observador. Aceite: barra e ficha produzem os mesmos resultados e não deixam atalhos persistentes. Este é o primeiro marco de demonstração.

### 07 · Condições

- Implementar exclusividade, graça, início/fim, fonte, imunidades e expiração conforme Condições. Separar mudança declarativa de gatilhos temporais. Tratar as 302 ocorrências antigas sem migrar Item.
- Testar Thunderbolt com naturais 18/19/20, Zing Zap com 17/18 e resultados independentes, Lovely Kiss com save bem-sucedido e falho. Verificar Paralyzed antes de Confused, saída de combate, descanso, troca, cura, mestre reconectado e efeito duplicado.
- Aceite: cada evento ocorre uma vez, com origem e término verificáveis. Regras sem fonte permanecem em revisão.

### 08 · Implementar famílias reutilizáveis

- Partir das 24 etiquetas sobrepostas da planilha. Criar contrato por família com pré-condição, custo, evento, alvos, modificação, duração, reversão e testes positivo/negativo. Preferir regra validada do Core, depois atividade ou efeito nativo e código próprio quando faltar semântica.
- Casos obrigatórios: Double Kick em múltiplos acertos, Growl em seis sucessos de penalidade, Solar Beam com interrupção, Leech Seed e alvo derrotado, Earthquake em área, recuo sob imunidade, cópia recursiva, barreira sobreposta e movimento bloqueado.
- Aceite: regra usada por dois golpes sem depender de nome traduzido. Exceções de uso único documentam por que o contrato comum falhou.

### 09 · Passivas

- Revisar primeiro as 12 estruturadas. Testar Levitate contra pokemon_ground e dano não terrestre, Water Absorb e Volt Absorb sem Midi, Flash Fire antes/depois da ativação. Validar flags e modo CUSTOM. Uma chave presente não comprova efeito.
- Agrupar as 297 textuais por evento e confirmar os 41 casos sem pista lexical entre todas as passivas. Cobrir entrada, saída, contato, limiar, redirecionamento, sobrevivência e propagação.
- Aceite: cada passiva declara integral, parcial, externa verificada, manual, ausente ou incorreta, com evidência. Reação circular entre dois portadores termina sem duplicar efeitos.

### 10 · Treinador e ciclo de equipe

- Validar fonte 2018/2024 por árvore. Implementar vínculo e autorização por UUID, reserva por posição, iniciativa, compartilhamento configurado e trava por turno. Integrar sem depender de Tools.
- Testar troca após ação, troca forçada, Rapid Switching nível 15 nas duas árvores, paralisia com transferência, múltiplos ativos, derrota, captura simultânea, reserva cheia, armazenamento, aprendizagem e evolução cancelada.
- Aceite: nenhuma ação adicional por troca ou reconexão. Nenhum jogador opera equipe alheia. Cancelamento mantém recursos e integrante anterior.

### 11 · Mídia

- Auditar chaves individuais no ambiente licenciado de laboratório. Para cada referência salvar provedor, versão, geometria, evento, escala, volume, validação e alternativa. Prioridade BLFX Premium via Animations, JB2A, PSFX, Token Magic e composição própria.
- Confirmar registro por identificador e atividade, item incorporado traduzido, entrada do mestre já ocupada, ausência de pacote, erro de asset e concorrência de Automated Animations. Medir se collectItems força acesso indevido ao bestiário.
- Aceite: uma emissão por fase em cada cliente, sem modificar Auto-Rec por padrão. Testar cancelamento, falha, impacto, área, persistência, limpeza e modo reduzido.

### 12 · Revisão integral

- Selecionar lote inicial estratificado de 30 golpes cobrindo as rotas e os 15 exemplos audiovisuais indicados no pedido. Expandir em lotes de 50 até o catálogo inteiro. Reclassificar falsos positivos e negativos. Registrar tempo por categoria.
- Exigir para cada golpe uma linha de regra revisada, evidência de um cenário normal e um limite, situação de mídia e exceção conhecida. Conferir 52 afinidades antes de priorizar composições. Testar cada passiva ao menos no gatilho e na ausência dele.
- Aceite: 800 decisões mecânicas e audiovisuais e 309 decisões de passiva rastreáveis. Informar cobertura separada para automação total, parcial, manual, visual e som. Fallback genérico não conta como identidade visual aprovada.

### 13 · Liberação

- Rodar regressão em ambiente isolado com cinco clientes por 105 minutos. Comparar com baseline sem Bridge. Medir p95, memória retida, tráfego, hooks, filtros e zonas. Simular reconexão, troca de mestre e dependência indisponível.
- Revisar registro externo após atualização do Core e novas chaves do SRD. Desativar no laboratório e comparar documentos originais, configuração BLFX e orçamento. Documentar limpeza de estado próprio.
- Aceite: sem efeitos órfãos, carga integral no início, gasto duplicado ou perda de personalizações. Em qualquer regressão P0, bloquear distribuição até correção e repetição do teste.
