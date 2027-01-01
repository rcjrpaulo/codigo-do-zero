---
title: Conjuntos
description: Use conjuntos para guardar valores sem repetição, remover duplicados de uma lista e comparar grupos com união, interseção e diferença.
minutes: 20
status: complete
objectives:
  - Criar conjuntos e entender que não há repetição
  - Remover duplicados de uma lista
  - Usar união, interseção e diferença
  - Saber quando o conjunto é a melhor escolha
---

## Uma coleção sem repetidos

Imagine a lista de presença de um evento em que as pessoas assinaram na entrada e, de novo, depois do intervalo. Para saber **quem** veio, os nomes repetidos atrapalham.

O **conjunto** (em inglês, *set*) é a coleção do Python para isso. Ele tem duas características:

- **Não guarda valores repetidos.** Cada valor aparece uma vez só.
- **Não tem ordem.** Não existe primeiro nem último item.

Um conjunto se escreve com chaves, como o dicionário, mas só com valores, sem os pares com dois-pontos:

```python
presentes = {"Ana", "Beto", "Ana", "Caio", "Beto"}

print(len(presentes))
print(type(presentes))
print(sorted(presentes))
```

Cinco nomes foram escritos, e o conjunto ficou com três. Os repetidos foram descartados na criação, sem erro e sem aviso.

## Sem ordem e sem índice

Mostrar um conjunto direto com `print()` funciona, mas a ordem dos itens é a que o Python quiser:

```python
presentes = {"Ana", "Beto", "Caio", "Duda"}
print(presentes)
```

Os nomes não saíram, necessariamente, na ordem em que foram escritos. E a ordem pode ser outra em outro dia ou em outro aparelho. Não é defeito: o conjunto simplesmente não promete ordem nenhuma.

Por isso também não existe índice. Pedir uma posição dá erro:

```python error=TypeError
presentes = {"Ana", "Beto", "Caio"}
print(presentes[0])
```

Quando a ordem importar na hora de mostrar, use `sorted()`. Ele aceita um conjunto e devolve uma **lista** ordenada:

```python
presentes = {"Caio", "Ana", "Beto"}

em_ordem = sorted(presentes)
print(em_ordem)
print(em_ordem[0])
```

O `for` e o `in` funcionam normalmente. O `for` passa por todos os itens, em uma ordem qualquer:

```python
numeros = {5, 1, 3}

for numero in numeros:
    print(numero * 10)

print(3 in numeros)
print(4 in numeros)
```

## Tirando os repetidos de uma lista

O comando `set()` transforma uma lista em conjunto. Os repetidos somem no caminho:

```python
votos = ["azul", "verde", "azul", "preto", "verde", "azul"]

cores = set(votos)

print(len(votos))
print(len(cores))
print(sorted(cores))
```

É o jeito mais curto de responder "quantos valores **diferentes** existem?": `len(set(lista))`.

O `set()` aceita qualquer sequência. Com um texto, o resultado é o conjunto dos caracteres diferentes:

```python
letras = set("banana")
print(sorted(letras))
print(len(letras))
```

> [!warning] Passar uma lista por `set()` perde a ordem original. Quando a ordem de chegada for importante, monte uma lista nova com `for`, guardando só o que ainda não está nela (`if item not in nova:`).

## Adicionando e removendo

O conjunto pode mudar depois de criado. Como não existe "fim" nem posição, o método para acrescentar é o `add()`:

```python
visitados = {"Recife", "Natal"}

visitados.add("Maceió")
visitados.add("Recife")
print(sorted(visitados))

visitados.remove("Natal")
print(sorted(visitados))
```

Acrescentar um valor que já existe não muda nada e não dá erro. É isso que torna o conjunto prático: você joga os valores nele sem precisar conferir antes.

O `remove()` dá `KeyError` se o item não existir. Existe um irmão mais calmo, o `discard()`, que tira o item se ele estiver lá e não reclama se não estiver.

O conjunto **vazio** tem uma pegadinha. As chaves sozinhas, `{}`, criam um dicionário vazio. O conjunto vazio se escreve `set()`:

