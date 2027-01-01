---
title: Percorrendo dicionários
description: Passe por chaves, valores e pares de um dicionário com for, conte ocorrências e combine listas e dicionários para representar dados de verdade.
minutes: 30
status: complete
objectives:
  - Percorrer chaves, valores e pares com keys, values e items
  - Contar ocorrências com dicionário
  - Ordenar a saída pelas chaves
  - Trabalhar com lista de dicionários
---

## O for em um dicionário

Consultar uma chave por vez resolve muita coisa. Mas para mostrar a tabela de preços inteira, somar todo o estoque ou achar o aluno com a maior nota, é preciso passar por **todos** os pares. O `for` também faz isso.

Colocando o dicionário direto no `for`, a variável recebe as **chaves**, uma por volta:

```python
precos = {"pastel": 8.0, "tapioca": 12.0, "água": 3.0}

for produto in precos:
    print(produto)
```

Com a chave em mãos, o valor está a uma consulta de distância:

```python
precos = {"pastel": 8.0, "tapioca": 12.0, "água": 3.0}

for produto in precos:
    print(f"{produto}: R$ {precos[produto]:.2f}")
```

Os pares aparecem na ordem em que foram colocados no dicionário.

## items(): chave e valor juntos

Consultar `precos[produto]` a cada volta funciona, mas existe um jeito mais direto. O método `items()` entrega os pares prontos, e o `for` desempacota cada um em duas variáveis, como você fez com as listas de tuplas:

```python
precos = {"pastel": 8.0, "tapioca": 12.0, "água": 3.0}

for produto, preco in precos.items():
    print(f"{produto}: R$ {preco:.2f}")
```

A primeira variável recebe a chave e a segunda recebe o valor. É a forma mais usada de percorrer um dicionário.

## values(): só os valores

Quando as chaves não interessam, o método `values()` entrega só os valores. Ele combina com os comandos que você usou nas listas:

```python
estoque = {"caneta": 15, "caderno": 4, "régua": 9}

for quantidade in estoque.values():
    print(quantidade)

print(sum(estoque.values()))
print(max(estoque.values()))
```

Existe também o `keys()`, que entrega só as chaves. Como o `for` direto no dicionário já faz isso, ele aparece menos.

| Você escreve | A cada volta, recebe |
|---|---|
| `for chave in dicionario:` | uma chave |
| `for valor in dicionario.values():` | um valor |
| `for chave, valor in dicionario.items():` | a chave e o valor |

## Mostrando em ordem

O dicionário guarda os pares na ordem de chegada. Para mostrar em ordem alfabética das chaves, percorra `sorted(dicionario)`, que devolve uma lista com as chaves ordenadas:

```python
telefones = {"Rita": "98888-1111", "Ana": "97777-2222", "Joca": "96666-3333"}

for nome in sorted(telefones):
    print(f"{nome}: {telefones[nome]}")
```

O dicionário não muda. Só a ordem do passeio é que muda.

## Contando ocorrências

Este é um dos usos mais importantes de um dicionário: contar **quantas vezes cada coisa aparece**. Em uma votação para a cor do uniforme, não dá para criar um contador para cada cor, porque você nem sabe quais cores virão. O dicionário cria os contadores conforme eles aparecem: a chave é a cor e o valor é a contagem.

```python
votos = ["azul", "verde", "azul", "preto", "azul", "verde"]

contagem = {}
for voto in votos:
    if voto in contagem:
        contagem[voto] += 1
    else:
        contagem[voto] = 1

print(contagem)
```

Para cada voto existem duas situações:

- A cor **já está** no dicionário: soma 1 ao contador dela.
- A cor apareceu **pela primeira vez**: cria a chave, valendo 1.

O método `get()` junta as duas situações em uma linha. `contagem.get(voto, 0)` devolve a contagem atual ou, se a cor ainda não existe, o valor reserva 0. Somando 1 e guardando de volta, a conta dá certo nos dois casos:

```python
votos = ["azul", "verde", "azul", "preto", "azul", "verde"]

contagem = {}
for voto in votos:
    contagem[voto] = contagem.get(voto, 0) + 1

for cor, total in contagem.items():
    print(f"{cor}: {total}")
```

As duas versões fazem a mesma coisa. Use a que você entende melhor.

## Quem tem o maior valor?

O `max(dicionario.values())` diz qual é o maior valor, mas não diz **de quem** ele é. Para ter a chave junto, vale o padrão do campeão, guardando duas informações:

```python
pontos = {"Ana": 42, "Beto": 57, "Caio": 51}

campeao = ""
maior = -1

for nome, total in pontos.items():
    if total > maior:
        maior = total
        campeao = nome

print(f"{campeao} venceu com {maior} pontos.")
```

