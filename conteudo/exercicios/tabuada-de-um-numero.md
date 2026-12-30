---
titulo: Tabuada de um número
descricao: Exercício resolvido de Python com for e range(). Leia um número inteiro e mostre a tabuada dele, do 1 ao 10, com a solução comentada passo a passo.
assunto: repeticoes
nivel: facil
---

Faça um programa que leia um número inteiro e mostre a tabuada de multiplicação dele, do 1 ao 10.

Cada linha segue este modelo: o número lido, a letra `x`, o multiplicador, o sinal `=` e o resultado, com um espaço entre cada parte.

Exemplo: para a entrada `7`, a saída é:

```saida
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

:::inicial
```python
numero = int(input("Tabuada de qual número? "))

```
:::dica
São 10 linhas quase iguais: só o multiplicador muda. Quando algo se repete com um valor que vai de 1 a 10, é trabalho para o `for` com `range()`.
:::dica
`range(1, 11)` entrega os números de 1 a 10. O 11 fica de fora, porque o `range()` sempre para um antes do segundo valor.
:::dica
Dentro do laço, monte a linha com uma f-string: `print(f"{numero} x {multiplicador} = {numero * multiplicador}")`.
:::solucao
```python
numero = int(input("Tabuada de qual número? "))

for multiplicador in range(1, 11):
    resultado = numero * multiplicador
    print(f"{numero} x {multiplicador} = {resultado}")
```
Sem laço, você teria que escrever dez vezes o `print()`. Com o `for`, escreve uma vez e o Python repete.

O `range(1, 11)` gera os números 1, 2, 3 e assim por diante, até o 10. A cada volta do laço, a variável `multiplicador` recebe o próximo número da fila. Na primeira volta ela vale 1, na segunda vale 2, e o laço acaba depois da volta em que ela vale 10.

Dentro do laço, a conta `numero * multiplicador` é refeita a cada volta, sempre com o valor novo. A f-string monta a linha trocando cada par de chaves pelo valor da variável.

O erro mais comum aqui é escrever `range(1, 10)` ou `range(10)`. O primeiro para no 9, e a tabuada sai sem a última linha. O segundo começa no zero e também para no 9. Sempre que o laço precisar chegar até um número, o segundo valor do `range()` é esse número mais um.

O mesmo programa pode ser escrito com `while`. Fica mais comprido, porque você mesmo cria o contador e soma 1 nele no fim de cada volta:

```python
numero = 7
multiplicador = 1

while multiplicador <= 10:
    print(f"{numero} x {multiplicador} = {numero * multiplicador}")
    multiplicador = multiplicador + 1
```

Quando você já sabe quantas voltas o laço vai dar, como aqui, o `for` é a escolha mais simples: não tem como esquecer de atualizar o contador.
:::teste Tabuada do 7
```entrada
7
```
```saida
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```
:::teste Tabuada do 1
```entrada
1
```
```saida
1 x 1 = 1
1 x 2 = 2
1 x 3 = 3
1 x 4 = 4
1 x 5 = 5
1 x 6 = 6
1 x 7 = 7
1 x 8 = 8
1 x 9 = 9
1 x 10 = 10
```
:::teste Tabuada do 0
```entrada
0
```
```saida
0 x 1 = 0
0 x 2 = 0
0 x 3 = 0
0 x 4 = 0
0 x 5 = 0
0 x 6 = 0
0 x 7 = 0
0 x 8 = 0
0 x 9 = 0
0 x 10 = 0
```
:::teste Tabuada do 12
```entrada
12
```
```saida
12 x 1 = 12
12 x 2 = 24
12 x 3 = 36
12 x 4 = 48
12 x 5 = 60
12 x 6 = 72
12 x 7 = 84
12 x 8 = 96
12 x 9 = 108
12 x 10 = 120
```
