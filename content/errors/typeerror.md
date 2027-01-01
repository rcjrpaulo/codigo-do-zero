---
title: "TypeError no Python: o que é e como resolver"
description: "TypeError aparece quando uma operação recebe um valor do tipo errado, como somar texto com número. Veja as mensagens mais comuns e como consertar cada uma."
error: TypeError
summary: "Uma operação recebeu um valor do tipo errado: somar texto com número, chamar algo que não é função ou esquecer um argumento."
order: 4
---

## O que é o TypeError

`TypeError` quer dizer **erro de tipo**. Todo valor no Python tem um tipo: número inteiro (`int`), número com casas decimais (`float`), texto (`str`), lista (`list`) e assim por diante. Cada operação só funciona com alguns tipos. Quando você pede uma operação que não combina com o tipo do valor, o Python para com um `TypeError`.

O exemplo clássico é somar um texto com um número. Para você, "Idade: " mais 20 parece óbvio. Para o Python, não: ele não sabe se deve fazer uma conta ou juntar textos, então prefere avisar.

## Como é a mensagem

```
Traceback (most recent call last):
  File "programa.py", line 2, in <module>
    print("Idade: " + idade)
          ~~~~~~~~~~^~~~~~~
TypeError: can only concatenate str (not "int") to str
```

O `TypeError` tem muitas mensagens diferentes. Estas são as que mais aparecem para quem está começando:

| Mensagem em inglês | Tradução |
|---|---|
| `can only concatenate str (not "int") to str` | só é possível juntar texto com texto (e não com `int`) |
| `unsupported operand type(s) for +: 'int' and 'str'` | o operador `+` não funciona entre `int` e `str` |
| `'>=' not supported between instances of 'str' and 'int'` | não dá para comparar um texto com um número usando `>=` |
| `'int' object is not callable` | um `int` não pode ser chamado como função |
| `'int' object is not iterable` | um `int` não pode ser percorrido |
| `'int' object is not subscriptable` | um `int` não aceita colchetes |
| `missing 1 required positional argument` | faltou 1 argumento obrigatório |

Nos nomes de tipo, `str` é texto, `int` é número inteiro, `float` é número com casas decimais e `NoneType` é o tipo do valor `None` ("nada").

## Causas mais comuns

### 1. Juntar texto com número usando +

Entre dois textos, o `+` junta. Entre dois números, o `+` soma. Entre um texto e um número, ele não faz nenhuma das duas coisas.

```python error=TypeError
idade = 20
print("Idade: " + idade)
```

Há três consertos. O mais prático é a f-string, que monta a frase sem você precisar converter nada:

```python
idade = 20
print(f"Idade: {idade}")
print("Idade:", idade)
print("Idade: " + str(idade))
```

### 2. Fazer conta com o que veio do input()

Tudo o que o `input()` devolve é texto, mesmo que a pessoa digite só números. A mensagem costuma ser `unsupported operand type(s)` (o operador não funciona com esses tipos) ou a de concatenação do caso anterior.

```python error=TypeError inputs=80
valor = input("Valor da conta: ")
print("Para cada um:", valor / 2)
```

O conserto é converter para número logo na leitura, com `int()` ou `float()`:

```python inputs=80
valor = float(input("Valor da conta: "))
print("Para cada um:", valor / 2)
```

Comparações sofrem do mesmo mal. `idade >= 18` com `idade` vinda direto do `input()` dá `'>=' not supported between instances of 'str' and 'int'`. A solução é a mesma: converter antes de comparar.

### 3. Chamar algo que não é função

Parênteses depois de um nome significam "execute esta função". Se o nome guarda um número ou um texto, a mensagem é `object is not callable` ("o objeto não pode ser chamado").

O jeito mais comum de cair nisso é criar uma variável com o nome de uma função do Python. A partir dali, o nome passa a guardar o seu valor, e a função original fica escondida:

```python error=TypeError
print = "Lista de presença"
print("Ana")
```

Na linha 2, `print` já não é a função de mostrar coisas na tela: é o texto "Lista de presença". Use outro nome para a variável:

```python
titulo = "Lista de presença"
print(titulo)
print("Ana")
```

O mesmo acontece com variáveis chamadas `input`, `len`, `sum`, `max`, `list` e `str`. Outro caso: na matemática do caderno, `2(3 + 1)` é uma multiplicação. No Python é preciso escrever o sinal: `2 * (3 + 1)`.

### 4. Usar um número como se fosse lista ou texto

O `for` percorre sequências: listas, textos, o resultado de `range()`. Um número sozinho não é sequência, e a mensagem é `'int' object is not iterable` ("um `int` não pode ser percorrido").