Aqui o `maior` começou em `-1` porque pontos nunca são negativos, e qualquer valor de verdade vence. Quando os valores podem ser negativos, comece com o valor do primeiro par.

## Lista de dicionários

Um dicionário descreve bem **uma** coisa: um aluno, um produto, um contato. Para guardar **várias** coisas do mesmo tipo, coloque os dicionários dentro de uma lista. É o formato de dados mais comum que existe em programas de verdade.

```python
alunos = [
    {"nome": "Ana", "nota": 8.5},
    {"nome": "Beto", "nota": 6.0},
    {"nome": "Caio", "nota": 9.0},
]

print(alunos[0])
print(alunos[0]["nome"])
print(len(alunos))
```

`alunos[0]` é o primeiro dicionário. `alunos[0]["nome"]` é o valor da chave `nome` dentro dele: primeiro a posição na lista, depois a chave.

Para percorrer, o `for` entrega um dicionário por volta:

```python
alunos = [
    {"nome": "Ana", "nota": 8.5},
    {"nome": "Beto", "nota": 6.0},
    {"nome": "Caio", "nota": 9.0},
]

for aluno in alunos:
    if aluno["nota"] >= 7:
        print(f"{aluno['nome']} passou com nota {aluno['nota']}")
```

Para acrescentar um aluno, monte o dicionário e use `append()`, como em qualquer lista.

## Erros comuns

Esquecer o `items()` e usar duas variáveis. Sem ele, o `for` entrega só a chave, e o Python tenta repartir o texto da chave nas duas variáveis:

```python error=ValueError
precos = {"pastel": 8.0, "tapioca": 12.0}

for produto, preco in precos:
    print(produto, preco)
```

Usar a chave direto na lista de dicionários. A lista só entende posição. A chave pertence a cada dicionário de dentro:

```python error=TypeError
alunos = [{"nome": "Ana", "nota": 8.5}, {"nome": "Beto", "nota": 6.0}]

print(alunos["nome"])
```

Adicionar ou remover pares do dicionário que está sendo percorrido. O Python não permite e para com `RuntimeError`:

```python error=RuntimeError
estoque = {"caneta": 15, "régua": 0, "caderno": 4}

for produto in estoque:
    if estoque[produto] == 0:
        del estoque[produto]
```

A saída é a mesma das listas: anote em uma lista separada o que deve sair e remova depois do laço, ou monte um dicionário novo só com o que deve ficar.

## Resumo

- `for chave in dicionario:` percorre as chaves, na ordem em que foram guardadas.
- `for chave, valor in dicionario.items():` entrega a chave e o valor juntos.
- `dicionario.values()` entrega só os valores. Funciona com `sum()`, `min()` e `max()`.
- `for chave in sorted(dicionario):` percorre as chaves em ordem alfabética.
- Para contar ocorrências: `contagem[item] = contagem.get(item, 0) + 1`.
- Uma lista de dicionários guarda vários registros: `alunos[0]["nome"]`.

:::exercise mostrar-cardapio
title: O cardápio do dia

O código inicial lê os produtos de uma lanchonete e os preços, e guarda tudo no dicionário `cardapio`. Mostre cada produto com o preço, com duas casas decimais, na ordem em que foram cadastrados. No fim, mostre o preço do produto mais caro.

Para as entradas `3`, `coxinha`, `7`, `suco`, `6.5`, `bolo` e `9`, a saída é:

```output
coxinha: R$ 7.00
suco: R$ 6.50
bolo: R$ 9.00
Mais caro: R$ 9.00
```

:::starter
```python
quantidade = int(input("Quantos produtos? "))

cardapio = {}
for i in range(quantidade):
    produto = input("Produto: ")
    cardapio[produto] = float(input("Preço: "))

# Mostre o cardápio a partir daqui
```
:::hint
Para ter o produto e o preço a cada volta, percorra `cardapio.items()` com duas variáveis no `for`.
:::hint
O laço é `for produto, preco in cardapio.items():`, com a f-string `f"{produto}: R$ {preco:.2f}"` dentro.
:::hint
O maior preço sai dos valores do dicionário: `max(cardapio.values())`.
:::solution
```python
quantidade = int(input("Quantos produtos? "))

cardapio = {}
for i in range(quantidade):
    produto = input("Produto: ")
    cardapio[produto] = float(input("Preço: "))

for produto, preco in cardapio.items():
    print(f"{produto}: R$ {preco:.2f}")

mais_caro = max(cardapio.values())
print(f"Mais caro: R$ {mais_caro:.2f}")
```
O `items()` entrega cada par do dicionário, e o `for` reparte em chave (`produto`) e valor (`preco`). A ordem é a do cadastro, porque o dicionário guarda os pares na ordem de chegada. Para o maior preço as chaves não interessam, então o `max()` trabalha só com `cardapio.values()`.
:::test Três produtos
```input
3
coxinha
7
suco
6.5
bolo
9
```
```output
coxinha: R$ 7.00
suco: R$ 6.50
bolo: R$ 9.00
Mais caro: R$ 9.00
```
:::test Um produto
```input
1
café
4.5
```
```output
café: R$ 4.50
Mais caro: R$ 4.50
```
:::test O mais caro vem primeiro
```input
2
torta
15.9
água
3
```
```output
torta: R$ 15.90
água: R$ 3.00
Mais caro: R$ 15.90
```
:::end

