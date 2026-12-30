---
titulo: "Tipos de dados: int, float, str e bool"
descricao: Conheça os quatro tipos de dado mais usados no Python (int, float, str e bool), descubra o tipo de um valor com type() e entenda por que isso importa.
minutos: 25
status: completo
objetivos:
  - Diferenciar int, float, str e bool
  - Descobrir o tipo de um valor com type()
  - Entender por que "5" e 5 são coisas diferentes
  - Conhecer os valores True e False
---

## Por que existem tipos

Você já percebeu que o Python trata `5` e `"5"` de jeitos diferentes: com o primeiro ele faz conta, e o segundo ele mostra como texto. Isso acontece porque todo valor no Python tem um **tipo**.

O tipo diz ao Python que espécie de coisa é aquele valor e, por isso, o que dá para fazer com ele. Dividir um número por 2 faz sentido. Dividir um nome por 2, não.

Estes são os quatro tipos que você mais vai usar:

| Tipo | O que guarda | Exemplos |
|---|---|---|
| `int` | Número inteiro, sem casa decimal | `7`, `-3`, `2024` |
| `float` | Número com casa decimal (usa ponto) | `3.5`, `0.25`, `10.0` |
| `str` | Texto, sempre entre aspas | `"Oi"`, `"42"`, `"Rua A, 10"` |
| `bool` | Verdadeiro ou falso | `True`, `False` |

Os nomes vêm do inglês: `int` de *integer* (inteiro), `float` de *floating point* (ponto flutuante), `str` de *string* (uma sequência de caracteres) e `bool` de *boolean* (booleano).

## Descobrindo o tipo com type()

O comando `type()` responde qual é o tipo do valor que está entre os parênteses.

```python
print(type(7))
print(type(3.5))
print(type("Oi"))
print(type(True))
```

A resposta vem no formato `<class 'int'>`. Não se assuste com a palavra *class*: leia só o que está entre as aspas simples. É o nome do tipo.

Funciona do mesmo jeito com variáveis. O tipo é o do valor que está guardado:

```python
idade = 15
altura = 1.62
nome = "Rafa"
print(type(idade))
print(type(altura))
print(type(nome))
```

## int e float: os dois tipos de número

O que separa um `int` de um `float` é o ponto. `10` é `int`. `10.0` é `float`, mesmo valendo a mesma quantidade.

```python
print(type(10))
print(type(10.0))
```

Nas contas, três regras resolvem quase tudo:

1. Conta só com `int` dá `int` (soma, subtração, multiplicação).
2. Se entra um `float` na conta, o resultado é `float`.
3. A divisão com `/` **sempre** dá `float`, mesmo quando a conta é exata.

```python
print(2 + 3)
print(2 + 1.5)
print(3 * 2.0)
print(10 / 2)
```

Quando você precisa de um resultado inteiro em uma divisão, use a divisão inteira `//`, que você conheceu no módulo anterior:

```python
print(10 / 2)
print(10 // 2)
print(type(10 // 2))
```

## str: texto, mesmo com número dentro

Tudo o que está entre aspas é `str`, até quando só tem dígitos. `"42"` não é o número 42: é um texto com os caracteres 4 e 2.

A diferença aparece na hora da conta:

```python
print(5 + 5)
print("5" + "5")
```

Com números, o `+` soma. Com textos, o `+` **gruda** um no outro. Por isso `"5" + "5"` dá `55`, que aqui não é cinquenta e cinco: é um 5 ao lado de outro 5.

E misturar os dois não funciona:

```python erro=TypeError
print("10" + 5)
```

O `TypeError` é o erro de tipo: a operação existe, mas não para essa combinação de tipos. O Python não sabe se você quer somar ou grudar, e prefere parar a adivinhar.

> [!dica] Nem tudo o que tem dígitos é número. Telefone, CEP e número de documento são melhor guardados como `str`: ninguém faz conta com eles, e como texto um zero no começo não se perde.

## bool: verdadeiro ou falso

O tipo `bool` só tem dois valores: `True` (verdadeiro) e `False` (falso). Ele serve para guardar respostas de sim ou não.

```python
chovendo = True
tem_aula = False
print(chovendo)
print(type(tem_aula))
```

O Python também responde com um `bool` quando você faz uma comparação:

