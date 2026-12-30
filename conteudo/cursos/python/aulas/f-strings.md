---
titulo: "f-strings: montando frases com variáveis"
descricao: Monte frases com variáveis de um jeito simples e legível usando f-strings, e coloque valores e contas dentro do texto com chaves.
minutos: 25
status: completo
objetivos:
  - Criar uma f-string com a letra f antes das aspas
  - Colocar variáveis e contas dentro de chaves
  - Comparar f-string com vírgula e com concatenação
  - Evitar os erros comuns de quem começa a usar f-string
---

## Três jeitos de montar a mesma frase

Você já sabe dois jeitos de mostrar texto misturado com variáveis. Esta aula apresenta o terceiro, que é o preferido de quem programa em Python. Compare os três:

```python
nome = "Lia"
idade = 14

print("Meu nome é", nome, "e tenho", idade, "anos.")
print("Meu nome é " + nome + " e tenho " + str(idade) + " anos.")
print(f"Meu nome é {nome} e tenho {idade} anos.")
```

As três linhas mostram a mesma frase, mas dão trabalhos diferentes:

- Com **vírgulas**, é fácil, mas o `print()` coloca espaços por conta própria.
- Com **`+`**, você controla os espaços, mas precisa abrir e fechar aspas o tempo todo e converter os números com `str()`.
- Com a **f-string**, você escreve a frase inteira de uma vez e só marca onde entram os valores.

## Como funciona uma f-string

Uma f-string é um texto com duas diferenças:

1. Tem a letra `f` **antes** das aspas de abertura, grudada nelas.
2. Dentro do texto, tudo o que estiver entre **chaves** `{ }` é trocado pelo valor.

```python
produto = "caneta"
preco = 2.5
print(f"A {produto} custa {preco} reais.")
```

O Python trocou `{produto}` por caneta e `{preco}` por 2.5. O número não precisou de `str()`: a f-string cuida da conversão.

O `f` vem de *format*, "formatar". O que está fora das chaves aparece exatamente como foi escrito, e isso resolve o velho problema do espaço antes da pontuação:

```python
nome = "Davi"
print("Olá,", nome, "!")
print(f"Olá, {nome}!")
```

## Contas dentro das chaves

Dentro das chaves não cabe só nome de variável. Cabe qualquer coisa que tenha um valor, como uma conta:

```python
preco = 8
quantidade = 3
print(f"{quantidade} x {preco} = {quantidade * preco}")
```

Ou o resultado de um comando, como o `len()`:

```python
nome = "Carolina"
print(f"{nome} tem {len(nome)} letras.")
```

> [!dica] Se a conta for comprida, faça antes, guarde em uma variável e coloque só a variável nas chaves. A frase fica mais fácil de ler.

## Uma f-string é um texto como outro qualquer

A f-string não serve só para o `print()`. O resultado dela é um `str` comum, que pode ser guardado em uma variável:

```python
nome = "Rui"
mensagem = f"Boas-vindas, {nome}!"
print(mensagem)
print(len(mensagem))
```

## f-string com input()

É a combinação que você mais vai usar daqui para a frente: ler os dados, fazer a conta e mostrar o resultado em uma frase caprichada.

```python entradas=Nina|12
nome = input("Seu nome: ")
idade = int(input("Sua idade: "))
print(f"{nome}, no ano que vem você terá {idade + 1} anos.")
```

## Erros comuns

### Esquecer a letra f

Sem o `f`, o texto é um texto comum, e as chaves são mostradas como chaves:

```python
nome = "Lia"
print("Olá, {nome}!")
```

O Python não reclama, porque não há nada de errado em um texto com chaves. Se a sua saída mostrar o nome da variável entre chaves, em vez do valor, procure o `f` que faltou.

### Nome errado dentro das chaves

O que está entre chaves é código de verdade. Um nome digitado errado ali causa o mesmo `NameError` de sempre:

```python erro=NameError
nome = "Lia"
print(f"Olá, {nme}!")
```

### Esquecer de fechar a chave

Toda chave aberta precisa ser fechada. Se faltar, o Python nem começa a rodar o programa:

```python erro=SyntaxError
nome = "Lia"
print(f"Olá, {nome!")
```

### Colocar aspas em volta da variável

