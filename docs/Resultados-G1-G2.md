# Gerador • resultados no G14 após a8170af

O código de desenvolvimento inclui o gerador no módulo atual. Não houve release. Os documentos de planejamento continuam como referência histórica.

## Como usar

Em Atores, clique em **Criar Pokémon** como mestre. Busque por nome, número ou forma, filtre por tipo, SR e nível mínimo. Revise o nível, a origem e o perfil. O nível direto parte da forma escolhida. A escolha Inicial exige primeira forma, SR até ½ e nível mínimo. Abra Melhorias para ajustar cada marco. Uma troca de golpe trava sua escolha. Para retirar a trava, use Destravar. Cancelar fecha a prévia sem criar ator.

A semente controla sorteios de natureza, habilidade e perfil aleatório. A seleção manual prevalece. As naturezas de 2024 aparecem em ordem d100. Os traços de tipo e os efeitos de natureza ficam nos itens originais da cópia. O Bridge projeta seus bônus para a prévia sem gravá-los de novo nos atributos básicos. Um talento custa dois pontos. O perfil Defensor propõe AC Up no primeiro marco disponível. Os demais usam distribuição de atributos como padrão.

A origem Treinador oferece cópias de Leftovers e Black Belt do compêndio, com a segunda vaga liberada por Ambidextrous. Não ocorre transferência de inventário. O sexo é anotação própria. O controle de aparência permite o retrato da forma como token.

## Verificações

| Cenário | Evidência |
|---|---|
| 01 | 1.140 formas na janela. Busca Alola encontrou 18 formas. Duas seleções concorrentes mantiveram a última, Ivysaur. Normalização sem acento coberta em Node. |
| 02–06 | Ivysaur recusou 4 e projetou 45/51 nos níveis 5/6. Bulbasaur 17/32, com CON 14 passou a 36 e manteve 36 após recarga. Shedinja permaneceu com 1 no 5 e no 20. Famílias, tetos e custo em Node. |
| 07–09 | Magikarp com Splash, Scovillain com alerta e demais opções, Ditto sem sugestão e aviso de Transform. Probabilidade, residual, STAB, estabilidade e travas em Node. |
| 10–11 | Dupla confirmação criou apenas um ator. Token sintético com quatro golpes mais Struggle, um atalho por item. Cancelamento sem gravação. Recusa de usuário sem autorização testada por simulação. |
| Antecipações de 13–14 | Duas aquisições de Extra Move geraram seis golpes e Struggle na HUD vinculada. Adamant produziu FOR 14 e SAB 9. AC Up resultou em CA 15. Em outra criação, nível 8 com 52 PV, habilidade normal e oculta e Leftovers equipado. |
| P0 | Growl em reserva bloqueado com 20 PP. Após equipar, Esc preservou 20 PP e nenhuma mensagem. Tackle rolou 15 contra CA 80, passou de 20 para 19 PP, sem dano nem rolagem de dano. |
| Restauração | Removidos tokens, atores e mensagens descartáveis. Quatro atores, quatro tokens e 120 mensagens como no início. Pausa restaurada antes de encerrar a depuração. |

O lote offline utilizou cópias temporárias de packs do G14, removidas ao final. As 1.140 prévias no nível mínimo foram avaliadas sem gravação. A comparação independente em 16.863 pares partiu dos PV publicados com CON constante, sem evolução, talentos ou natureza. Não representa 16.863 importações. Para repetir a amostra de leitura do cliente, execute o conteúdo de [validate-g14.mjs](../tools/validate-g14.mjs) no console do G14 como mestre.

## Continuidade

- progression.mjs contém leitura de seções e UUIDs, marcos, tetos, ganhos e capacidade. recommend.mjs interpreta fórmulas simples sem executar código e pontua o conjunto. Habilidades de texto sem regra não recebem execução automática.
- builder.mjs prepara a criação em memória e relê fontes e permissões antes de um único Actor.create com itens embutidos. Uma divergência detectada após a criação produz aviso para revisão. Não há exclusão automática de um ator já criado.
- O esquema 1 em flags.pokemon-das-bridge guarda UUID da forma, origem, nível inicial e final, semente, perfil, natureza, habilidade, escolhas, melhorias, ganhos e lista de evoluções. Para G3/G4, partir do histórico e materializar dados antigos de vida antes de mudar o dado. Não reaplicar marcos nem substituir a identidade.
- Há apenas uma conta no laboratório. Ainda falta validação real de jogador. Permanecem bloqueados 21 destinos especiais. Não foram validadas todas as combinações de efeitos, os mapas métricos nem as variantes de recuperação após falha. O ranking é heurístico. Não otimiza todas as interações entre talentos e golpes. Dez talentos sem política de criação revisada ficam desabilitados. A interface usa os nomes de conteúdo do pack. Não altera o Move Manager nativo.
