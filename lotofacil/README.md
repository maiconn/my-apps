# Conferência histórica da Lotofácil

Site estático para selecionar de 15 a 25 dezenas e comparar o jogo com o histórico publicado em `dados/lotofacil.json`. Não precisa de servidor, banco de dados ou dependências para ser hospedado no GitHub Pages.

## Publicar no GitHub Pages

1. Envie os arquivos deste projeto para a raiz de um repositório no GitHub.
2. No repositório, abra **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**, escolha a branch principal e a pasta `/(root)`.
4. Salve e abra o endereço do Pages indicado pelo GitHub.

O `index.html` carrega `dados/lotofacil.json` usando um caminho relativo, portanto funciona tanto em um site de usuário quanto em um site de projeto.

## Atualizar os resultados

1. Baixe o CSV atualizado. Ele deve manter o cabeçalho `Concurso,Data,Números` e 15 dezenas por concurso.
2. Na pasta do projeto, execute o script informando o caminho do novo arquivo:

   ```text
   node atualizar-base.js "C:\Users\SeuNome\Downloads\lotofacil-download-resultados.csv"
   ```

3. O script valida o CSV e recria `dados/lotofacil.json`. Se houver linhas inválidas ou concursos faltando, ele informa o problema sem substituir a base JSON existente.
4. Envie `dados/lotofacil.json` ao GitHub. O Pages publica a nova base junto com o site. Guarde também o CSV usado como fonte para facilitar a próxima atualização.

O CSV pode listar os concursos fora de ordem: o gerador os organiza pelo número do concurso. É necessário fornecer uma sequência completa começando no concurso 1.

## Testar localmente

Abra a pasta no VS Code e use uma extensão de servidor estático, como **Live Server**, para visualizar o site. Navegadores normalmente bloqueiam a leitura de JSON local ao abrir `index.html` diretamente como arquivo (`file://`); isso é uma restrição do navegador, não uma dependência de servidor da hospedagem.
