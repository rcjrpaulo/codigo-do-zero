---
titulo: Fatias e ordenação de listas
descricao: Pegue pedaços de uma lista com fatias, ordene com sort e sorted, inverta com reverse e entenda a diferença entre copiar e apontar para a mesma lista.
minutos: 30
status: completo
objetivos:
  - Pegar pedaços de uma lista com fatias
  - Ordenar com sort() e sorted()
  - Inverter uma lista
  - Copiar uma lista do jeito certo
---

## Um pedaço da lista

Com o índice você pega **um** item. Muitas vezes o que interessa é um trecho: os três primeiros colocados, os últimos cinco lançamentos, tudo menos o primeiro. Para isso existe a **fatia** (em inglês, *slice*).

A fatia usa dois índices separados por **dois-pontos**: onde começa e onde termina.

```python
dias = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]

print(dias[1:4])
```

A regra é a mesma do `range()`: o início **entra** e o fim **não entra**. A fatia `dias[1:4]` pega os índices 1, 2 e 3.

| Índice | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Item | seg | ter | qua | qui | sex | sáb | dom |

Como no `range()`, a quantidade de itens é o fim menos o início: `4 - 1 = 3` itens.

O resultado de uma fatia é sempre uma **lista nova**. A lista original fica como estava.

## Deixando o início ou o fim de fora

Se você não escreve o início, a fatia começa do começo. Se não escreve o fim, ela vai até o final:

```python
dias = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]

print(dias[:5])
print(dias[5:])
```

Leia `dias[:5]` como "os 5 primeiros" e `dias[5:]` como "do índice 5 em diante".

Índices negativos também valem, e são o jeito mais prático de pegar o final da lista:

```python
dias = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]

print(dias[-2:])
print(dias[:-2])
```

`dias[-2:]` são os 2 últimos. `dias[:-2]` é tudo, menos os 2 últimos.

> [!nota] Fatia não dá `IndexError`. Se você pedir mais itens do que a lista tem, ela entrega o que existir. Em uma lista de 2 itens, `lista[:5]` devolve os 2.

## Fatia com passo

Um terceiro número, depois de mais um dois-pontos, é o **passo**, igual ao do `range()`:

```python
numeros = [10, 20, 30, 40, 50, 60]

print(numeros[::2])
print(numeros[1::2])
print(numeros[::-1])
```

- `numeros[::2]` pega um item sim, um não, a partir do primeiro.
- `numeros[1::2]` faz o mesmo a partir do segundo.
- `numeros[::-1]` anda de trás para a frente: é a lista invertida.

## Ordenando com sort()

O método `sort()` coloca os itens da lista em ordem crescente:

```python
notas = [7, 3, 9, 5, 8]
notas.sort()
print(notas)

nomes = ["Caio", "Ana", "Duda", "Beto"]
nomes.sort()
print(nomes)
```

Números vão do menor para o maior. Textos vão em ordem alfabética.

Para a ordem decrescente, escreva `reverse=True` dentro dos parênteses:

```python
notas = [7, 3, 9, 5, 8]
notas.sort(reverse=True)
print(notas)
```

> [!atencao] Na ordem alfabética do Python, todas as letras maiúsculas vêm antes das minúsculas, e letras com acento vão para o fim. `"Zeca"` fica antes de `"ana"`, e `"Érica"` fica depois de `"Zeca"`. Para listas de nomes escritos do mesmo jeito, sem acento na primeira letra, isso não atrapalha.

## sorted(): ordenar sem mexer na original

O `sort()` **muda a própria lista**: a ordem antiga se perde. Quando você precisa manter a lista original, use o comando `sorted()`. Ele devolve uma **lista nova**, ordenada, e deixa a original em paz:

```python
chegada = [42, 7, 19, 3]

em_ordem = sorted(chegada)

print(em_ordem)
print(chegada)
```

O `sorted()` também aceita `reverse=True`:

```python
pontos = [42, 7, 19, 3]
print(sorted(pontos, reverse=True))
```

Compare os dois:

| | `lista.sort()` | `sorted(lista)` |
|---|---|---|
| Como se escreve | método, depois do ponto | comando, com a lista nos parênteses |
| A lista original | é alterada | fica igual |
| O que devolve | nada (`None`) | uma lista nova, ordenada |

## Ordenar e depois fatiar

Juntando ordenação e fatia, muitas perguntas se resolvem em duas linhas. As três menores temperaturas da semana:

