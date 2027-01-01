---
title: Contar as palavras de uma frase
description: Exercício resolvido de Python com split() e len(). Leia uma frase e conte quantas palavras ela tem, mesmo quando há vários espaços seguidos entre elas.
topic: strings
level: easy
---

Faça um programa que leia uma frase e mostre quantas palavras ela tem, depois do texto `Palavras:`.

Aqui, palavra é qualquer sequência de caracteres separada das outras por espaço. A pontuação colada em uma palavra faz parte dela: `dia!` conta como uma palavra só.

A frase pode ter mais de um espaço seguido entre as palavras, e isso não pode mudar a contagem.

Exemplo: para a entrada `Eu gosto de programar`, a saída é:

```output
Palavras: 4
```

:::starter
```python
frase = input("Digite uma frase: ")

```
:::hint
Contar as palavras fica fácil se a frase virar uma lista de palavras. O método `split()` faz isso: corta o texto nos espaços e devolve uma lista com os pedaços.
:::hint
Guarde o resultado em uma variável, `palavras = frase.split()`. A função `len()` diz quantos itens uma lista tem.
:::hint
Use o `split()` com os parênteses vazios, e não `split(" ")`. A versão com os parênteses vazios trata vários espaços seguidos como um separador só. Depois: `print(f"Palavras: {len(palavras)}")`.
:::solution
```python
frase = input("Digite uma frase: ")

palavras = frase.split()  # corta nos espaços e devolve uma lista
quantidade = len(palavras)

print(f"Palavras: {quantidade}")
```
O programa não conta nada "na mão". Ele transforma o problema: em vez de contar palavras em um texto, conta itens em uma lista, e para isso o `len()` já existe.

O `split()` percorre a frase e corta nos espaços. Para `Eu gosto de programar`, ele devolve a lista `['Eu', 'gosto', 'de', 'programar']`. São 4 itens, então são 4 palavras.

Com os parênteses vazios, o `split()` é esperto em dois pontos: trata vários espaços seguidos como se fossem um só e ignora os espaços do começo e do fim da frase. É isso que mantém a contagem certa quando alguém aperta a barra de espaço duas vezes sem querer.

Duas soluções parecidas dão errado justamente nesses casos:

- `frase.split(" ")`, com um espaço entre aspas, corta em **cada** espaço. Dois espaços seguidos criam um pedaço vazio no meio, e esse pedaço vazio entra na contagem.
- `frase.count(" ") + 1` conta os espaços e soma 1. Funciona na frase bem comportada, mas erra com espaços dobrados ou sobrando nas pontas.

Rode o exemplo abaixo e compare as duas listas. A frase tem três espaços entre as palavras:

```python
frase = "Bom   dia"

print(frase.split())
print(frase.split(" "))
```

A primeira lista tem 2 itens. A segunda tem 4, porque ganhou dois textos vazios (`''`) no meio.

Lembre que o programa não entende português: para ele, palavra é só um grupo de caracteres entre espaços. Por isso `guarda-chuva` conta como uma palavra, e um travessão solto no meio da frase contaria como outra.
:::test Frase com quatro palavras
```input
Eu gosto de programar
```
```output
Palavras: 4
```
:::test Uma palavra só
```input
Python
```
```output
Palavras: 1
```
:::test Vários espaços entre as palavras
```input
Bom    dia   pessoal
```
```output
Palavras: 3
```
:::test Frase com pontuação
```input
Hoje, sim: vai dar certo!
```
```output
Palavras: 5
```
