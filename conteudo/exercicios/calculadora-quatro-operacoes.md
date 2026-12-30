---
titulo: Calculadora das quatro operações
descricao: Exercício resolvido de Python com if, elif e else. Monte uma calculadora que lê dois números e a operação, faz a conta e trata a divisão por zero.
assunto: condicoes
nivel: medio
---

Faça uma calculadora. O programa lê três linhas, nesta ordem:

1. o primeiro número (pode ter casas decimais);
2. a operação, que é sempre um destes símbolos: `+`, `-`, `*` ou `/`;
3. o segundo número (pode ter casas decimais).

Mostre o resultado da conta com duas casas decimais. Exemplo: para as entradas `8`, `+` e `2`, a saída é:

```saida
Resultado: 10.00
```

Existe um caso especial: se a operação for `/` e o segundo número for zero, a conta não existe. Nesse caso, mostre:

```saida
Não é possível dividir por zero
```

:::inicial
```python
a = float(input("Primeiro número: "))
operacao = input("Operação (+, -, *, /): ")
b = float(input("Segundo número: "))

```
:::dica
A operação é um texto, então fica sem conversão e é comparada com aspas: `if operacao == "+":`. Cada símbolo é um caminho do `if`, `elif`, `elif`...
:::dica
Em cada bloco, mostre o resultado daquela conta com f-string e `:.2f`. A conta pode ir direto dentro das chaves: `print(f"Resultado: {a + b:.2f}")`. Só a divisão precisa de um cuidado a mais, por causa do zero.
:::dica
Deixe a divisão por último, no `else`. Dentro dele, um segundo `if` pergunta se `b == 0`: se for, mostra o aviso. Senão, mostra `a / b`. Lembre do `:.2f`.
:::solucao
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
:::teste Soma
```entrada
8
+
2
```
```saida
Resultado: 10.00
```
:::teste Subtração com resultado negativo
```entrada
8
-
10
```
```saida
Resultado: -2.00
```
:::teste Multiplicação com decimal
```entrada
2.5
*
4
```
```saida
Resultado: 10.00
```
:::teste Divisão
```entrada
9
/
2
```
```saida
Resultado: 4.50
```
:::teste Divisão por zero
```entrada
5
/
0
```
```saida
Não é possível dividir por zero
```