```python
vazio = set()
print(type(vazio))
print(type({}))

vazio.add("primeiro")
print(vazio)
```

## Comparando dois grupos

Aqui o conjunto mostra o seu valor. Com dois conjuntos, três operações respondem perguntas que dariam trabalho com listas e laços:

```python
futebol = {"Ana", "Beto", "Caio", "Duda"}
volei = {"Caio", "Duda", "Edu"}

print(sorted(futebol | volei))
print(sorted(futebol & volei))
print(sorted(futebol - volei))
print(sorted(volei - futebol))
```

| Operação | Símbolo | Pergunta que responde |
|---|---|---|
| União | `a \| b` | quem está em **pelo menos um** dos dois? |
| Interseção | `a & b` | quem está **nos dois**? |
| Diferença | `a - b` | quem está em `a` e **não** está em `b`? |

- A união junta tudo, sem repetir quem está nos dois.
- A interseção fica só com o que é comum.
- Na diferença, a ordem importa: `futebol - volei` e `volei - futebol` dão respostas diferentes.

O resultado de cada operação é um conjunto novo. Os dois originais não mudam.

## Qual coleção usar?

Com esta aula você conhece as quatro coleções principais do Python:

| Coleção | Escrita | Tem ordem? | Aceita repetidos? | Use quando... |
|---|---|---|---|---|
| Lista | `[1, 2, 2]` | sim | sim | a ordem importa e os dados mudam |
| Tupla | `(1, 2)` | sim | sim | o grupo de valores é fixo |
| Dicionário | `{"a": 1}` | ordem de chegada | chaves não | cada valor tem um nome |
| Conjunto | `{1, 2}` | não | não | só importa **se** o valor está lá |

Escolha o conjunto quando as perguntas forem "está ou não está?", "quantos diferentes?" ou "o que estes dois grupos têm em comum?".

## Erros comuns

Criar um conjunto vazio com `{}`. O resultado é um dicionário, e o `add()` não existe nele:

```python error=AttributeError
nomes = {}
nomes.add("Ana")
```

Contar com a ordem dos itens. Se a saída precisa de ordem, passe pelo `sorted()` antes de mostrar.

Usar `append()`. Esse método é das listas. No conjunto, é `add()`:

```python error=AttributeError
nomes = {"Ana"}
nomes.append("Beto")
```

Remover um item que não existe com `remove()`:

```python error=KeyError
nomes = {"Ana", "Beto"}
nomes.remove("Caio")
```

## Resumo

- Um conjunto guarda valores sem repetição e sem ordem: `{"Ana", "Beto"}`.
- Não existe índice. Para mostrar em ordem, use `sorted(conjunto)`, que devolve uma lista.
- `set(lista)` cria um conjunto a partir de uma lista e descarta os repetidos.
- `len(set(lista))` conta quantos valores diferentes a lista tem.
- `add()` acrescenta, `remove()` e `discard()` tiram, `in` confere se o valor está lá.
- O conjunto vazio é `set()`. As chaves `{}` criam um dicionário.
- `a | b` é a união, `a & b` é a interseção e `a - b` é a diferença.

:::exercise nomes-sem-repeticao
title: A lista de presença sem repetidos

O código inicial lê os nomes de uma lista de presença, em que algumas pessoas assinaram mais de uma vez, e guarda na lista `assinaturas`. Mostre os nomes sem repetição, em ordem alfabética, e quantas pessoas diferentes assinaram.

Para as entradas `5`, `Caio`, `Ana`, `Caio`, `Bia` e `Ana`, a saída é:

```output
['Ana', 'Bia', 'Caio']
Pessoas diferentes: 3
```