```python
temperaturas = [22, 31, 18, 27, 35, 29, 16]

em_ordem = sorted(temperaturas)
print(em_ordem[:3])
print(f"Menor: {em_ordem[0]}, maior: {em_ordem[-1]}")
```

Em uma lista em ordem crescente, o menor valor é o primeiro item e o maior é o último.

## Invertendo com reverse()

O método `reverse()` inverte a ordem dos itens. Ele **não ordena**: só vira a lista ao contrário.

```python
fila = ["Ana", "Caio", "Beto"]
fila.reverse()
print(fila)
```

Como o `sort()`, o `reverse()` altera a própria lista. Quando quiser uma lista nova invertida, use a fatia `fila[::-1]`.

## Copiar uma lista

Aqui mora uma das maiores surpresas para quem está começando. Veja este programa:

```python
original = [3, 1, 2]
copia = original

copia.sort()

print(copia)
print(original)
```

Só a `copia` foi ordenada, e a `original` mudou junto. O motivo: a linha `copia = original` **não cria outra lista**. Ela cria um segundo nome para a **mesma** lista. É como uma pessoa com nome e apelido: se o Zé corta o cabelo, o José aparece de cabelo cortado.

Para ter duas listas independentes, peça uma cópia de verdade, com o método `copy()`:

```python
original = [3, 1, 2]
copia = original.copy()

copia.sort()

print(copia)
print(original)
```

Agora cada nome tem a sua lista. A fatia completa, `original[:]`, faz a mesma coisa: do começo ao fim, em uma lista nova.

> [!nota] Com números e textos você nunca precisou se preocupar com isso, porque eles não podem ser alterados por dentro: `b = a` e depois `b = b + 1` cria um valor novo para `b`. Listas podem ser alteradas (com `sort()`, `append()`, `lista[0] = ...`), e a alteração aparece para todos os nomes que apontam para ela.

## Erros comuns

Guardar o resultado do `sort()`. Ele altera a lista e devolve `None`, como o `append()`:

```python
notas = [7, 3, 9]
notas = notas.sort()
print(notas)
```

Use `notas.sort()` sozinho na linha, ou `notas = sorted(notas)`.

Chamar `sorted()` e não guardar o resultado. A lista original não muda, e a lista nova se perde:

```python
notas = [7, 3, 9]
sorted(notas)
print(notas)
```

Esperar que o fim da fatia entre. A fatia `[0:2]` entrega só os índices 0 e 1:

```python
letras = ["a", "b", "c", "d"]
print(letras[0:2])
```

Para pegar os itens dos índices 0, 1 e 2, a fatia é `[0:3]`.

Ordenar uma lista que mistura números e textos. O Python não sabe comparar um com o outro:

```python erro=TypeError
mistura = [3, "dois", 1]
mistura.sort()
```

## Resumo

- `lista[inicio:fim]` devolve uma lista nova com os itens do início até **antes** do fim.
- `lista[:3]` são os 3 primeiros. `lista[-3:]` são os 3 últimos. `lista[::-1]` é a lista invertida.
- `lista.sort()` ordena a própria lista. `sorted(lista)` devolve uma lista nova e não mexe na original.
- `reverse=True` ordena do maior para o menor.
- `lista.reverse()` inverte a ordem dos itens, sem ordenar.
- `copia = lista` não copia: são dois nomes para a mesma lista. Use `lista.copy()` ou `lista[:]`.

:::exercicio primeiros-e-ultimos
titulo: Os três primeiros e os três últimos

O código inicial lê os números de peito dos corredores, na ordem em que cruzaram a linha de chegada, e guarda na lista `chegada`. Mostre os três primeiros e os três últimos, usando fatias.

Para as entradas `6`, `12`, `7`, `33`, `5`, `18` e `21`, a saída é:

```saida
Primeiros: [12, 7, 33]
Últimos: [5, 18, 21]
```

Se houver menos de três corredores, cada linha mostra todos os que existem.

