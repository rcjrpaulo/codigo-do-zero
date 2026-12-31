---
titulo: Tuplas
descricao: Conheça as tuplas, as sequências que não mudam. Saiba quando usar no lugar da lista, como desempacotar valores em variáveis e como trocar dois valores em uma linha.
minutos: 20
status: completo
objetivos:
  - Criar tuplas e acessar itens
  - Entender a diferença entre tupla e lista
  - Desempacotar uma tupla em variáveis
  - Trocar valores de variáveis em uma linha
---

## Uma sequência que não muda

A **tupla** é parente próxima da lista: também guarda vários valores em ordem, debaixo de um nome só. A diferença está em uma palavra que você conheceu nos textos: a tupla é **imutável**. Depois de criada, ninguém acrescenta, tira ou troca um item.

Uma tupla se escreve com **parênteses** no lugar dos colchetes:

```python
ponto = (3, 5)
data = (25, 12, 2024)

print(ponto)
print(type(ponto))
print(len(data))
```

Para **ler**, tudo funciona como nas listas: índice a partir do zero, índice negativo, fatia, `len()`, `in` e `for`.

```python
data = (25, 12, 2024)

print(data[0])
print(data[-1])
print(data[:2])
print(12 in data)

for parte in data:
    print(parte)
```

Repare que o acesso continua com **colchetes**: `data[0]`. Os parênteses só aparecem na criação.

## O que a tupla não deixa fazer

Qualquer tentativa de alterar dá erro:

```python erro=TypeError
ponto = (3, 5)
ponto[0] = 10
```

E os métodos que mudam listas não existem nas tuplas:

```python erro=AttributeError
ponto = (3, 5)
ponto.append(8)
```

## Para que serve uma coisa que não muda?

Parece uma lista piorada, mas a trava é justamente a utilidade. Use tupla quando os valores **formam um conjunto fixo**, em que cada posição tem um significado:

- uma coordenada: `(x, y)`;
- uma data: `(dia, mes, ano)`;
- uma cor: `(vermelho, verde, azul)`;
- um produto e o preço dele: `("pastel", 8.0)`.

Não faz sentido dar `append()` em uma data, nem ordenar uma coordenada. Com a tupla, se alguma parte do programa tentar, o Python avisa na hora, em vez de deixar o dado estragado passar.

| | Lista | Tupla |
|---|---|---|
| Escrita | `[1, 2, 3]` | `(1, 2, 3)` |
| Pode mudar? | sim | não |
| Uso típico | coleção que cresce e encolhe: compras, notas, fila | registro fixo: coordenada, data, par de valores |

Na dúvida, use lista. A tupla aparece sozinha quando o dado pede.

## Desempacotando

Esta é a parte mais útil da aula. Em vez de pegar os itens um por um, pelo índice, você pode distribuir todos em variáveis de uma vez só:

```python
ponto = (3, 5)

x, y = ponto

print(x)
print(y)
```

Isso se chama **desempacotar**. Do lado esquerdo do `=` ficam as variáveis, separadas por vírgula. Do lado direito, a tupla. O primeiro item vai para a primeira variável, o segundo para a segunda, e assim por diante.

```python
aluna = ("Lia", 14, "Recife")

nome, idade, cidade = aluna

print(f"{nome} tem {idade} anos e mora em {cidade}.")
```

Compare com `aluna[0]`, `aluna[1]` e `aluna[2]`: os nomes dizem o que cada valor é.

A quantidade de variáveis precisa ser **igual** à quantidade de itens. Sobrando ou faltando, o resultado é `ValueError`:

```python erro=ValueError
aluna = ("Lia", 14, "Recife")
nome, idade = aluna
```

## Trocando dois valores

Como trocar o conteúdo de duas variáveis? O jeito tradicional precisa de uma terceira, para não perder um dos valores no caminho:

```python
a = "suco"
b = "café"

temporaria = a
a = b
b = temporaria

print(a, b)
```

Com tuplas, o Python faz em uma linha:

```python
a = "suco"
b = "café"

a, b = b, a

print(a, b)
```

Do lado direito, `b, a` monta uma tupla com os valores atuais, na ordem trocada. Do lado esquerdo, ela é desempacotada em `a` e `b`. Como a tupla é montada **antes** de qualquer variável mudar, nenhum valor se perde.