:::starter
```python
quantidade = int(input("Quantas assinaturas? "))

assinaturas = []
for i in range(quantidade):
    assinaturas.append(input("Nome: "))

# Tire os repetidos e mostre
```
:::hint
O comando `set()` transforma a lista em conjunto e descarta os nomes repetidos.
:::hint
Um conjunto não tem ordem. Para a ordem alfabética, passe o conjunto pelo `sorted()`, que devolve uma lista.
:::hint
Guarde `pessoas = sorted(set(assinaturas))`. Depois, `print(pessoas)` e `len(pessoas)`.
:::solution
```python
quantidade = int(input("Quantas assinaturas? "))

assinaturas = []
for i in range(quantidade):
    assinaturas.append(input("Nome: "))

pessoas = sorted(set(assinaturas))

print(pessoas)
print(f"Pessoas diferentes: {len(pessoas)}")
```
O `set(assinaturas)` cria um conjunto com os nomes da lista, e cada nome entra uma vez só, por mais que apareça. Como o conjunto não tem ordem, o `sorted()` organiza os nomes e devolve uma lista em ordem alfabética, que o `print()` mostra sempre do mesmo jeito. O `len()` dessa lista é a quantidade de pessoas diferentes.
:::test Cinco assinaturas, três pessoas
```input
5
Caio
Ana
Caio
Bia
Ana
```
```output
['Ana', 'Bia', 'Caio']
Pessoas diferentes: 3
```
:::test Ninguém repetiu
```input
2
Zeca
Lia
```
```output
['Lia', 'Zeca']
Pessoas diferentes: 2
```
:::test Todo mundo é a mesma pessoa
```input
4
Rita
Rita
Rita
Rita
```
```output
['Rita']
Pessoas diferentes: 1
```
:::end

:::exercise letras-diferentes
title: Quantas letras diferentes?

Leia uma palavra e mostre quantas letras diferentes ela tem. Maiúsculas e minúsculas contam como a mesma letra.

Para a entrada `banana`, que só usa as letras b, a e n, a saída é:

```output
Letras diferentes: 3
```

:::starter
```python
palavra = input("Palavra: ")

```
:::hint
O `set()` também aceita um texto: ele devolve o conjunto dos caracteres, sem repetição.
:::hint
Para `A` e `a` contarem como uma letra só, converta a palavra para minúsculas antes: `set(palavra.lower())`.
:::hint
A resposta é o tamanho do conjunto: `len(set(palavra.lower()))`.
:::solution
```python
palavra = input("Palavra: ")

letras = set(palavra.lower())
print(f"Letras diferentes: {len(letras)}")
```
O `set()` percorre o texto e guarda cada caractere uma única vez. Com a palavra em minúsculas, `A` e `a` viram o mesmo caractere e não são contados em dobro. O `len()` do conjunto é a resposta. Com lista e laço seriam necessários um `for`, um `if` com `not in` e um `append()`. O conjunto faz o mesmo em uma linha.
:::test banana
```input
banana
```
```output
Letras diferentes: 3
```
:::test Maiúsculas e minúsculas
```input
Arara
```
```output
Letras diferentes: 2
```
:::test Nenhuma letra repetida
```input
python
```
```output
Letras diferentes: 6
```
:::end

:::exercise amigos-em-comum
title: Amigos em comum

Leia duas linhas. A primeira tem os nomes dos amigos de uma pessoa, separados por espaço. A segunda tem os amigos de outra pessoa, no mesmo formato. Mostre os amigos que as duas têm em comum, em ordem alfabética, separados por vírgula e espaço. Se não houver nenhum, mostre `Nenhum amigo em comum`.

Para as entradas `Ana Beto Caio Duda` e `Duda Edu Beto`, a saída é:

```output
Em comum: Beto, Duda
```