Dentro das chaves, o nome vai sem aspas, como em qualquer lugar do código. Com aspas, você está pedindo para mostrar a palavra, e não o valor:

```python
cidade = "Manaus"
print(f"Eu moro em {'cidade'}.")
print(f"Eu moro em {cidade}.")
```

## Resumo

- Uma f-string é um texto com `f` antes das aspas: `f"..."`.
- O que estiver entre chaves é trocado pelo valor: `f"Olá, {nome}!"`.
- Dentro das chaves cabem variáveis, contas e comandos como `len()`.
- Números não precisam de `str()` e os espaços ficam exatamente onde você escreveu.
- Sem o `f`, as chaves aparecem na saída do jeito que foram escritas.

:::exercicio apresentacao
titulo: Apresentação

Leia o nome e a idade de uma pessoa e mostre uma frase de apresentação usando f-string. Para as entradas Ana e 20, a saída é:

```saida
Meu nome é Ana e tenho 20 anos.
```

:::inicial
```python
nome = input("Nome: ")
idade = int(input("Idade: "))

# Mostre a frase com uma f-string
```
:::dica
Escreva a frase inteira entre aspas, com um `f` antes das aspas de abertura.
:::dica
Nos lugares do nome e da idade, coloque as variáveis entre chaves: `f"Meu nome é {nome} e tenho {idade} anos."`.
:::solucao
```python
nome = input("Nome: ")
idade = int(input("Idade: "))

print(f"Meu nome é {nome} e tenho {idade} anos.")
```
A f-string deixa você escrever a frase do jeito que ela vai aparecer, marcando com chaves onde entram os valores. O ponto final fica grudado em `anos` porque está escrito assim dentro do texto, sem depender dos espaços automáticos da vírgula. E `idade`, que é um `int`, entrou na frase sem precisar de `str()`.
:::teste Ana, 20 anos
```entrada
Ana
20
```
```saida
Meu nome é Ana e tenho 20 anos.
```
:::teste Pedro, 35 anos
```entrada
Pedro
35
```
```saida
Meu nome é Pedro e tenho 35 anos.
```
:::fim

:::exercicio conta-de-vezes
titulo: A conta por extenso

Leia dois números inteiros e mostre a multiplicação deles com a conta completa. Para as entradas 7 e 8, a saída é:

```saida
7 x 8 = 56
```

O `x` é a letra xis, só para enfeitar. A conta de verdade é feita pelo Python, dentro da f-string.

:::dica
Leia os dois números com `int(input(...))` e guarde em duas variáveis, por exemplo `a` e `b`.
:::dica
A f-string tem três chaves: `{a}`, `{b}` e uma com a conta, `{a * b}`. O resto (espaços, o `x` e o sinal de igual) é texto comum.
:::solucao
```python
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))

print(f"{a} x {b} = {a * b}")
```
Dentro das chaves o Python calcula o que estiver escrito, então `{a * b}` vira o resultado da multiplicação. Fora das chaves, tudo é texto: o `x` é só uma letra e o `=` é só um símbolo na frase. Sem o `int()` na leitura, `a * b` tentaria multiplicar dois textos e daria `TypeError`.
:::teste 7 vezes 8
```entrada
7
8
```
```saida
7 x 8 = 56
```
:::teste 3 vezes 5
```entrada
3
5
```
```saida
3 x 5 = 15
```
:::teste 10 vezes 0
```entrada
10
0
```
```saida
10 x 0 = 0
```
:::fim

:::exercicio arrume-a-pontuacao
titulo: Arrume a pontuação

O programa abaixo avisa quantas mensagens novas a pessoa tem, mas a pontuação sai com espaços sobrando: `Olá, Ana ! Você tem 3 mensagens novas .`

Reescreva o `print()` com uma f-string para a saída ficar certinha. Para as entradas Ana e 3:

```saida
Olá, Ana! Você tem 3 mensagens novas.
```

