---
title: "ZeroDivisionError no Python: division by zero"
description: "ZeroDivisionError: division by zero aparece quando o programa tenta dividir por zero. Veja de onde o zero costuma vir e como proteger a conta com if."
error: ZeroDivisionError
summary: "O programa tentou dividir um número por zero, com /, // ou %. Quase sempre o zero veio de uma variável, de uma entrada ou de uma lista vazia."
order: 8
---

## O que é o ZeroDivisionError

`ZeroDivisionError` quer dizer **erro de divisão por zero**. Na matemática, dividir por zero não tem resposta: não dá para repartir 10 balas entre 0 crianças. O Python segue a mesma regra e para o programa quando encontra essa conta.

Este erro só aparece com o programa já rodando, no momento em que a divisão é feita. As linhas anteriores são executadas normalmente.

## Como é a mensagem

```
Traceback (most recent call last):
  File "programa.py", line 2, in <module>
    print(90 / pessoas)
          ~~~^~~~~~~~~
ZeroDivisionError: division by zero
```

`division by zero` significa "divisão por zero". Em versões mais antigas do Python, o texto pode vir um pouco diferente (por exemplo, `float division by zero` ou `integer division or modulo by zero`), mas a ideia é sempre a mesma.

O erro vale para os três operadores que dividem:

| Operador | O que faz | Exemplo que dá erro |
|---|---|---|
| `/` | divisão | `10 / 0` |
| `//` | divisão inteira | `10 // 0` |
| `%` | resto da divisão | `10 % 0` |

## Causas mais comuns

### 1. O zero está escrito na conta

É o caso mais simples, e raro fora de testes: o divisor é um zero digitado direto no código.

```python error=ZeroDivisionError
print("Valor por pessoa:", 120 / 0)
```

```python
print("Valor por pessoa:", 120 / 4)
```

### 2. O zero veio do que a pessoa digitou

Na prática, quase ninguém escreve `/ 0`. O zero chega escondido em uma variável. O programa abaixo funciona com qualquer número de pessoas, menos um.

```python error=ZeroDivisionError inputs=0
pessoas = int(input("Quantas pessoas vão dividir a conta? "))
print("Cada uma paga:", 90 / pessoas)
```

O conserto é conferir o divisor com um `if` antes de dividir:

```python inputs=0
pessoas = int(input("Quantas pessoas vão dividir a conta? "))
if pessoas > 0:
    print("Cada uma paga:", 90 / pessoas)
else:
    print("O número de pessoas precisa ser maior que zero.")
```

### 3. Média de uma lista vazia

Calcular a média é somar tudo e dividir pela quantidade. Se a lista está vazia, a quantidade é zero.

```python error=ZeroDivisionError
notas = []
media = sum(notas) / len(notas)
print("Média:", media)
```

```python
notas = []
if len(notas) > 0:
    media = sum(notas) / len(notas)
    print("Média:", media)
else:
    print("Ainda não há notas lançadas.")
```

### 4. Um contador que ficou em zero

Parecido com o caso anterior: uma variável que deveria contar alguma coisa continua com o valor inicial, porque nada foi contado ou porque a linha que soma ficou fora do lugar.

```python error=ZeroDivisionError
total_de_pontos = 0
partidas = 0
print("Pontos por partida:", total_de_pontos / partidas)
```

```python
total_de_pontos = 0
partidas = 0
if partidas == 0:
    print("Nenhuma partida disputada ainda.")
else:
    print("Pontos por partida:", total_de_pontos / partidas)
```

### 5. O resto da divisão por zero

O operador `%` também divide por dentro. Testar se um número é múltiplo de outro com divisor zero dá o mesmo erro.

```python error=ZeroDivisionError
numero = 15
divisor = 0
print(numero % divisor)
```

```python
numero = 15
divisor = 5
print(numero % divisor)
```

## Como resolver, passo a passo

1. Vá até a linha indicada e encontre o operador de divisão: `/`, `//` ou `%`.
2. Veja o que está **depois** do operador. Esse é o divisor, e é ele que está valendo zero.
3. Se o divisor é uma variável, descubra de onde vem o valor: de um `input()`, de um `len()`, de um contador, de outra conta?
4. Mostre o valor com `print()` na linha de cima para confirmar.
5. Decida o que o programa deve fazer quando o divisor for zero: mostrar um aviso, usar outro valor ou pular a conta.
6. Coloque a divisão dentro de um `if` que só deixa a conta acontecer quando o divisor é diferente de zero.

## Como evitar

- Antes de qualquer divisão por variável, pergunte: "esse valor pode ser zero?".
- Sempre que o divisor vier do usuário, valide com `if`.
- Ao calcular médias, confira se há pelo menos um item.
- Em programas maiores, também dá para tratar o erro com `try` e `except ZeroDivisionError`. Para começar, o `if` é mais simples e deixa a intenção mais clara.

> [!note] O Python não devolve "infinito" nem zero quando a divisão é por zero. Ele para de propósito: um resultado inventado poderia passar despercebido e estragar as contas seguintes.

## Para continuar

- [Fazendo contas com Python](/python/contas-com-python/) apresenta os operadores `/`, `//` e `%` e o primeiro encontro com este erro.
- [if: a primeira decisão do programa](/python/if-primeira-decisao/) e [if e else: um caminho ou outro](/python/if-else/) ensinam a proteger a conta.
- [Lendo números com input()](/python/input-com-numeros/) mostra como transformar em número o que a pessoa digita.
- Se a pessoa digitar letras em vez de número, o erro será outro: [ValueError](/erros-do-python/valueerror/).
- Se a conta mistura texto com número, veja [TypeError](/erros-do-python/typeerror/).

:::faq
Q: Por que o Python não devolve zero ou infinito na divisão por zero?
A: Porque a divisão por zero não tem resultado definido na matemática. Em vez de inventar um valor, o Python para o programa e avisa. Assim o problema aparece na hora, e não escondido em um resultado errado mais adiante.

Q: Zero dividido por um número também dá erro?
A: Não. O zero pode ser dividido por qualquer número diferente de zero, e o resultado é zero: 0 / 5 dá 0.0. O erro só acontece quando o zero é o divisor, ou seja, quando está depois do operador.

Q: O operador % também causa ZeroDivisionError?
A: Sim. O resto da divisão depende de uma divisão, então 10 % 0 também dá erro. O mesmo vale para a divisão inteira, 10 // 0.

Q: Como evitar o erro quando o divisor vem do input()?
A: Leia o valor, converta para número e confira com um if antes de dividir. Se o valor for zero, mostre uma mensagem explicando que ele precisa ser diferente de zero, em vez de fazer a conta.
:::end
