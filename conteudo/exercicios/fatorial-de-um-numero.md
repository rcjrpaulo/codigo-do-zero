---
titulo: Fatorial de um número
descricao: Exercício resolvido de Python com for e acumulador de multiplicação. Leia um número inteiro e calcule o fatorial dele, incluindo o caso do zero.
assunto: repeticoes
nivel: medio
---

O fatorial de um número é o resultado de multiplicar todos os inteiros de 1 até ele. Na matemática, o fatorial é escrito com um ponto de exclamação: 5! é 1 × 2 × 3 × 4 × 5, que dá 120.

Por definição, o fatorial de zero é 1.

Faça um programa que leia um número inteiro (zero ou maior) e mostre o fatorial dele neste formato: o número, o ponto de exclamação, o sinal `=` e o resultado.

Exemplo: para a entrada `5`, a saída é:

```saida
5! = 120
```

Para a entrada `0`, a saída é:

```saida
0! = 1
```

:::inicial
```python
numero = int(input("Digite um número inteiro: "))

```
:::dica
É parecido com somar de 1 até N, só que multiplicando. Você precisa de uma variável que guarda o resultado "até agora" e de um laço que passa por todos os números de 1 até o número lido.
:::dica
Cuidado com o valor inicial da variável. Se ela começar em zero, toda multiplicação dá zero. Para multiplicações, o ponto de partida é 1.
:::dica
Comece com `fatorial = 1`. Dentro de `for fator in range(1, numero + 1):`, faça `fatorial = fatorial * fator`. Depois do laço, mostre com `print(f"{numero}! = {fatorial}")`.
:::solucao
```python
numero = int(input("Digite um número inteiro: "))

fatorial = 1  # começa em 1, porque multiplicar por 1 não muda nada

for fator in range(1, numero + 1):
    fatorial = fatorial * fator

print(f"{numero}! = {fatorial}")
```
A variável `fatorial` é um acumulador, igual ao de uma soma. A diferença é que ela acumula multiplicações, e por isso começa em 1 e não em 0.

Acompanhe com o número 5. Antes do laço, `fatorial` vale 1. Na primeira volta, `fator` vale 1 e o resultado continua 1. Na segunda, 1 × 2 dá 2. Na terceira, 2 × 3 dá 6. Na quarta, 6 × 4 dá 24. Na quinta, 24 × 5 dá 120.

O caso do zero se resolve sozinho. Para `numero` igual a 0, o `range(1, 1)` não entrega nenhum número, e o laço não roda nenhuma vez. A variável continua com o valor inicial, 1, que é justamente o fatorial de zero. Esse é mais um motivo para começar em 1.

O erro mais comum é começar com `fatorial = 0`: o programa responde zero para qualquer entrada. Outro erro é escrever `range(numero)`, que começa no zero e também zera a conta já na primeira volta.

Dentro da f-string, o ponto de exclamação e o sinal de igual ficam fora das chaves. Por isso aparecem na saída do jeito que foram escritos.

O fatorial cresce muito rápido: o de 20 já passa de 2 quintilhões. No Python isso não é problema, porque os números inteiros não têm tamanho máximo.

O Python já traz essa conta pronta no módulo `math`:

```python
import math

print(math.factorial(5))
print(math.factorial(20))
```

No dia a dia, use a função pronta. Aqui o objetivo é treinar o laço, então vale fazer a conta na mão.
:::teste Fatorial de 5
```entrada
5
```
```saida
5! = 120
```
:::teste Fatorial de 0 é 1
```entrada
0
```
```saida
0! = 1
```
:::teste Fatorial de 1
```entrada
1
```
```saida
1! = 1
```
:::teste Fatorial de 10
```entrada
10
```
```saida
10! = 3628800
```
