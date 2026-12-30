---
titulo: Contar as vogais de um texto
descricao: Exercício resolvido de Python com for, in e lower(). Leia um texto e conte quantas vogais ele tem, considerando letras maiúsculas e vogais com acento.
assunto: strings
nivel: facil
---

Faça um programa que leia um texto e mostre quantas vogais ele tem, depois do texto `Vogais:`.

Contam as vogais minúsculas e maiúsculas, com ou sem acento: tanto o `a` quanto o `A`, o `á` e o `ã` são vogais. O código inicial já traz a variável `vogais`, com todas as vogais minúsculas do português, para você usar na comparação.

Exemplo: para a entrada `Olá, mundo!`, as vogais são `O`, `á`, `u` e `o`, e a saída é:

```saida
Vogais: 4
```

:::inicial
```python
texto = input("Digite um texto: ")
vogais = "aeiouáàâãéêíóôõú"

```
:::dica
Um `for` percorre um texto letra por letra, do mesmo jeito que percorre uma lista: `for letra in texto:`. Você também precisa de um contador, que começa em zero.
:::dica
O operador `in` diz se uma letra aparece dentro de um texto: `letra in vogais` dá `True` ou `False`. Quando der `True`, some 1 no contador.
:::dica
A variável `vogais` só tem minúsculas, então o `A` maiúsculo não seria contado. Resolva isso percorrendo o texto já convertido: `for letra in texto.lower():`.
:::solucao
```python
texto = input("Digite um texto: ")
vogais = "aeiouáàâãéêíóôõú"

quantidade = 0

for letra in texto.lower():
    if letra in vogais:
        quantidade = quantidade + 1

print(f"Vogais: {quantidade}")
```
O programa olha o texto um caractere por vez e faz a mesma pergunta para cada um: "você está na lista das vogais?".

O `for letra in texto.lower()` entrega cada caractere do texto, um por volta. Isso inclui espaços, vírgulas e pontos, que simplesmente não passam no teste do `if`.

A variável `quantidade` é um contador: começa em zero e ganha 1 cada vez que o `if` encontra uma vogal.

O `lower()` cria uma cópia do texto com todas as letras em minúsculas. Sem ele, o programa precisaria de uma lista de vogais duas vezes maior, com as maiúsculas. Convertendo o texto antes, uma lista só resolve. Ele também funciona com acentos: `Á` vira `á`.

Esse é o erro mais comum do exercício: esquecer das maiúsculas. Um programa sem o `lower()` responde 0 para `PYTHON`, quando o certo é 1.

Outro erro comum é comparar com `letra == "a" or "e"`. Essa condição não faz o que parece: o Python lê como duas condições separadas, e a segunda, um texto sozinho, sempre vale como verdadeira. O operador `in` evita essa armadilha e deixa a linha curta.

Acompanhe com `Olá, mundo!`. Depois do `lower()`, o texto é `olá, mundo!`. O `o` é vogal: 1. O `l` não é. O `á` é: 2. A vírgula, o espaço, o `m`, o `n` e o `d` não são. O `u` e o `o` são: 4.

As strings têm o método `count()`, que conta quantas vezes um pedaço aparece. Com ele, dá para inverter a lógica: em vez de passar por cada letra do texto, passar por cada vogal e perguntar quantas vezes ela aparece.

```python
texto = "Olá, mundo!"
vogais = "aeiouáàâãéêíóôõú"

minusculo = texto.lower()
quantidade = 0

for vogal in vogais:
    quantidade = quantidade + minusculo.count(vogal)

print(f"Vogais: {quantidade}")
```
:::teste Frase com acento e pontuação
```entrada
Olá, mundo!
```
```saida
Vogais: 4
```
:::teste Palavra só com minúsculas
```entrada
banana
```
```saida
Vogais: 3
```
:::teste Tudo em maiúsculas
```entrada
PYTHON
```
```saida
Vogais: 1
```
:::teste Texto sem nenhuma vogal
```entrada
Brrr... 123
```
```saida
Vogais: 0
```
:::teste Várias vogais com acento
```entrada
Maçã e pão de queijo
```
```saida
Vogais: 10
```