:::inicial
```python
quantidade = int(input("Quantos corredores? "))

chegada = []
for i in range(quantidade):
    chegada.append(int(input("Número de peito: ")))

# Mostre os três primeiros e os três últimos
```
:::dica
Os três primeiros são uma fatia sem início: `chegada[:3]`.
:::dica
Os três últimos são uma fatia com índice negativo e sem fim: `chegada[-3:]`.
:::dica
Uma fatia pode ir direto dentro da f-string: `print(f"Primeiros: {chegada[:3]}")`.
:::solucao
```python
quantidade = int(input("Quantos corredores? "))

chegada = []
for i in range(quantidade):
    chegada.append(int(input("Número de peito: ")))

print(f"Primeiros: {chegada[:3]}")
print(f"Últimos: {chegada[-3:]}")
```
`chegada[:3]` começa no início da lista e para antes do índice 3. `chegada[-3:]` começa três posições antes do fim e vai até o final. As duas fatias funcionam para qualquer tamanho de lista, sem conta com `len()`. E como fatia não dá `IndexError`, uma corrida com dois corredores mostra os dois nas duas linhas.
:::teste Seis corredores
```entrada
6
12
7
33
5
18
21
```
```saida
Primeiros: [12, 7, 33]
Últimos: [5, 18, 21]
```
:::teste Quatro corredores
```entrada
4
1
2
3
4
```
```saida
Primeiros: [1, 2, 3]
Últimos: [2, 3, 4]
```
:::teste Só dois corredores
```entrada
2
80
15
```
```saida
Primeiros: [80, 15]
Últimos: [80, 15]
```
:::fim

:::exercicio notas-em-ordem
titulo: Notas em ordem

O código inicial lê as notas de uma prova (números inteiros, pelo menos uma) e guarda na lista `notas`. Mostre as notas em ordem crescente, depois a menor e a maior.

Para as entradas `4`, `7`, `4`, `9` e `6`, a saída é:

```saida
Em ordem: [4, 6, 7, 9]
Menor: 4
Maior: 9
```

:::inicial
```python
quantidade = int(input("Quantas notas? "))

notas = []
for i in range(quantidade):
    notas.append(int(input("Nota: ")))

# Ordene e mostre a partir daqui
```
:::dica
`notas.sort()` coloca a própria lista em ordem crescente. Escreva essa linha sozinha, sem `notas =` na frente.
:::dica
Depois de ordenar, a menor nota é o primeiro item e a maior é o último.
:::dica
A menor é `notas[0]` e a maior é `notas[-1]`.
:::solucao
```python
quantidade = int(input("Quantas notas? "))

notas = []
for i in range(quantidade):
    notas.append(int(input("Nota: ")))

notas.sort()

print(f"Em ordem: {notas}")
print(f"Menor: {notas[0]}")
print(f"Maior: {notas[-1]}")
```
O `sort()` reorganiza a própria lista. A partir daí, as pontas dão as respostas: o índice 0 guarda a menor nota e o índice `-1` guarda a maior. Aqui não havia motivo para preservar a ordem em que as notas foram digitadas, por isso o `sort()` serviu. Se fosse preciso manter a lista original, a escolha seria `sorted(notas)`.
:::teste Quatro notas
```entrada
4
7
4
9
6
```
```saida
Em ordem: [4, 6, 7, 9]
Menor: 4
Maior: 9
```
:::teste Uma nota só
```entrada
1
8
```
```saida
Em ordem: [8]
Menor: 8
Maior: 8
```
:::teste Notas repetidas
```entrada
5
10
3
10
0
3
```
```saida
Em ordem: [0, 3, 3, 10, 10]
Menor: 0
Maior: 10
```
:::fim

:::exercicio podio
titulo: O pódio do campeonato

O código inicial lê as pontuações dos participantes de um campeonato e guarda na lista `pontos`. Mostre o pódio: as três maiores pontuações, da maior para a menor.

Para as entradas `5`, `70`, `95`, `82`, `60` e `88`, a saída é:

```saida
Pódio: [95, 88, 82]
```

Se houver menos de três participantes, o pódio mostra todos.

