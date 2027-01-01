---
title: "Listas: adicionar, remover e procurar"
description: Mude suas listas enquanto o programa roda. Aprenda append, insert, remove, pop e o operador in para saber se um item está na lista.
minutes: 30
status: complete
objectives:
  - Adicionar itens com append e insert
  - Remover itens com remove, pop e del
  - Verificar se um item existe com in
  - Montar uma lista a partir de entradas do usuário
---

## Listas que crescem e encolhem

Na aula passada, todas as listas já nasciam prontas, com os itens escritos no código. Na vida real quase nunca é assim. Uma lista de compras começa vazia e vai ganhando itens. Uma fila de atendimento ganha gente de um lado e perde do outro.

Nesta aula você aprende os comandos que mudam uma lista enquanto o programa roda.

## append: adicionar no fim

O comando mais usado é o `append()`, que coloca um item **no fim** da lista:

```python
compras = []
print(compras)

compras.append("arroz")
compras.append("feijão")
compras.append("café")
print(compras)
print(len(compras))
```

A lista começou vazia (`[]`) e cresceu um item por vez.

Repare na escrita, que é nova: o nome da lista, um **ponto** e o comando. Comandos escritos assim se chamam **métodos**. Um método é um comando que pertence a um valor e age sobre ele. Leia `compras.append("arroz")` como "lista compras, acrescente arroz".

## Montando uma lista com input()

O `append()` dentro de um laço monta uma lista com o que a pessoa digitar:

```python inputs=Bia|Caio|Duda
nomes = []

for i in range(3):
    nome = input("Nome: ")
    nomes.append(nome)

print(nomes)
print(f"O primeiro foi {nomes[0]}.")
```

São os três momentos que você conheceu nos acumuladores: a lista nasce vazia **antes** do laço, cresce **dentro** dele e é usada **depois**. A diferença é que ela não guarda só um total: guarda todos os valores, e você pode consultar qualquer um.

## insert: adicionar em uma posição

Quando o item não deve ir para o fim, use o `insert()`. Ele recebe dois valores: o **índice** onde o item vai ficar e o item.

```python
fila = ["Ana", "Beto", "Caio"]

fila.insert(0, "Dona Zefa")
print(fila)

fila.insert(2, "Edu")
print(fila)
```

O novo item ocupa o índice pedido, e todos os que estavam dali em diante andam uma posição para a direita. Ninguém é apagado.

## remove: tirar um item pelo valor

O `remove()` procura um valor na lista e tira ele de lá:

```python
compras = ["arroz", "feijão", "café", "feijão"]

compras.remove("feijão")
print(compras)
```

Se o valor aparece mais de uma vez, só a **primeira** ocorrência sai. O segundo `feijão` continua na lista.

E se o valor não estiver na lista? O programa para com `ValueError`:

```python error=ValueError
compras = ["arroz", "feijão", "café"]
compras.remove("sal")
```

Para evitar esse erro, é preciso perguntar antes se o item está lá.

## in: o item está na lista?

O operador `in` ("em") responde `True` ou `False`:

```python
compras = ["arroz", "feijão", "café"]

print("café" in compras)
print("sal" in compras)
print("sal" not in compras)
```

O `not in` é o contrário: verdadeiro quando o item **não** está. Como o resultado é verdadeiro ou falso, o `in` vai direto na condição de um `if`:

```python inputs=sal
compras = ["arroz", "feijão", "café"]
item = input("Tirar qual item? ")

if item in compras:
    compras.remove(item)
    print(f"{item} saiu da lista.")
else:
    print(f"{item} não está na lista.")

print(compras)
```

Troque a entrada por `feijão` e rode de novo.

> [!note] O `in` compara o item inteiro, com maiúsculas e acentos. Para ele, `"Café"` e `"café"` são textos diferentes.

## pop: tirar pela posição e ficar com o item

O `pop()` tira um item pelo **índice** e, além disso, **devolve** o item que saiu. Você pode guardar esse valor em uma variável:

