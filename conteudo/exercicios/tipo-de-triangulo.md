---
titulo: "Tipo de triângulo: equilátero, isósceles ou escaleno"
descricao: Exercício resolvido de Python com elif, and e or. Leia três lados, confira se eles formam um triângulo e classifique em equilátero, isósceles ou escaleno.
assunto: condicoes
nivel: dificil
---

Faça um programa que leia as medidas de três lados (podem ter casas decimais), uma em cada linha.

Primeiro, confira se dá para montar um triângulo com elas: cada lado precisa ser **menor** que a soma dos outros dois. Se algum lado for maior ou igual a essa soma, mostre `Não forma triângulo`.

Se formar um triângulo, mostre o tipo:

| Tipo | Quando |
|---|---|
| `Equilátero` | os três lados são iguais |
| `Isósceles` | só dois lados são iguais |
| `Escaleno` | os três lados são diferentes |

Exemplo: para as entradas `5`, `5` e `8`, a saída é:

```saida
Isósceles
```

Para as entradas `1`, `2` e `3`, a saída é:

```saida
Não forma triângulo
```

:::inicial
```python
a = float(input("Lado A: "))
b = float(input("Lado B: "))
c = float(input("Lado C: "))

```
:::dica
Comece pelo caso que elimina os outros: as medidas que não formam triângulo. Basta **um** lado ser maior ou igual à soma dos outros dois, então as três comparações são ligadas por `or`.
:::dica
Depois teste do tipo mais exigente para o menos exigente. Equilátero: `a == b and b == c`. Se não for equilátero, basta um par de lados iguais para ser isósceles.
:::dica
A sequência fica: `if` (não forma triângulo), `elif` (equilátero), `elif` com três comparações ligadas por `or` (isósceles) e `else` (escaleno).
:::solucao
```python
a = float(input("Lado A: "))
b = float(input("Lado B: "))
c = float(input("Lado C: "))

if a >= b + c or b >= a + c or c >= a + b:
    print("Não forma triângulo")
elif a == b and b == c:
    print("Equilátero")
elif a == b or b == c or a == c:
    print("Isósceles")
else:
    print("Escaleno")
```
A ordem dos testes faz boa parte do trabalho.

O primeiro teste tira do caminho as medidas impossíveis. Com 1, 2 e 3, o lado maior (3) é igual à soma dos outros dois (1 + 2): as pontas se encontrariam formando uma linha reta, e não um triângulo. O `or` basta, porque um único lado grande demais já impede o triângulo.

O segundo teste usa `and`: se `a` é igual a `b` e `b` é igual a `c`, os três são iguais.

O terceiro teste aproveita o que já foi descartado. Quando o programa chega ali, o triângulo com certeza **não** é equilátero. Então, se pelo menos um par de lados for igual, são exatamente dois lados iguais: isósceles. É preciso olhar os três pares possíveis, porque os lados iguais podem ser o primeiro e o terceiro, como em 4, 7 e 4.

Se nenhum teste passou, todos os lados são diferentes, e o `else` responde escaleno.
:::teste Três lados iguais
```entrada
5
5
5
```
```saida
Equilátero
```
:::teste Dois lados iguais
```entrada
5
5
8
```
```saida
Isósceles
```
:::teste Iguais são o primeiro e o terceiro
```entrada
4
7
4
```
```saida
Isósceles
```
:::teste Três lados diferentes
```entrada
3
4
5
```
```saida
Escaleno
```
:::teste Um lado igual à soma dos outros
```entrada
1
2
3
```
```saida
Não forma triângulo
```
