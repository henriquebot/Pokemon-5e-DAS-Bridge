# Desenvolvimento

Use Node.js 24 e Python 3.11 ou superior. Nenhuma dependência externa é necessária para testar e montar o ZIP.

```sh
node --test tests/bridge.test.mjs
python tools/package.py
```

O pacote em `dist/` contém o manifesto na raiz e os módulos JavaScript. O índice em `scripts/catalog.mjs` deriva do pack Pokémon 5e 0.13.0. Mantenha IDs de atividade e valide as exceções ao alterar o índice. Não inclua compêndios, mundos, dados de jogadores ou mídia de terceiros.

Em regressões, use cópias de atores. Confirme cancelamento sem débito e um único consumo no caso positivo. Inclua um controle negativo com item convencional.

## Publicar uma versão

1. Atualize `version`, `download` e `changelog` no manifesto e registre as alterações em CHANGELOG.md. Preserve o endereço de `manifest`.
2. Execute os dois comandos acima e confira a integração no Foundry.
3. Crie uma release GitHub com tag `vX.Y.Z` no commit testado e anexe **ambos** os arquivos de dist. Marque a release como Latest para disponibilizá-la no atualizador.
4. Baixe o manifesto público e o ZIP referenciado. Verifique se o manifesto interno é idêntico ao publicado.