```python error=TypeError
for vez in 3:
    print("Bom dia!")
```

Para repetir um número certo de vezes, use `range()`:

```python
for vez in range(3):
    print("Bom dia!")
```

Com colchetes é parecido. Eles servem para pegar uma posição de uma lista ou de um texto. Em um número, a mensagem é `'int' object is not subscriptable` ("um `int` não aceita colchetes").

```python error=TypeError
cep = 20040002
print(cep[0])
```

Se você precisa das posições, guarde o valor como texto:

```python
cep = "20040002"
print(cep[0])
```

### 5. Número errado de argumentos em uma função

Argumentos são os valores passados entre os parênteses na chamada. Se a função espera um valor e não recebe nenhum, a mensagem é `missing 1 required positional argument` ("faltou 1 argumento obrigatório"), seguida do nome do parâmetro que ficou sem valor.

```python error=TypeError
def cumprimentar(nome):
    print("Olá,", nome)

cumprimentar()
```

```python
def cumprimentar(nome):
    print("Olá,", nome)

cumprimentar("Marina")
```

Quando sobram valores, a mensagem muda para algo como `takes 1 positional argument but 2 were given` ("aceita 1 argumento, mas recebeu 2").

### 6. Um None onde deveria haver um valor

Uma função sem `return` devolve `None`. Se você guarda esse resultado e tenta fazer conta com ele, aparece `NoneType` na mensagem.

```python error=TypeError
def calcular_total(preco, quantidade):
    print(preco * quantidade)

total = calcular_total(12, 3)
print(total + 5)
```

A função mostrou o resultado na tela, mas não devolveu nada. Troque o `print` de dentro dela por `return`:

```python
def calcular_total(preco, quantidade):
    return preco * quantidade

total = calcular_total(12, 3)
print(total + 5)
```

## Como resolver, passo a passo

1. Leia a última linha da mensagem e anote os tipos que aparecem nela (`str`, `int`, `NoneType`...).
2. Vá até a linha indicada e veja quais valores participam da operação.
3. Descubra o tipo de cada um colocando, na linha de cima, `print(type(variavel))`.
4. Algum valor veio do `input()`? Ele é texto. Converta com `int()` ou `float()`.
5. Quer montar uma frase com números? Use f-string ou separe por vírgula no `print`.
6. A mensagem fala em `callable`? Procure uma variável com nome de função (`print`, `input`, `len`, `sum`).
7. A mensagem fala em `NoneType`? Procure uma função sem `return` ou um método que altera a lista e não devolve nada, como `lista.sort()`.

## Como evitar

- Converta os números na hora da leitura: `idade = int(input("Idade: "))`.
- Monte frases com f-strings em vez de `+`.
- Não dê a variáveis o nome de funções do Python.
- Em caso de dúvida sobre o que uma variável guarda, mostre o tipo com `print(type(variavel))`.

## Para continuar

- [Tipos de dados: int, float, str e bool](/python/tipos-de-dados/) apresenta os tipos e a função `type()`.
- [Convertendo tipos: int(), float() e str()](/python/conversao-de-tipos/) e [Lendo números com input()](/python/input-com-numeros/) resolvem a causa mais comum deste erro.
- [f-strings: montando frases com variáveis](/python/f-strings/) mostra o jeito mais simples de misturar texto e número.
- O tipo está certo, mas o conteúdo não serve (como `int("abc")`)? Isso é [ValueError](/erros-do-python/valueerror/).
- O erro fala em `has no attribute`? Veja [AttributeError](/erros-do-python/attributeerror/).

:::faq
Q: Como resolver can only concatenate str (not "int") to str?
A: Você usou + entre um texto e um número. Troque por uma f-string, como f"Idade: {idade}", separe os valores por vírgula dentro do print, ou converta o número em texto com str(idade).

Q: Por que o que eu li com input() não funciona em contas?
A: Porque o input() sempre devolve texto, mesmo quando a pessoa digita 50. Para fazer contas ou comparações com o valor, converta na leitura: int(input()) para números inteiros ou float(input()) para números com casas decimais.

Q: O que significa 'int' object is not callable?
A: Significa que você colocou parênteses depois de algo que guarda um número, como se fosse uma função. Procure uma variável com nome de função (por exemplo, sum = 0 e depois sum(lista)) ou uma multiplicação sem o sinal, como 2(3 + 1).

Q: Qual é a diferença entre TypeError e ValueError?
A: No TypeError o tipo do valor não serve para a operação, como dividir um texto por 2. No ValueError o tipo está certo, mas o conteúdo não: int() aceita texto, só que o texto "abc" não pode virar número.
:::end
