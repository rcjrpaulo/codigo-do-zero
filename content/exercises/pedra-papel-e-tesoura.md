---
title: Pedra, papel e tesoura
description: Exercício resolvido de Python com if, elif, and e or. Leia as jogadas de dois jogadores de pedra, papel e tesoura e mostre quem venceu ou se deu empate.
topic: condicoes
level: hard
---

No jogo de pedra, papel e tesoura, a pedra quebra a tesoura, a tesoura corta o papel e o papel embrulha a pedra. Jogadas iguais dão empate.

Faça um programa que leia a jogada do jogador 1 e, na linha seguinte, a jogada do jogador 2. As jogadas vêm sempre em letras minúsculas: `pedra`, `papel` ou `tesoura`.

Mostre `Jogador 1 venceu`, `Jogador 2 venceu` ou `Empate`.

Exemplo: para as entradas `pedra` e `tesoura`, a saída é:

```output
Jogador 1 venceu
```

Para as entradas `papel` e `papel`, a saída é:

```output
Empate
```

:::starter
```python
jogador_1 = input("Jogada do jogador 1: ")
jogador_2 = input("Jogada do jogador 2: ")

```
:::hint
Comece pelo caso mais simples: se as duas jogadas forem iguais, é empate. Uma comparação resolve os três empates possíveis.
:::hint
O jogador 1 vence em três situações: pedra contra tesoura, papel contra pedra, tesoura contra papel. Cada situação são duas comparações ligadas por `and`.
:::hint
Junte as três situações com `or`. Se não foi empate e o jogador 1 não venceu, só sobra a vitória do jogador 2: é o `else`.
:::solution
```python
jogador_1 = input("Jogada do jogador 1: ")
jogador_2 = input("Jogada do jogador 2: ")

pedra_vence = jogador_1 == "pedra" and jogador_2 == "tesoura"
papel_vence = jogador_1 == "papel" and jogador_2 == "pedra"
tesoura_vence = jogador_1 == "tesoura" and jogador_2 == "papel"

if jogador_1 == jogador_2:
    print("Empate")
elif pedra_vence or papel_vence or tesoura_vence:
    print("Jogador 1 venceu")
else:
    print("Jogador 2 venceu")
```
São nove combinações de jogadas, mas não é preciso escrever nove testes.

O empate sai com uma comparação só: `jogador_1 == jogador_2` cobre pedra com pedra, papel com papel e tesoura com tesoura.

Para a vitória do jogador 1, cada uma das três situações é um `and`: a jogada dele **e** a jogada do adversário. O resultado de cada comparação (`True` ou `False`) foi guardado em uma variável com nome explicativo. Assim a linha do `elif` fica curta e dá para ler como uma frase: a pedra vence, ou o papel vence, ou a tesoura vence.

Também é possível escrever tudo direto no `elif`, com cada `and` entre parênteses e os três ligados por `or`. Funciona igual, só fica uma linha bem comprida.

O `else` não precisa de condição. Se não houve empate e o jogador 1 não venceu, as três combinações que sobraram são as vitórias do jogador 2.
:::test Jogadas iguais
```input
papel
papel
```
```output
Empate
```
:::test Pedra quebra tesoura
```input
pedra
tesoura
```
```output
Jogador 1 venceu
```
:::test Papel embrulha pedra
```input
papel
pedra
```
```output
Jogador 1 venceu
```
:::test Tesoura corta papel
```input
tesoura
papel
```
```output
Jogador 1 venceu
```
:::test Jogador 2 vence com pedra
```input
tesoura
pedra
```
```output
Jogador 2 venceu
```
