---
title: "IndexError no Python: list index out of range"
description: "IndexError: list index out of range aparece quando o programa pede uma posição que não existe na lista ou no texto. Veja as causas e como resolver."
error: IndexError
summary: "O programa pediu uma posição que não existe em uma lista, texto ou tupla. Lembre que a contagem começa em 0."
order: 6
---

## O que é o IndexError

`IndexError` quer dizer **erro de índice**. Índice é o número da posição de um item dentro de uma lista, de um texto ou de uma tupla. O erro aparece quando o programa pede uma posição que não existe.

Imagine uma fila com 3 pessoas. Pedir "a quinta pessoa da fila" não faz sentido. É isso que o Python está dizendo.

O ponto que mais confunde: no Python a contagem das posições **começa em 0**. Uma lista com 3 itens tem as posições 0, 1 e 2. A posição 3 não existe.

## Como é a mensagem

```
Traceback (most recent call last):
  File "programa.py", line 2, in <module>
    print(frutas[3])
          ~~~~~~^^^
IndexError: list index out of range
```

A mensagem `list index out of range` significa "índice da lista fora do intervalo". As variações mudam só a primeira palavra:

| Mensagem em inglês | Tradução |
|---|---|
| `list index out of range` | posição que não existe na lista |
| `string index out of range` | posição que não existe no texto |
| `tuple index out of range` | posição que não existe na tupla |
| `pop from empty list` | tentativa de retirar um item de uma lista vazia |
| `list assignment index out of range` | tentativa de gravar em uma posição que não existe |

## Causas mais comuns

### 1. Esquecer que a contagem começa em 0

```python error=IndexError
frutas = ["uva", "manga", "caju"]
print(frutas[3])
```

A lista tem 3 itens, nas posições 0, 1 e 2. O último item, "caju", está na posição 2:

```python
frutas = ["uva", "manga", "caju"]
print(frutas[2])
print(frutas[-1])
```

A posição `-1` é um atalho para "o último item", qualquer que seja o tamanho da lista.

A regra geral: a última posição válida é sempre o tamanho menos 1. Por isso `frutas[len(frutas)]` sempre dá erro.

### 2. Laço que passa do fim

Quando um `for` percorre posições com `range()`, um número errado faz o laço dar uma volta a mais.

```python error=IndexError
notas = [7, 8, 9]
for posicao in range(4):
    print(notas[posicao])
```

As três primeiras voltas funcionam. Na quarta, `posicao` vale 3, que não existe. O jeito seguro é não escrever o tamanho à mão e usar `len()`:

```python
notas = [7, 8, 9]
for posicao in range(len(notas)):
    print(notas[posicao])
```

Melhor ainda: se você só precisa dos itens, percorra a lista direto. Assim não existe posição para errar.

```python
notas = [7, 8, 9]
for nota in notas:
    print(nota)
```

### 3. Lista vazia

Uma lista vazia não tem nem a posição 0. Isso acontece quando a lista ainda não recebeu itens, ou quando um filtro não encontrou nada.

```python error=IndexError
pedidos = []
print("Primeiro pedido:", pedidos[0])
```

Confira o tamanho antes de acessar:

```python
pedidos = []
if len(pedidos) > 0:
    print("Primeiro pedido:", pedidos[0])
else:
    print("Nenhum pedido ainda")
```

O método `pop()`, que retira o último item, também falha em lista vazia, com a mensagem `pop from empty list`.

### 4. Posição que não existe em um texto

Textos também têm posições, uma para cada caractere, e a contagem também começa em 0.

```python error=IndexError
sigla = "SP"
print(sigla[2])
```

```python
sigla = "SP"
print(sigla[1])
```

Um caso frequente é pegar a primeira letra de um texto que veio vazio: `texto[0]` com `texto` igual a `""` dá `string index out of range`.

### 5. Criar um item novo usando colchetes

Colchetes servem para ler ou trocar um item que **já existe**. Eles não criam posições novas.

```python error=IndexError
compras = []
compras[0] = "arroz"
```

Para acrescentar um item ao fim da lista, use `append()`:

```python
compras = []
compras.append("arroz")
print(compras)
```

## Como resolver, passo a passo

1. Vá até a linha indicada e encontre os colchetes.
2. Descubra o tamanho da lista ou do texto. Na linha de cima, coloque `print(len(lista))`.
3. Descubra a posição pedida. Se ela está em uma variável, mostre o valor com `print(posicao)`.
4. Compare os dois números: a posição precisa ir de 0 até o tamanho menos 1.
5. Se o erro está dentro de um laço, confira o `range()`. Ele deve ir até `len(lista)`, sem somar 1.
6. Se o tamanho for 0, a lista está vazia. Descubra por que ela não recebeu itens.

## Como evitar

- Percorra listas com `for item in lista` sempre que não precisar da posição.
- Para o último item, use `lista[-1]` em vez de calcular a posição.
- Use `len()` no lugar de números escritos à mão.
- Antes de acessar uma posição que depende do que o usuário digitou, confira se ela é menor que o tamanho.

## Para continuar

- A função `len()`, que conta os caracteres de um texto e os itens de uma lista, é apresentada em [Operações com textos](/python/operacoes-com-textos/).
- O [mapa do curso](/python/) mostra em quais módulos entram as repetições e as listas.
- Em dicionários, o erro parecido é o [KeyError](/erros-do-python/keyerror/): a chave pedida não existe.
- Se a mensagem diz que os índices precisam ser inteiros (`list indices must be integers`), o erro é um [TypeError](/erros-do-python/typeerror/).
- Para testar posições à vontade, use o [interpretador Python online](/interpretador-python-online/).

:::faq
Q: O que significa list index out of range?
A: Significa "índice da lista fora do intervalo": o programa pediu uma posição que a lista não tem. As posições válidas vão de 0 até o tamanho da lista menos 1.

Q: Por que a primeira posição é 0 e não 1?
A: É uma convenção do Python e de muitas outras linguagens: o índice indica quantos itens existem antes daquele. Antes do primeiro item não há nenhum, então ele fica na posição 0.

Q: Como pegar o último item de uma lista sem saber o tamanho?
A: Use a posição -1, como em lista[-1]. Posições negativas contam a partir do fim: -1 é o último item, -2 é o penúltimo. Só tome cuidado com listas vazias, que não têm nem o último item.

Q: Fatiar uma lista além do tamanho também dá IndexError?
A: Não. Uma fatia como lista[5:10] em uma lista de 3 itens devolve uma lista vazia, sem erro. O IndexError só aparece ao pedir uma posição única que não existe, como lista[5].
:::end