> [!nota] Quem faz a tupla é a **vírgula**, e não os parênteses. `ponto = 3, 5` cria a mesma tupla que `ponto = (3, 5)`. Os parênteses são um costume, para deixar claro onde ela começa e termina.

## Lista de tuplas

Tuplas combinam muito bem com listas: a lista guarda a coleção, e cada item é um pequeno registro fixo. Um cardápio, por exemplo:

```python
cardapio = [("Pastel", 8.0), ("Caldo de cana", 6.5), ("Tapioca", 12.0)]

print(cardapio[0])
print(cardapio[0][1])
```

`cardapio[0]` é a primeira tupla. `cardapio[0][1]` é o item de índice 1 dessa tupla: o preço do pastel.

Mas o melhor é desempacotar direto no `for`, com duas variáveis:

```python
cardapio = [("Pastel", 8.0), ("Caldo de cana", 6.5), ("Tapioca", 12.0)]

for produto, preco in cardapio:
    print(f"{produto}: R$ {preco:.2f}")
```

A cada volta, o `for` pega uma tupla da lista e já distribui os dois valores nas variáveis `produto` e `preco`.

Você já fez isso sem saber. O `enumerate()` entrega tuplas de posição e item, e o `for numero, nome in enumerate(nomes)` desempacota cada uma:

```python
nomes = ["Ana", "Beto"]

for par in enumerate(nomes, start=1):
    print(par)
```

## A tupla de um item só

Uma pegadinha de escrita. Parênteses em volta de um valor só **não** criam uma tupla: são parênteses comuns, como os de uma conta. Para uma tupla de um item, é preciso uma vírgula no fim:

```python
nao_e_tupla = (5)
tupla = (5,)

print(type(nao_e_tupla))
print(type(tupla))
```

## Erros comuns

Tentar alterar a tupla. Se o dado precisa mudar, o tipo certo é a lista. Ou então monte uma tupla nova e guarde na variável:

```python
ponto = (3, 5)
ponto = (10, ponto[1])
print(ponto)
```

Desempacotar com a quantidade errada de variáveis:

```python erro=ValueError
x, y, z = (3, 5)
```

Usar parênteses para acessar. O acesso é sempre com colchetes:

```python erro=TypeError
ponto = (3, 5)
print(ponto(0))
```

## Resumo

- Tupla é uma sequência imutável, escrita com parênteses: `ponto = (3, 5)`.
- Ler é igual à lista: `ponto[0]`, fatias, `len()`, `in`, `for`.
- Alterar dá `TypeError`. Tuplas não têm `append()`, `remove()` nem `sort()`.
- Use tupla para um grupo fixo de valores em que cada posição tem um significado.
- Desempacotar: `x, y = ponto`. A quantidade de variáveis deve ser igual à de itens.
- `a, b = b, a` troca os valores de duas variáveis.
- `for produto, preco in lista_de_tuplas:` desempacota cada tupla da lista.
- Tupla de um item precisa da vírgula: `(5,)`.

:::exercicio coordenada
titulo: A coordenada no mapa

Em um jogo de caça ao tesouro, cada lugar do mapa tem uma coordenada com dois números inteiros. Leia o valor de `x` e, depois, o de `y`. Guarde os dois em uma **tupla** chamada `ponto` e mostre a tupla e cada valor, pegando os valores da tupla.

Para as entradas `3` e `5`, a saída é:

```saida
Ponto: (3, 5)
x: 3
y: 5
```

O teste também confere se `ponto` é uma tupla.

