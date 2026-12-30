---
titulo: Contar quantas vezes cada palavra aparece
descricao: Exercício resolvido de Python com dicionário e get(). Conte a frequência de cada palavra de uma frase e descubra qual é a mais repetida.
assunto: dicionarios
nivel: dificil
---

Faça um programa que leia uma frase e conte quantas vezes cada palavra aparece nela. Depois, mostre qual é a palavra mais repetida.

Regras da contagem:

- maiúsculas e minúsculas são a mesma palavra: `Café` e `café` contam juntas, e o programa mostra tudo em minúsculas;
- a pontuação colada na palavra não faz parte dela: `leite,` conta como `leite`. Os sinais que podem aparecer são `.`, `,`, `!`, `?`, `;` e `:`.

Mostre uma linha para cada palavra diferente, **na ordem em que ela apareceu pela primeira vez**, no formato `palavra: quantidade`. Na última linha, mostre a palavra mais repetida depois do texto `Mais repetida:`. Se houver empate, vale a que apareceu primeiro na frase.

Exemplo: para a entrada `Café com leite, pão com manteiga e bolo com café.`, a saída é:

```saida
café: 2
com: 3
leite: 1
pão: 1
manteiga: 1
e: 1
bolo: 1
Mais repetida: com
```

:::inicial
```python
frase = input("Digite uma frase: ")

contagem = {}

```
:::dica
O dicionário `contagem` vai guardar cada palavra como chave e a quantidade como valor. Para ter as palavras, passe a frase para minúsculas e corte nos espaços: `frase.lower().split()`.
:::dica
Dentro do laço, limpe a pontuação de cada pedaço com `parte.strip(".,!?;:")`. Para contar, use o `get()` com valor padrão zero: `contagem[palavra] = contagem.get(palavra, 0) + 1`.
:::dica
Para a mais repetida, percorra o dicionário pronto com `for palavra, quantidade in contagem.items():`, guardando a maior quantidade vista até agora e a palavra dona dela. Compare com `>` (e não `>=`), para que, no empate, fique a primeira.
:::solucao
```python
frase = input("Digite uma frase: ")

contagem = {}

for parte in frase.lower().split():
    palavra = parte.strip(".,!?;:")  # tira a pontuação das pontas
    contagem[palavra] = contagem.get(palavra, 0) + 1

mais_repetida = ""
maior_quantidade = 0

for palavra, quantidade in contagem.items():
    print(f"{palavra}: {quantidade}")
    if quantidade > maior_quantidade:
        mais_repetida = palavra
        maior_quantidade = quantidade

print(f"Mais repetida: {mais_repetida}")
```
O programa tem duas partes: o primeiro laço monta a contagem, e o segundo mostra a contagem e procura a campeã.

**Preparar as palavras.** O `lower()` deixa a frase em minúsculas, e o `split()` corta nos espaços. Cada pedaço ainda pode trazer pontuação grudada, como `leite,` e `café.`. O `strip(".,!?;:")` remove das **pontas** do texto qualquer um dos caracteres da lista. Ele não mexe no meio da palavra, e por isso `guarda-chuva` continuaria inteiro.

**Contar.** A linha mais importante é esta:

`contagem[palavra] = contagem.get(palavra, 0) + 1`

O `get(palavra, 0)` pergunta ao dicionário quanto vale aquela chave. Se a palavra já foi vista, ele devolve a quantidade atual. Se é a primeira vez, devolve 0, o valor padrão. Nos dois casos, o programa soma 1 e guarda o resultado na chave. Na primeira aparição a conta é 0 + 1. Na segunda, 1 + 1.

O erro mais comum é escrever `contagem[palavra] = contagem[palavra] + 1`. Na primeira vez em que uma palavra aparece, a chave ainda não existe, e o Python para com `KeyError`. O `get()` com valor padrão evita o erro sem precisar de um `if palavra in contagem:`.

**Mostrar na ordem.** Um dicionário guarda as chaves na ordem em que elas foram criadas. Como cada palavra vira chave na primeira vez em que aparece, o `items()` já entrega tudo na ordem pedida, com a chave e o valor de cada par.

**Achar a mais repetida.** É a técnica do campeão provisório. A maior quantidade começa em zero, e cada palavra tenta superar a marca. A comparação usa `>`: uma palavra que apenas empata não toma o lugar, e assim vence a que apareceu primeiro. Com `>=`, venceria a última.

No exemplo, `café` chega com 2 e assume a liderança. Em seguida, `com` chega com 3 e passa na frente. Nenhuma das outras supera 3.

A função `max()` faz essa busca em uma linha, se você disser a ela para comparar pelos valores, e não pelas chaves:

```python
contagem = {"café": 2, "com": 3, "leite": 1}

mais_repetida = max(contagem, key=contagem.get)

print(mais_repetida)
```

Sem o `key`, o `max()` compararia as próprias palavras, em ordem alfabética. Com `key=contagem.get`, ele compara a quantidade de cada uma. No empate, também fica com a primeira.
:::teste Frase com pontuação e maiúscula
```entrada
Café com leite, pão com manteiga e bolo com café.
```
```saida
café: 2
com: 3
leite: 1
pão: 1
manteiga: 1
e: 1
bolo: 1
Mais repetida: com
```
:::teste A mesma palavra escrita de três jeitos
```entrada
Sim sim SIM!
```
```saida
sim: 3
Mais repetida: sim
```
:::teste Uma palavra só
```entrada
Python
```
```saida
python: 1
Mais repetida: python
```
:::teste No empate vale a primeira
```entrada
um dois dois um tres
```
```saida
um: 2
dois: 2
tres: 1
Mais repetida: um
```