```python
fila = ["Ana", "Beto", "Caio"]

atendido = fila.pop(0)
print(f"Atendendo: {atendido}")
print(fila)

ultimo = fila.pop()
print(f"Saiu do fim: {ultimo}")
print(fila)
```

- `fila.pop(0)` tira o primeiro item. É o que acontece em uma fila de verdade: quem chegou primeiro sai primeiro.
- `fila.pop()`, sem nada nos parênteses, tira o último.

Em uma lista vazia não há o que tirar, e o `pop()` causa `IndexError`:

```python error=IndexError
fila = []
fila.pop()
```

Antes de um `pop()`, confira se a lista tem itens: `if len(fila) > 0:`.

## del: apagar uma posição

Quando você só quer apagar uma posição, sem usar o valor, existe o `del`:

```python
tarefas = ["lavar a louça", "estudar", "passear com o cachorro"]

del tarefas[0]
print(tarefas)
```

O `del` não é um método: ele vem antes, sem ponto e sem parênteses.

## Qual comando usar

| Você quer... | Comando |
|---|---|
| adicionar no fim | `lista.append(item)` |
| adicionar em uma posição | `lista.insert(indice, item)` |
| tirar um valor que você conhece | `lista.remove(item)` |
| tirar uma posição e usar o item | `item = lista.pop(indice)` |
| tirar o último e usar o item | `item = lista.pop()` |
| apagar uma posição | `del lista[indice]` |
| saber se um item está na lista | `item in lista` |

## Erros comuns

Guardar o resultado do `append()` na própria lista. O `append()` muda a lista e não devolve nada. O "nada" do Python se chama `None`, e é isso que vai parar na variável:

```python
compras = ["arroz"]
compras = compras.append("feijão")
print(compras)
```

A lista foi perdida. O certo é a linha `compras.append("feijão")` sozinha, sem `compras =` na frente.

Confundir `remove()` com `pop()`. O `remove()` recebe o **valor**. O `pop()` recebe o **índice**. Em uma lista de números, a confusão é fácil:

```python
senhas = [10, 20, 30]

senhas.pop(1)
print(senhas)

senhas.remove(10)
print(senhas)
```

O `pop(1)` tirou o item do índice 1, que era o 20. O `remove(10)` tirou o valor 10.

Tentar aumentar a lista pelo índice. Uma posição que não existe não pode receber valor. Para aumentar, use `append()`:

```python error=IndexError
compras = ["arroz"]
compras[1] = "feijão"
```

Passar dois itens para o `append()`. Ele aceita um item por vez:

```python error=TypeError
compras = []
compras.append("arroz", "feijão")
```

## Resumo

- `lista.append(item)` adiciona no fim. `lista.insert(indice, item)` adiciona em uma posição.
- Uma lista que será preenchida começa vazia: `lista = []`, antes do laço.
- `lista.remove(item)` tira a primeira ocorrência do valor. Se não existir, dá `ValueError`.
- `item in lista` responde `True` ou `False`. `not in` é o contrário.
- `lista.pop(indice)` tira o item da posição e devolve o valor. `lista.pop()` tira o último.
- `del lista[indice]` apaga a posição.
- `append()` não devolve a lista: nunca escreva `lista = lista.append(...)`.

:::exercise lista-de-convidados
title: O nome está na lista?

O programa já tem a lista de convidados de uma festa. Leia um nome e diga se a pessoa está na lista.

Para a entrada `Lia`, a saída é:

```output
Lia está na lista.
```

Para a entrada `Hugo`, a saída é:

```output
Hugo não está na lista.
```