:::inicial
```python
nome = input("Nome: ")
mensagens = int(input("Mensagens novas: "))

print("Olá,", nome, "! Você tem", mensagens, "mensagens novas", ".")
```
:::dica
A vírgula do `print()` sempre coloca um espaço entre os itens. Em uma f-string, os espaços são só os que você digitar.
:::dica
Troque tudo por um texto só: `f"Olá, {nome}! Você tem {mensagens} mensagens novas."`.
:::solucao
```python
nome = input("Nome: ")
mensagens = int(input("Mensagens novas: "))

print(f"Olá, {nome}! Você tem {mensagens} mensagens novas.")
```
No código inicial, cada vírgula separava um item e o `print()` colocava um espaço entre eles, inclusive antes do `!` e do ponto final. Na f-string a frase é um texto único: a exclamação vem logo depois de `{nome}` e o ponto logo depois de `novas`, sem espaço, porque foi assim que você escreveu. Além de mais correta, a linha ficou mais curta e mais fácil de ler.
:::teste Ana tem 3 mensagens
```entrada
Ana
3
```
```saida
Olá, Ana! Você tem 3 mensagens novas.
```
:::teste Léo tem 12 mensagens
```entrada
Léo
12
```
```saida
Olá, Léo! Você tem 12 mensagens novas.
```
:::fim

:::exercicio etiqueta-de-produto
titulo: Etiqueta de produto

Leia, nesta ordem, o nome de um produto, o preço unitário (pode ter casa decimal) e a quantidade (número inteiro). Mostre a etiqueta com o total calculado.

Para as entradas Caneta, 2.5 e 4, a saída é:

```saida
Produto: Caneta
Preço unitário: R$ 2.5
Quantidade: 4
Total: R$ 10.0
```

:::dica
São três `input()`: o nome fica como texto, o preço usa `float()` e a quantidade usa `int()`.
:::dica
Cada linha da etiqueta é um `print()` com uma f-string. O `R$` é texto comum, fora das chaves: `f"Preço unitário: R$ {preco}"`.
:::dica
O total pode ser calculado dentro das chaves, `{preco * quantidade}`, ou antes, em uma variável `total`.
:::solucao
```python
produto = input("Produto: ")
preco = float(input("Preço unitário: "))
quantidade = int(input("Quantidade: "))
total = preco * quantidade

print(f"Produto: {produto}")
print(f"Preço unitário: R$ {preco}")
print(f"Quantidade: {quantidade}")
print(f"Total: R$ {total}")
```
Cada entrada foi lida com o tipo certo, a conta foi feita em uma linha só dela e as f-strings ficaram com a tarefa de montar o texto. Separar assim (ler, calcular, mostrar) deixa o programa fácil de conferir. Os valores em dinheiro aparecem como `2.5` e `10.0`, e não como `2,50` e `10,00`: controlar as casas decimais é o assunto da próxima aula.
:::teste Caneta
```entrada
Caneta
2.5
4
```
```saida
Produto: Caneta
Preço unitário: R$ 2.5
Quantidade: 4
Total: R$ 10.0
```
:::teste Mochila
```entrada
Mochila
89.5
2
```
```saida
Produto: Mochila
Preço unitário: R$ 89.5
Quantidade: 2
Total: R$ 179.0
```
:::teste Borracha
```entrada
Borracha
1.25
8
```
```saida
Produto: Borracha
Preço unitário: R$ 1.25
Quantidade: 8
Total: R$ 10.0
```
:::fim

:::quiz
? O que transforma um texto comum em uma f-string?
- Usar chaves no lugar das aspas
+ A letra f antes das aspas de abertura
- A palavra format no fim da linha
= O f grudado antes das aspas avisa ao Python que as chaves devem ser trocadas por valores.

? Com `x = 4`, o que `print(f"{x} + {x} = {x + x}")` mostra?
- {x} + {x} = {x + x}
- 8 = 8
+ 4 + 4 = 8
= Cada par de chaves é trocado pelo seu valor. O que está fora das chaves, como os sinais, é texto comum.

? Com `total = 50`, o que `print("Total: {total}")` mostra?
- Total: 50
+ Total: {total}
- Um NameError
= Faltou o f antes das aspas. Sem ele, as chaves são mostradas como parte do texto.

? Qual é uma vantagem da f-string sobre juntar textos com o sinal de mais?
- A f-string roda mais vezes
+ Não é preciso converter os números com str()
- A f-string só aceita textos
= Dentro das chaves, números entram direto. Com o sinal de mais, cada número precisaria de str().
:::fim