:::inicial
```python
quantidade = int(input("Quantos participantes? "))

pontos = []
for i in range(quantidade):
    pontos.append(int(input("Pontuação: ")))

# Monte e mostre o pódio a partir daqui
```
:::dica
São dois passos: primeiro ordenar da maior para a menor, depois pegar os três primeiros.
:::dica
Para ordenar do maior para o menor, use `reverse=True`: `sorted(pontos, reverse=True)` ou `pontos.sort(reverse=True)`.
:::dica
Guarde a lista ordenada em uma variável e pegue a fatia `[:3]` dela.
:::solucao
```python
quantidade = int(input("Quantos participantes? "))

pontos = []
for i in range(quantidade):
    pontos.append(int(input("Pontuação: ")))

em_ordem = sorted(pontos, reverse=True)
podio = em_ordem[:3]

print(f"Pódio: {podio}")
```
O `sorted()` com `reverse=True` devolve uma lista nova, da maior pontuação para a menor. A fatia `[:3]` pega os três primeiros itens dessa lista, que são justamente os três maiores. Com dois participantes, a fatia entrega os dois, sem erro. A lista `pontos` continua na ordem original, caso o programa ainda precise dela.
:::teste Cinco participantes
```entrada
5
70
95
82
60
88
```
```saida
Pódio: [95, 88, 82]
```
:::teste Só dois participantes
```entrada
2
40
65
```
```saida
Pódio: [65, 40]
```
:::teste Com empate
```entrada
4
50
90
90
10
```
```saida
Pódio: [90, 90, 50]
```
:::fim

:::exercicio conserte-a-copia
titulo: Conserte a cópia

Este programa lê os tempos de uma prova de natação, em segundos, na ordem das raias. Ele deveria mostrar os tempos por raia e, depois, os tempos em ordem crescente. Só que as duas linhas saem iguais, ordenadas: a ordem das raias se perde. Conserte.

Para as entradas `3`, `58`, `52` e `55`, a saída certa é:

```saida
Por raia: [58, 52, 55]
Em ordem: [52, 55, 58]
```

:::inicial
```python
quantidade = int(input("Quantas raias? "))

tempos = []
for i in range(quantidade):
    tempos.append(int(input("Tempo: ")))

ordenados = tempos
ordenados.sort()

print(f"Por raia: {tempos}")
print(f"Em ordem: {ordenados}")
```
:::dica
Olhe a linha `ordenados = tempos`. Ela cria uma lista nova ou só um segundo nome para a mesma lista?
:::dica
Como os dois nomes apontam para a mesma lista, o `sort()` de um aparece no outro. Você precisa de uma cópia de verdade.
:::dica
Troque a linha por `ordenados = tempos.copy()`. Outra saída é apagar as duas linhas e escrever `ordenados = sorted(tempos)`.
:::solucao
```python
quantidade = int(input("Quantas raias? "))

tempos = []
for i in range(quantidade):
    tempos.append(int(input("Tempo: ")))

ordenados = tempos.copy()
ordenados.sort()

print(f"Por raia: {tempos}")
print(f"Em ordem: {ordenados}")
```
No programa original, `ordenados = tempos` não copiava nada: os dois nomes passavam a apontar para a mesma lista, e o `sort()` bagunçava a ordem das raias. Com `tempos.copy()`, `ordenados` recebe uma lista nova com os mesmos itens, e ordenar uma não afeta a outra.

A versão com `ordenados = sorted(tempos)` é ainda mais curta: o `sorted()` já devolve uma lista nova e ordenada, sem tocar na original.
:::teste Três raias
```entrada
3
58
52
55
```
```saida
Por raia: [58, 52, 55]
Em ordem: [52, 55, 58]
```
:::teste Quatro raias
```entrada
4
61
59
70
64
```
```saida
Por raia: [61, 59, 70, 64]
Em ordem: [59, 61, 64, 70]
```
:::fim

:::quiz
? Com `letras = ["a", "b", "c", "d", "e"]`, o que é `letras[1:3]`?
- `["a", "b", "c"]`
+ `["b", "c"]`
- `["b", "c", "d"]`
= O início (índice 1) entra e o fim (índice 3) não entra. A fatia pega os índices 1 e 2.

? Qual fatia devolve os dois últimos itens de uma lista?
- `lista[2:]`
- `lista[:-2]`
+ `lista[-2:]`
= O índice -2 é o penúltimo item. Sem o fim, a fatia vai dali até o final da lista.

? Qual é a diferença entre `lista.sort()` e `sorted(lista)`?
- Nenhuma, os dois fazem a mesma coisa
+ O sort altera a própria lista, e o sorted devolve uma lista nova sem mexer na original
- O sort ordena números e o sorted ordena textos
= O sort muda a lista e devolve None. O sorted deixa a original como está e entrega uma lista nova, ordenada.

? Depois de `b = a`, em que `a` é uma lista, o que acontece se o programa fizer `b.append(9)`?
- Só b ganha o 9
+ As duas variáveis mostram o 9, porque são a mesma lista
- O programa dá erro
= A linha `b = a` cria um segundo nome para a mesma lista. Para ter uma lista independente, use `a.copy()`.
:::fim
