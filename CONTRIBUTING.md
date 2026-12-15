# Desenvolvimento

Use Node.js 24 e Python 3.11 ou superior. Nenhuma dependência externa é necessária para testar e montar o ZIP.

```sh
node --test tests/bridge.test.mjs
python tools/catalog.py
python tools/package.py
```

O pacote em `dist/` contém o manifesto na raiz e os módulos JavaScript. O índice em `scripts/catalog.mjs` deriva do pack Pokémon 5e 0.13.0. Mantenha IDs de atividade e valide as exceções ao alterar o índice. Não inclua compêndios, mundos, dados de jogadores ou mídia de terceiros.

Em regressões, use cópias de atores. Confirme cancelamento sem débito e um único consumo no caso positivo. Inclua um controle negativo com item convencional.

## Publicar uma versão

1. Atualize `version`, `download` e `changelog` no manifesto e registre as alterações em CHANGELOG.md. Preserve o endereço de `manifest`.
2. Execute os três comandos acima e confira a integração no Foundry.
3. Crie uma release GitHub com tag `vX.Y.Z` no commit testado e anexe **ambos** os arquivos de dist. Marque a release como Latest para disponibilizá-la no atualizador.
4. Baixe o manifesto público e o ZIP referenciado. Verifique se o manifesto interno é idêntico ao publicado.

## Manter o catálogo

O verificador usa as abas Golpes v2 e Causas por atividade do [catálogo v2](docs/catalogos/Catalogo-Pokemon-DAS-v2.xlsx). Ele compara os 800 identificadores, os 916 pares de golpe e atividade e os grupos R1, P1 e U1 com o índice distribuído.

Para regenerar o índice, forneça um array JSON dos itens do pack local `pokemon5e.pokemon_moves` 0.13.0 com `python tools/build.py CAMINHO_DO_JSON`. Guarde a exportação fora do Git. A geração substitui `scripts/catalog.mjs`. Revise as diferenças e execute os testes. Se mudar a estrutura do Excel, confira a numeração física das abas 21 e 29 antes de regenerar.
