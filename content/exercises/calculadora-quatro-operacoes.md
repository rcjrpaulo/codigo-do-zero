---
title: Calculadora das quatro operações
description: Exercício resolvido de Python com if, elif e else. Monte uma calculadora que lê dois números e a operação, faz a conta e trata a divisão por zero.
topic: condicoes
level: medium
---

Faça uma calculadora. O programa lê três linhas, nesta ordem:

1. o primeiro número (pode ter casas decimais);
2. a operação, que é sempre um destes símbolos: `+`, `-`, `*` ou `/`;
3. o segundo número (pode ter casas decimais).

Mostre o resultado da conta com duas casas decimais. Exemplo: para as entradas `8`, `+` e `2`, a saída é:

```output
Resultado: 10.00
```

Existe um caso especial: se a operação for `/` e o segundo número for zero, a conta não existe. Nesse caso, mostre:

```output
Não é possível dividir por zero
```

:::starter
```python
a = float(input("Primeiro número: "))
operacao = input("Operação (+, -, *, /): ")
b = float(input("Segundo número: "))

```
:::hint
A operação é um texto, então fica sem conversão e é comparada com aspas: `if operacao == "+":`. Cada símbolo é um caminho do `if`, `elif`, `elif`...
:::hint
Em cada bloco, mostre o resultado daquela conta com f-string e `:.2f`. A conta pode ir direto dentro das chaves: `print(f"Resultado: {a + b:.2f}")`. Só a divisão precisa de um cuidado a mais, por causa do zero.
:::hint
Deixe a divisão por último, no `else`. Dentro dele, um segundo `if` pergunta se `b == 0`: se for, mostra o aviso. Senão, mostra `a / b`. Lembre do `:.2f`.
:::solution
```python
a = float(input("Primeiro número: "))
operacao = input("Operação (+, -, *, /): ")
b = float(input("Segundo número: "))

if operacao == "+":
    print(f"Resultado: {a + b:.2f}")
elif operacao == "-":
    print(f"Resultado: {a - b:.2f}")
elif operacao == "*":
    print(f"Resultado: {a * b:.2f}")
else:
    if b == 0:
        print("Não é possível dividir por zero")
    else:
        print(f"Resultado: {a / b:.2f}")
```
Os dois números passam por `float()`, mas a operação fica como texto, porque ela não é um número: é um símbolo que o programa compara com `==`.

A sequência `if`, `elif`, `elif`, `else` escolhe um caminho por operação. Como o enunciado garante que o símbolo é um dos quatro, o que chega ao `else` é sempre a divisão.

Dentro do `else` há uma segunda decisão, com um nível a mais de recuo: antes de dividir, o programa confere se o divisor é zero. Sem esse cuidado, a entrada 5, `/` e 0 terminaria em `ZeroDivisionError`. Conferir **antes** de fazer a conta é o jeito de evitar o erro.

Dentro das chaves da f-string cabe uma conta inteira, e o `:.2f` é aplicado ao resultado dela: `{a + b:.2f}`.
:::test Soma
```input
8
+
2
```
```output
Resultado: 10.00
```
:::test Subtração com resultado negativo
```input
8
-
10
```
```output
Resultado: -2.00
```
:::test Multiplicação com decimal
```input
2.5
*
4
```
```output
Resultado: 10.00
```
:::test Divisão
```input
9
/
2
```
```output
Resultado: 4.50
```
:::test Divisão por zero
```input
5
/
0
```
```output
Não é possível dividir por zero
```