:::inicial
```python
x_lido = int(input("x: "))
y_lido = int(input("y: "))

# Crie a tupla ponto e mostre os valores
```
:::dica
A tupla se cria com parênteses e vírgula: `ponto = (x_lido, y_lido)`.
:::dica
Dentro de uma f-string, `{ponto}` mostra a tupla inteira, com os parênteses.
:::dica
Os valores saem pelo índice, com colchetes: `ponto[0]` e `ponto[1]`.
:::solucao
```python
x_lido = int(input("x: "))
y_lido = int(input("y: "))

ponto = (x_lido, y_lido)

print(f"Ponto: {ponto}")
print(f"x: {ponto[0]}")
print(f"y: {ponto[1]}")
```
Os dois números lidos foram reunidos em uma tupla, que passa a representar o lugar no mapa como uma coisa só. Ao mostrar a tupla inteira, o Python escreve os parênteses e a vírgula. Para cada valor, o acesso é pelo índice, igual ao das listas. Uma coordenada é um bom caso para tupla: são sempre dois valores, cada posição tem o seu significado e não faz sentido acrescentar um terceiro.
:::teste Ponto (3, 5)
```entrada
3
5
```
```saida
Ponto: (3, 5)
x: 3
y: 5
```
```chamada
ponto
```
```esperado
(3, 5)
```
:::teste Ponto com zero e negativo
```entrada
0
-7
```
```saida
Ponto: (0, -7)
x: 0
y: -7
```
```chamada
ponto
```
```esperado
(0, -7)
```
:::fim

:::exercicio ficha-desempacotada
titulo: Desempacote a ficha

O código inicial lê o nome, a idade e a cidade de uma pessoa e guarda os três em uma tupla chamada `ficha`. Desempacote a tupla em três variáveis e mostre uma frase com elas.

Para as entradas `Lia`, `14` e `Recife`, a saída é:

```saida
Lia tem 14 anos e mora em Recife.
```

:::inicial
```python
ficha = (input("Nome: "), int(input("Idade: ")), input("Cidade: "))

# Desempacote a ficha e mostre a frase
```
:::dica
Desempacotar é colocar as variáveis do lado esquerdo do `=`, separadas por vírgula, e a tupla do lado direito.
:::dica
A tupla tem três itens, então são três variáveis, na mesma ordem: `nome, idade, cidade = ficha`.
:::dica
Depois é só usar as três variáveis em uma f-string.
:::solucao
```python
ficha = (input("Nome: "), int(input("Idade: ")), input("Cidade: "))

nome, idade, cidade = ficha

print(f"{nome} tem {idade} anos e mora em {cidade}.")
```
A linha `nome, idade, cidade = ficha` distribui os três itens da tupla nas três variáveis, pela ordem. Daria para escrever a frase com `ficha[0]`, `ficha[1]` e `ficha[2]`, mas com os nomes fica claro o que cada valor significa. A quantidade de variáveis tem de bater com a de itens: com duas ou com quatro, o Python pararia com `ValueError`.
:::teste Lia, de Recife
```entrada
Lia
14
Recife
```
```saida
Lia tem 14 anos e mora em Recife.
```
:::teste Seu Jorge, de Belém
```entrada
Jorge
67
Belém
```
```saida
Jorge tem 67 anos e mora em Belém.
```
:::fim

:::exercicio troca-de-lado
titulo: Troca de lado

No intervalo de um jogo, os times trocam de lado do campo. Leia o nome do time que está na esquerda e, depois, o do time que está na direita. Troque os valores das variáveis `esquerda` e `direita` usando desempacotamento e mostre como o campo ficou.

Para as entradas `Vermelho` e `Azul`, a saída é:

```saida
Esquerda: Azul
Direita: Vermelho
```

O teste também confere se os valores das duas variáveis foram mesmo trocados.

:::inicial
```python
esquerda = input("Time da esquerda: ")
direita = input("Time da direita: ")

# Troque os valores das duas variáveis

print(f"Esquerda: {esquerda}")
print(f"Direita: {direita}")
```
:::dica
A troca em uma linha tem as duas variáveis dos dois lados do `=`, em ordens diferentes.
:::dica
A linha é `esquerda, direita = direita, esquerda`. Ela vai antes dos `print()`.
:::solucao
```python
esquerda = input("Time da esquerda: ")
direita = input("Time da direita: ")

esquerda, direita = direita, esquerda

print(f"Esquerda: {esquerda}")
print(f"Direita: {direita}")
```
O lado direito do `=` é resolvido primeiro: `direita, esquerda` monta uma tupla com os dois valores atuais, já na ordem trocada. Só depois essa tupla é desempacotada nas variáveis do lado esquerdo. Por isso nenhum valor se perde e não é preciso uma terceira variável. Fazer a troca em duas linhas separadas (`esquerda = direita` e depois `direita = esquerda`) deixaria as duas variáveis com o mesmo time.
:::teste Vermelho e Azul
```entrada
Vermelho
Azul
```
```saida
Esquerda: Azul
Direita: Vermelho
```
```chamada
(esquerda, direita)
```
```esperado
("Azul", "Vermelho")
```
:::teste Leões e Tigres
```entrada
Leões
Tigres
```
```saida
Esquerda: Tigres
Direita: Leões
```
```chamada
(esquerda, direita)
```
```esperado
("Tigres", "Leões")
```
:::fim