:::starter
```python
convidados = ["Ana", "Beto", "Caio", "Duda", "Lia"]

nome = input("Nome: ")

```
:::hint
O operador `in` responde se um item está em uma lista: `nome in convidados` dá `True` ou `False`.
:::hint
Use essa pergunta como condição de um `if` com `else`, e mostre cada frase com uma f-string.
:::solution
```python
convidados = ["Ana", "Beto", "Caio", "Duda", "Lia"]

nome = input("Nome: ")

if nome in convidados:
    print(f"{nome} está na lista.")
else:
    print(f"{nome} não está na lista.")
```
A expressão `nome in convidados` compara o nome digitado com cada item da lista e responde verdadeiro se achar um igual. Você não precisou escrever um laço nem cinco comparações com `or`: o `in` faz a busca inteira. A comparação é exata, então `lia`, com letra minúscula, não é encontrada.
:::test Lia foi convidada
```input
Lia
```
```output
Lia está na lista.
```
:::test Hugo não foi convidado
```input
Hugo
```
```output
Hugo não está na lista.
```
:::test Ana é a primeira da lista
```input
Ana
```
```output
Ana está na lista.
```
:::test Minúscula é outro texto
```input
lia
```
```output
lia não está na lista.
```
:::end

:::exercise lista-de-compras
title: Monte a lista de compras

Leia itens de compra, um por linha, até aparecer a palavra `fim`. Guarde os itens em uma lista. No final, mostre a lista inteira e a quantidade de itens.

Para as entradas `arroz`, `feijão`, `café` e `fim`, a saída é:

```output
['arroz', 'feijão', 'café']
Itens: 3
```

:::starter
```python
compras = []

```
:::hint
Você não sabe quantos itens virão: use `while True:` e leia o item na primeira linha do bloco.
:::hint
Se o item for `fim`, `break`. Senão, guarde na lista com `compras.append(item)`.
:::hint
Depois do laço, `print(compras)` mostra a lista e `len(compras)` dá a quantidade de itens.
:::solution
```python
compras = []

while True:
    item = input("Item (ou fim): ")
    if item == "fim":
        break
    compras.append(item)

print(compras)
print(f"Itens: {len(compras)}")
```
A lista nasce vazia antes do laço e ganha um item a cada volta. O teste do `fim` vem antes do `append()`, para a palavra de parada não entrar na lista. No final, o `len()` responde quantos itens foram guardados, sem precisar de um contador separado. Se a primeira entrada já for `fim`, a lista continua vazia e aparece como `[]`.
:::test Três itens
```input
arroz
feijão
café
fim
```
```output
['arroz', 'feijão', 'café']
Itens: 3
```
:::test Nenhum item
```input
fim
```
```output
[]
Itens: 0
```
:::test Um item só
```input
sabão
fim
```
```output
['sabão']
Itens: 1
```
:::end

:::exercise tirar-do-carrinho
title: Tire do carrinho, se estiver lá

O programa já tem a lista `carrinho` de uma loja virtual. Leia o nome de um produto. Se ele estiver no carrinho, remova e mostre `Removido: ` seguido do nome. Se não estiver, mostre o nome seguido de ` não está no carrinho`. Nos dois casos, mostre o carrinho no final.

Para a entrada `leite`, a saída é:

```output
Removido: leite
['pão', 'queijo', 'café']
```

Para a entrada `sal`, a saída é:

```output
sal não está no carrinho
['pão', 'leite', 'queijo', 'café']
```

:::starter
```python
carrinho = ["pão", "leite", "queijo", "café"]

produto = input("Produto para tirar: ")

```
:::hint
Chamar `carrinho.remove(produto)` direto dá `ValueError` quando o produto não existe. Pergunte antes, com `in`.
:::hint
Dentro do `if produto in carrinho:`, faça a remoção e mostre a primeira frase. No `else`, mostre a outra.
:::hint
O `print(carrinho)` aparece nos dois casos. Então ele fica depois do `if` e do `else`, sem recuo.
:::solution
```python
carrinho = ["pão", "leite", "queijo", "café"]

produto = input("Produto para tirar: ")

if produto in carrinho:
    carrinho.remove(produto)
    print(f"Removido: {produto}")
else:
    print(f"{produto} não está no carrinho")

print(carrinho)
```
O `in` funciona como uma checagem de segurança: o `remove()` só é chamado quando o produto com certeza está na lista, e assim o `ValueError` nunca acontece. O último `print()` está fora do `if` e do `else`, por isso roda sempre e mostra o carrinho como ficou: com um item a menos ou igual ao que era.
:::test Tira o leite
```input
leite
```
```output
Removido: leite
['pão', 'queijo', 'café']
```
:::test Sal não está no carrinho
```input
sal
```
```output
sal não está no carrinho
['pão', 'leite', 'queijo', 'café']
```
:::test Tira o último item
```input
café
```
```output
Removido: café
['pão', 'leite', 'queijo']
```
:::end