```python
print(10 > 3)
print(2 > 8)
```

Você vai usar muito isso no módulo de condições, quando o programa começar a tomar decisões.

Dois cuidados na escrita. O primeiro: a letra inicial é maiúscula. Em minúsculas, o Python acha que é o nome de uma variável que não existe:

```python erro=NameError
ligado = true
```

O segundo: `True` e `False` vão **sem aspas**. Com aspas, viram um texto comum:

```python
print(type(True))
print(type("True"))
```

## Resumo

- Todo valor tem um tipo, e o tipo define o que dá para fazer com ele.
- `int`: número inteiro. `float`: número com ponto. `str`: texto entre aspas. `bool`: `True` ou `False`.
- `type(valor)` mostra o tipo.
- Conta com `float` no meio dá `float`. A divisão `/` sempre dá `float`.
- `"5"` é texto e `5` é número. `"5" + "5"` dá `55`, e `"5" + 5` dá `TypeError`.
- `True` e `False` têm inicial maiúscula e não levam aspas.

:::exercicio ficha-do-pet
titulo: Ficha do pet

Uma clínica veterinária vai cadastrar a cachorrinha Bolinha: ela tem 3 anos, pesa 4.5 quilos e está vacinada.

Crie quatro variáveis, **cada uma com o tipo certo**, e mostre a ficha:

- `nome`: um texto (`str`)
- `idade`: um número inteiro (`int`)
- `peso`: um número com casa decimal (`float`)
- `vacinado`: verdadeiro ou falso (`bool`)

```saida
Nome: Bolinha
Idade: 3
Peso: 4.5
Vacinado: True
```

:::inicial
```python
nome = "Bolinha"

# Crie as variáveis idade, peso e vacinado

print("Nome:", nome)
```
:::dica
Número inteiro não tem ponto nem aspas (`3`). Número decimal usa ponto (`4.5`). Faltam também três linhas de `print()`.
:::dica
"Está vacinada" é uma resposta de sim ou não, então o valor é `True`: com T maiúsculo e sem aspas. Com aspas, seria um texto.
:::solucao
```python
nome = "Bolinha"
idade = 3
peso = 4.5
vacinado = True

print("Nome:", nome)
print("Idade:", idade)
print("Peso:", peso)
print("Vacinado:", vacinado)
```
Cada valor foi escrito do jeito que define o seu tipo: aspas para `str`, sem ponto para `int`, com ponto para `float` e `True` sem aspas para `bool`. A armadilha deste exercício é escrever `idade = "3"` ou `vacinado = "True"`: na tela a saída fica idêntica, mas as variáveis guardam textos. Mais tarde, uma conta como `idade + 1` daria erro. Por isso os testes conferem também o tipo.
:::teste Mostra a ficha
```saida
Nome: Bolinha
Idade: 3
Peso: 4.5
Vacinado: True
```
:::teste idade é um número inteiro (int)
```chamada
type(idade)
```
```esperado
int
```
:::teste peso é um número decimal (float)
```chamada
type(peso)
```
```esperado
float
```
:::teste vacinado é um bool, sem aspas
```chamada
vacinado
```
```esperado
True
```
:::fim

:::exercicio que-tipo-e-esse
titulo: Que tipo é esse?

O programa cria quatro variáveis. Mostre o **tipo** de cada uma, na ordem em que foram criadas, usando `type()`.

Antes de rodar, tente prever: qual é o tipo de `media`?

```saida
<class 'float'>
<class 'str'>
<class 'int'>
<class 'float'>
```

:::inicial
```python
altura = 1.68
apelido = "Duda"
irmaos = 2
media = (7 + 9) / 2

# Mostre o tipo de cada variável
print(type(altura))
```
:::dica
O `type()` vai dentro do `print()`, como na linha que já está pronta. Faltam três linhas.
:::dica
A última é `print(type(media))`. A conta `(7 + 9) / 2` dá 8, mas foi feita com `/`. Lembre qual tipo a divisão sempre devolve.
:::solucao
```python
altura = 1.68
apelido = "Duda"
irmaos = 2
media = (7 + 9) / 2

print(type(altura))
print(type(apelido))
print(type(irmaos))
print(type(media))
```
`type()` devolve o tipo e o `print()` mostra. A surpresa fica por conta de `media`: 16 dividido por 2 é uma conta exata, mas a divisão com `/` sempre devolve `float`, então o valor guardado é `8.0`. Se você escrever `type("altura")`, com aspas, a resposta é sempre `str`, porque aí você está perguntando o tipo de um texto, e não o da variável.
:::teste Mostra os quatro tipos, na ordem
```saida
<class 'float'>
<class 'str'>
<class 'int'>
<class 'float'>
```
:::fim