:::exercicio o-que-da-para-comprar
titulo: O que dá para comprar?

O código inicial tem o cardápio de uma barraca de feira: uma lista de tuplas, cada uma com o nome do produto e o preço. Leia quanto dinheiro a pessoa tem e mostre só os produtos que custam até esse valor, na ordem do cardápio, com o preço com duas casas. No fim, mostre quantas opções existem.

Para a entrada `10`, a saída é:

```saida
Pastel: R$ 8.00
Caldo de cana: R$ 6.50
Água: R$ 3.00
Opções: 3
```

:::inicial
```python
cardapio = [("Pastel", 8.0), ("Caldo de cana", 6.5), ("Tapioca", 12.0), ("Açaí", 18.0), ("Água", 3.0)]

dinheiro = float(input("Quanto você tem? "))

```
:::dica
Percorra a lista desempacotando cada tupla: `for produto, preco in cardapio:`.
:::dica
Dentro do laço, um `if preco <= dinheiro:` decide se o produto aparece.
:::dica
Para contar as opções, crie um contador antes do laço e some 1 dentro do `if`. A linha `Opções: ...` fica depois do laço.
:::solucao
```python
cardapio = [("Pastel", 8.0), ("Caldo de cana", 6.5), ("Tapioca", 12.0), ("Açaí", 18.0), ("Água", 3.0)]

dinheiro = float(input("Quanto você tem? "))

opcoes = 0
for produto, preco in cardapio:
    if preco <= dinheiro:
        print(f"{produto}: R$ {preco:.2f}")
        opcoes += 1

print(f"Opções: {opcoes}")
```
O `for produto, preco in cardapio` pega uma tupla por volta e já separa nome e preço em duas variáveis. O `if` deixa passar os produtos que cabem no bolso, e o `<=` inclui quem custa exatamente o valor que a pessoa tem. O contador segue o padrão de sempre. Se nada couber no bolso, o laço não mostra nenhum produto e a saída é só `Opções: 0`.
:::teste Com 10 reais
```entrada
10
```
```saida
Pastel: R$ 8.00
Caldo de cana: R$ 6.50
Água: R$ 3.00
Opções: 3
```
:::teste Com 2 reais
```entrada
2
```
```saida
Opções: 0
```
:::teste Com 18 reais dá para tudo
```entrada
18
```
```saida
Pastel: R$ 8.00
Caldo de cana: R$ 6.50
Tapioca: R$ 12.00
Açaí: R$ 18.00
Água: R$ 3.00
Opções: 5
```
:::teste Com 6.50, o valor exato do caldo
```entrada
6.5
```
```saida
Caldo de cana: R$ 6.50
Água: R$ 3.00
Opções: 2
```
:::fim

:::quiz
? Qual é a principal diferença entre uma lista e uma tupla?
- A tupla só guarda números
+ A tupla não pode ser alterada depois de criada
- A tupla não tem índices
= A tupla é imutável: não dá para acrescentar, tirar nem trocar itens. Ler funciona igual à lista.

? Depois de `a, b = (10, 20)`, quanto vale `b`?
- 10
+ 20
- `(10, 20)`
= O desempacotamento distribui os itens pela ordem: o primeiro vai para a, o segundo para b.

? O que a linha `x, y = y, x` faz?
- Deixa x e y com o mesmo valor
+ Troca os valores de x e y
- Dá erro, porque x aparece dos dois lados
= O lado direito monta uma tupla com os valores atuais, e o lado esquerdo desempacota na ordem trocada.

? Qual destas linhas cria uma tupla de um item só?
- `t = (7)`
+ `t = (7,)`
- `t = [7]`
= Sem a vírgula, os parênteses são só parênteses e t vira o número 7. A terceira opção cria uma lista.
:::fim
