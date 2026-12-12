# Duvido!

Listas de top 10 para jogar na roda com **um celular só**.

Jogue em https://igorcruzf.github.io/duvido/ — faz parte da [Igoteca](https://igorcruzf.github.io/).

1. Quem está com o celular sorteia uma lista e lê o título em voz alta ("Os 10 maiores países do
   mundo em área"). Só essa pessoa vê as respostas.
2. Na roda, cada um na sua vez fala uma resposta que ainda não foi dita. As certas são marcadas no
   celular.
3. Alguém acha que a resposta anterior não está na lista? Grita **"Duvido!"**. Quem está com
   o celular olha a lista. Está lá: quem duvidou sai. Não está: quem falou sai.
4. Fica o último em pé, ou acabam as 10 respostas. O celular passa para a próxima pessoa.

## As listas

`listas.js` tem 249 listas em 10 assuntos, cada uma com nível Fácil, Médio ou Desafio (dá para
filtrar por assunto e por nível). Foram escritas para este jogo a partir de dados
conhecidos; listas que mudam com o tempo (população, bilheteria, valor de mercado) dizem a data ou a
fonte na nota. Achou um erro? Corrija direto em `listas.js`. Para juntar lotes novos em JSON:
`node juntar-listas.js lote1.json lote2.json` (confere 10 itens por lista e títulos repetidos; o
arquivo gerado substitui o atual, então inclua todos os lotes).

```
npm start        # http://localhost:3000
npm test
```