:::exercicio soma-das-notas
titulo: A soma que virou 79

Um aluno tirou 7 na primeira prova e 9 na segunda. O programa deveria mostrar a soma, 16, mas mostra 79.

Não há mensagem de erro: é um erro de lógica causado pelo tipo dos valores. Conserte para a saída ficar assim:

```saida
Soma das notas: 16
```

:::inicial
```python
nota_1 = "7"
nota_2 = "9"
print("Soma das notas:", nota_1 + nota_2)
```
:::dica
Olhe como as notas foram guardadas. Qual é o tipo de `"7"`? Se quiser conferir, rode `print(type(nota_1))`.
:::dica
Com textos, o `+` gruda um no outro. Para o Python somar, as notas precisam ser números: tire as aspas do 7 e do 9.
:::solucao
```python
nota_1 = 7
nota_2 = 9
print("Soma das notas:", nota_1 + nota_2)
```
Com aspas, `"7"` e `"9"` são textos, e o `+` entre textos junta os dois: `"79"`. Sem aspas, são números inteiros, e o mesmo `+` faz a soma. O sinal é igual, quem decide o que ele faz é o tipo dos valores. Esse é um dos erros mais comuns de quem começa, e vai aparecer de novo quando o programa passar a ler dados digitados pelo usuário.
:::teste Mostra a soma certa
```saida
Soma das notas: 16
```
:::teste nota_1 + nota_2 dá o número 16
```chamada
nota_1 + nota_2
```
```esperado
16
```
:::fim

:::exercicio fatias-de-pizza
titulo: Fatias de pizza

Uma pizza de 8 fatias vai ser dividida igualmente entre 4 pessoas. O programa funciona, mas mostra `2.0`, e ninguém fala "duas vírgula zero fatias".

Mude **a conta** para que `por_pessoa` seja um número inteiro (`int`) e a saída fique assim:

```saida
Fatias por pessoa: 2
```

:::inicial
```python
fatias = 8
pessoas = 4
por_pessoa = fatias / pessoas
print("Fatias por pessoa:", por_pessoa)
```
:::dica
A divisão com `/` sempre devolve `float`, por isso aparece o `.0`. Existe outro operador de divisão que devolve só a parte inteira.
:::dica
Troque `/` por `//` na terceira linha: `por_pessoa = fatias // pessoas`.
:::solucao
```python
fatias = 8
pessoas = 4
por_pessoa = fatias // pessoas
print("Fatias por pessoa:", por_pessoa)
```
Os dois operadores fazem a divisão, mas devolvem tipos diferentes: `8 / 4` dá o `float` `2.0`, e `8 // 4` dá o `int` `2`. Para coisas que se contam inteiras (fatias, pessoas, figurinhas), a divisão inteira costuma ser a escolha certa. Só lembre que ela joga fora a parte quebrada: `9 // 4` também dá 2.
:::teste Mostra 2, sem o ponto zero
```saida
Fatias por pessoa: 2
```
:::teste por_pessoa é um número inteiro (int)
```chamada
type(por_pessoa)
```
```esperado
int
```
:::fim

:::quiz
? Qual é o tipo do valor `"25"`?
- `int`
+ `str`
- `float`
= Está entre aspas, então é texto (str), mesmo tendo só dígitos.

? O que `print(7 / 7)` mostra?
- 1
+ 1.0
- 0
= A divisão com a barra sempre devolve float, até quando a conta é exata.

? Qual destas linhas guarda um valor do tipo `bool`?
- `aprovado = "True"`
- `aprovado = true`
+ `aprovado = True`
= True tem inicial maiúscula e não leva aspas. Com aspas é texto, e em minúsculas o Python procura uma variável chamada true.

? O que `print("3" + "4")` mostra?
- 7
+ 34
- Um erro
= Entre textos, o sinal de mais gruda um no outro. Para somar, os valores precisam ser números.
:::fim