:::starter
```python
linha1 = input("Amigos da primeira pessoa: ")
linha2 = input("Amigos da segunda pessoa: ")

```
:::hint
Transforme cada linha em conjunto: `split()` devolve a lista de nomes e `set()` faz o conjunto.
:::hint
Quem está nos dois conjuntos é a interseção: `amigos1 & amigos2`.
:::hint
Se a interseção tiver tamanho 0, mostre a frase de nenhum amigo. Senão, ordene com `sorted()` e junte os nomes com `", ".join(...)`.
:::solution
```python
linha1 = input("Amigos da primeira pessoa: ")
linha2 = input("Amigos da segunda pessoa: ")

amigos1 = set(linha1.split())
amigos2 = set(linha2.split())

em_comum = amigos1 & amigos2

if len(em_comum) == 0:
    print("Nenhum amigo em comum")
else:
    print("Em comum: " + ", ".join(sorted(em_comum)))
```
Cada linha vira uma lista com `split()` e depois um conjunto com `set()`. O operador `&` devolve um conjunto novo, só com os nomes que aparecem nos dois. Como o conjunto não tem ordem, o `sorted()` entrega uma lista em ordem alfabética, e o `join()` monta o texto com vírgulas. O teste do tamanho separa o caso em que não sobrou ninguém.
:::test Dois amigos em comum
```input
Ana Beto Caio Duda
Duda Edu Beto
```
```output
Em comum: Beto, Duda
```
:::test Nenhum em comum
```input
Ana Beto
Caio Duda
```
```output
Nenhum amigo em comum
```
:::test Um em comum
```input
Lia Rui Gil
Rui
```
```output
Em comum: Rui
```
:::test Todos em comum, em outra ordem
```input
Zeca Ivo
Ivo Zeca
```
```output
Em comum: Ivo, Zeca
```
:::end

:::exercise material-que-falta
title: O material que falta

O código inicial tem o conjunto com o material escolar pedido pela escola. Leia uma linha com os itens que o aluno já comprou, separados por espaço. Mostre, em ordem alfabética, cada item que ainda falta. Se não faltar nada, mostre `Material completo`.

Para a entrada `caderno cola`, a saída é:

```output
Falta: borracha
Falta: lápis
Falta: régua
```

:::starter
```python
pedido = {"caderno", "lápis", "borracha", "régua", "cola"}

comprados = input("Itens comprados: ")

```
:::hint
Transforme a linha digitada em um conjunto: `set(comprados.split())`.
:::hint
O que falta é o que está no pedido e não está nos comprados: a diferença `pedido - conjunto_dos_comprados`.
:::hint
Se a diferença estiver vazia (tamanho 0), mostre `Material completo`. Senão, percorra `sorted(faltam)` com `for` e mostre uma linha por item.
:::solution
```python
pedido = {"caderno", "lápis", "borracha", "régua", "cola"}

comprados = input("Itens comprados: ")

ja_tem = set(comprados.split())
faltam = pedido - ja_tem

if len(faltam) == 0:
    print("Material completo")
else:
    for item in sorted(faltam):
        print(f"Falta: {item}")
```
A diferença `pedido - ja_tem` devolve os itens do pedido que não aparecem entre os comprados. A ordem da subtração importa: ao contrário, o resultado seria o que o aluno comprou sem a escola pedir. Se ele comprou algo fora da lista, como uma mochila, isso não atrapalha, porque a diferença só olha os itens do pedido. O `sorted()` garante a ordem alfabética na hora de mostrar.
:::test Faltam três itens
```input
caderno cola
```
```output
Falta: borracha
Falta: lápis
Falta: régua
```
:::test Material completo
```input
cola régua borracha lápis caderno
```
```output
Material completo
```
:::test Comprou item fora da lista
```input
mochila lápis caderno borracha cola
```
```output
Falta: régua
```
:::end

:::quiz
? Quantos itens tem o conjunto `{1, 2, 2, 3, 3, 3}`?
- 6
+ 3
- 1
= O conjunto descarta os repetidos. Sobram os valores 1, 2 e 3.

? Por que `nomes[0]` dá erro quando `nomes` é um conjunto?
- Porque o conjunto começa a contar do 1
+ Porque o conjunto não tem ordem, então não tem posições
- Porque o conjunto está vazio
= Sem ordem não existe primeiro item. Para ter posições, transforme em lista com sorted().

? Com `a = {1, 2, 3}` e `b = {2, 3, 4}`, o que é `a & b`?
- `{1, 2, 3, 4}`
+ `{2, 3}`
- `{1}`
= O & é a interseção: só o que está nos dois conjuntos. A união seria a primeira opção, e a diferença `a - b` seria a terceira.

? Como se cria um conjunto vazio?
- `{}`
+ `set()`
- `[]`
= As chaves vazias criam um dicionário, e os colchetes criam uma lista. O conjunto vazio é set().
:::end