:::exercise fila-de-atendimento
title: A fila do posto de saúde

Simule a fila de um posto de saúde. Leia uma linha por vez, até aparecer `fim`:

- Se a linha for `chamar`, atenda a primeira pessoa da fila: tire ela da lista e mostre `Atendendo: ` seguido do nome. Se a fila estiver vazia, mostre `Fila vazia`.
- Qualquer outro texto é o nome de alguém que chegou: coloque no fim da fila.

Depois do `fim`, mostre quantas pessoas ainda estão na fila.

Para as entradas `Rita`, `Joca`, `chamar`, `Lena`, `chamar` e `fim`, a saída é:

```output
Atendendo: Rita
Atendendo: Joca
Na fila: 1
```

:::starter
```python
fila = []

```
:::hint
O esqueleto é um `while True:` que lê a linha e sai com `break` quando ela for `fim`.
:::hint
Depois do teste do `fim`, são dois caminhos: `if linha == "chamar":` cuida do atendimento, e o `else` faz `fila.append(linha)`.
:::hint
Dentro do caminho do `chamar` existe outra decisão: se `len(fila) > 0`, tire o primeiro com `fila.pop(0)` e mostre o nome. Senão, mostre `Fila vazia`.
:::solution
```python
fila = []

while True:
    linha = input("Nome, chamar ou fim: ")
    if linha == "fim":
        break
    if linha == "chamar":
        if len(fila) > 0:
            atendido = fila.pop(0)
            print(f"Atendendo: {atendido}")
        else:
            print("Fila vazia")
    else:
        fila.append(linha)

print(f"Na fila: {len(fila)}")
```
Quem chega entra no fim da lista com `append()`, e quem é atendido sai do começo com `pop(0)`. Assim a ordem de chegada é respeitada. O `pop(0)` faz duas coisas de uma vez: tira o primeiro item e devolve o nome, que vai para a variável `atendido`. O teste `len(fila) > 0` protege o `pop()`: chamar alguém com a fila vazia daria `IndexError`.
:::test Dois atendidos e uma pessoa esperando
```input
Rita
Joca
chamar
Lena
chamar
fim
```
```output
Atendendo: Rita
Atendendo: Joca
Na fila: 1
```
:::test Chamar com a fila vazia
```input
chamar
Beto
chamar
chamar
fim
```
```output
Fila vazia
Atendendo: Beto
Fila vazia
Na fila: 0
```
:::test Ninguém foi chamado
```input
Ana
Caio
Duda
fim
```
```output
Na fila: 3
```
:::end

:::quiz
? O que `lista.append("x")` faz?
- Coloca "x" no começo da lista
+ Coloca "x" no fim da lista
- Troca o último item por "x"
= O append sempre adiciona no fim. Para outra posição, use insert com o índice.

? Com `nomes = ["Ana", "Bia"]`, o que a expressão `"Caio" in nomes` devolve?
- `True`
+ `False`
- Um ValueError
= O in só faz uma pergunta e responde True ou False. Ele nunca dá erro por o item não existir.

? Qual é a diferença entre `lista.remove(2)` e `lista.pop(2)`?
- Nenhuma
- O remove tira o último item e o pop tira o primeiro
+ O remove tira o valor 2, e o pop tira o item que está no índice 2
= O remove procura um valor. O pop recebe uma posição e ainda devolve o item que saiu.

? Depois de `itens = ["a"]` e `itens = itens.append("b")`, quanto vale `itens`?
- `["a", "b"]`
+ `None`
- `["b"]`
= O append muda a lista e não devolve nada. Guardar esse resultado na variável joga a lista fora. A linha certa é só `itens.append("b")`.
:::end