:::exercise contar-as-palavras
title: Quantas vezes cada palavra aparece?

Leia uma frase, sem pontuação. Conte quantas vezes cada palavra aparece, sem diferenciar maiúsculas de minúsculas, e mostre o resultado em **ordem alfabética**, com as palavras em minúsculas.

Para a entrada `o tempo perguntou ao tempo quanto tempo o tempo tem`, a saída é:

```output
ao: 1
o: 2
perguntou: 1
quanto: 1
tem: 1
tempo: 4
```

:::starter
```python
frase = input("Frase: ")

```
:::hint
Primeiro transforme a frase em uma lista de palavras em minúsculas: `frase.lower().split()`.
:::hint
Crie um dicionário vazio e percorra as palavras. Para cada uma: `contagem[palavra] = contagem.get(palavra, 0) + 1`.
:::hint
Para mostrar em ordem alfabética, percorra as chaves ordenadas: `for palavra in sorted(contagem):`, e consulte `contagem[palavra]` dentro do laço.
:::solution
```python
frase = input("Frase: ")

contagem = {}
for palavra in frase.lower().split():
    contagem[palavra] = contagem.get(palavra, 0) + 1

for palavra in sorted(contagem):
    print(f"{palavra}: {contagem[palavra]}")
```
O programa tem duas partes. A primeira conta: cada palavra da frase vira uma chave, e o `get()` com reserva 0 faz a contagem começar em 1 na primeira aparição e crescer nas seguintes. O `lower()` antes do `split()` faz `Tempo` e `tempo` caírem na mesma chave. A segunda parte mostra: `sorted(contagem)` devolve as chaves em ordem alfabética, e cada uma é usada para consultar o seu total.
:::test O tempo perguntou ao tempo
```input
o tempo perguntou ao tempo quanto tempo o tempo tem
```
```output
ao: 1
o: 2
perguntou: 1
quanto: 1
tem: 1
tempo: 4
```
:::test Maiúsculas e minúsculas misturadas
```input
Sim sim NÃO sim não
```
```output
não: 2
sim: 3
```
:::test Uma palavra só
```input
gol
```
```output
gol: 1
```
:::end

:::exercise maior-nota
title: Quem tirou a maior nota?

O código inicial lê os nomes dos alunos e as notas de uma prova, e guarda no dicionário `notas`, que tem pelo menos um aluno. As notas vão de 0 a 10. Mostre o nome de quem tirou a maior nota e a nota, com uma casa decimal. Em caso de empate, vale quem foi cadastrado primeiro.

Para as entradas `3`, `Ana`, `7.5`, `Bia`, `9.5`, `Caio` e `8`, a saída é:

```output
Maior nota: Bia (9.5)
```

:::starter
```python
quantidade = int(input("Quantos alunos? "))

notas = {}
for i in range(quantidade):
    nome = input("Nome: ")
    notas[nome] = float(input("Nota: "))

# Descubra quem tirou a maior nota
```
:::hint
É o padrão do campeão, com duas variáveis: o nome do melhor aluno até agora e a nota dele.
:::hint
Como nenhuma nota é negativa, comece com `maior = -1` e `melhor = ""`. Percorra com `for nome, nota in notas.items():`.
:::hint
Dentro do laço, se `nota > maior`, atualize as duas variáveis. No fim: `print(f"Maior nota: {melhor} ({maior:.1f})")`.
:::solution
```python
quantidade = int(input("Quantos alunos? "))

notas = {}
for i in range(quantidade):
    nome = input("Nome: ")
    notas[nome] = float(input("Nota: "))

melhor = ""
maior = -1

for nome, nota in notas.items():
    if nota > maior:
        maior = nota
        melhor = nome

print(f"Maior nota: {melhor} ({maior:.1f})")
```
O laço passa por cada par de nome e nota. Quando encontra uma nota maior que a campeã, guarda a nota **e** o nome de quem tirou. O valor inicial `-1` perde para qualquer nota de 0 a 10, então o primeiro aluno sempre assume a liderança. O `>` (e não `>=`) faz o empate ficar com quem veio antes. O `max(notas.values())` daria a nota, mas não o nome.
:::test Bia tirou a maior
```input
3
Ana
7.5
Bia
9.5
Caio
8
```
```output
Maior nota: Bia (9.5)
```
:::test Empate fica com o primeiro
```input
3
Davi
6
Edu
8
Fabi
8
```
```output
Maior nota: Edu (8.0)
```
:::test Um aluno, nota zero
```input
1
Gil
0
```
```output
Maior nota: Gil (0.0)
```
:::end

:::exercise total-do-carrinho
title: O total do carrinho

O código inicial lê os itens de um carrinho de compras e guarda na lista `carrinho`. Cada item é um dicionário com as chaves `nome`, `preco` e `quantidade`. Mostre uma linha para cada item, com o subtotal (preço vezes quantidade), e no fim o total da compra. Valores com duas casas decimais.

Para as entradas `2`, `arroz`, `6.5`, `2`, `café`, `18`, `1`, a saída é:

```output
2 x arroz: R$ 13.00
1 x café: R$ 18.00
Total: R$ 31.00
```

:::starter
```python
itens = int(input("Quantos itens? "))

carrinho = []
for i in range(itens):
    nome = input("Produto: ")
    preco = float(input("Preço: "))
    quantidade = int(input("Quantidade: "))
    carrinho.append({"nome": nome, "preco": preco, "quantidade": quantidade})

# Mostre os subtotais e o total
```
:::hint
Percorra a lista com `for item in carrinho:`. A cada volta, `item` é um dicionário.
:::hint
O subtotal de um item é `item["preco"] * item["quantidade"]`. Some os subtotais em um acumulador criado antes do laço.
:::hint
A linha de cada item: `print(f"{item['quantidade']} x {item['nome']}: R$ {subtotal:.2f}")`. O total aparece depois do laço.
:::solution
```python
itens = int(input("Quantos itens? "))

carrinho = []
for i in range(itens):
    nome = input("Produto: ")
    preco = float(input("Preço: "))
    quantidade = int(input("Quantidade: "))
    carrinho.append({"nome": nome, "preco": preco, "quantidade": quantidade})

total = 0
for item in carrinho:
    subtotal = item["preco"] * item["quantidade"]
    print(f"{item['quantidade']} x {item['nome']}: R$ {subtotal:.2f}")
    total += subtotal

print(f"Total: R$ {total:.2f}")
```
A lista guarda os itens e cada dicionário descreve um item. O `for` entrega um dicionário por volta, e as chaves dão acesso a cada dado pelo nome: fica claro o que é preço e o que é quantidade, sem depender de posição. O subtotal é calculado, mostrado e somado ao acumulador `total`, que só é mostrado depois do laço. Com o carrinho vazio, o laço não roda e o total é `0.00`.
:::test Arroz e café
```input
2
arroz
6.5
2
café
18
1
```
```output
2 x arroz: R$ 13.00
1 x café: R$ 18.00
Total: R$ 31.00
```
:::test Um item, várias unidades
```input
1
sabonete
2.25
4
```
```output
4 x sabonete: R$ 9.00
Total: R$ 9.00
```
:::test Carrinho vazio
```input
0
```
```output
Total: R$ 0.00
```
:::end

:::quiz
? Em `for x in precos:`, sendo `precos` um dicionário, o que `x` recebe a cada volta?
+ Uma chave
- Um valor
- Um par de chave e valor
= O for direto no dicionário percorre as chaves. Para os valores, use values(). Para os pares, items().

? Qual laço entrega a chave e o valor juntos?
- `for chave, valor in precos:`
+ `for chave, valor in precos.items():`
- `for chave, valor in precos.values():`
= O items() entrega cada par, e as duas variáveis do for recebem a chave e o valor.

? Na contagem de ocorrências, por que usar `contagem.get(item, 0) + 1`?
- Porque o get é mais rápido que os colchetes
+ Porque, na primeira vez em que o item aparece, a chave ainda não existe e o get devolve 0
- Porque o get apaga a chave antiga
= Com colchetes, a primeira aparição daria KeyError. O get devolve o valor reserva 0, e a contagem começa em 1.

? Com `alunos = [{"nome": "Ana"}, {"nome": "Beto"}]`, como se pega o texto Beto?
- `alunos["nome"][1]`
+ `alunos[1]["nome"]`
- `alunos["Beto"]`
= Primeiro a posição na lista (índice 1, o segundo dicionário), depois a chave dentro dele.
:::end
