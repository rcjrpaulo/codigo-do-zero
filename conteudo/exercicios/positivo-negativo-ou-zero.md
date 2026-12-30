---
titulo: Positivo, negativo ou zero
descricao: Exercício resolvido de Python com if, elif e else. Leia um número e mostre se ele é positivo, negativo ou zero, testando três caminhos diferentes.
assunto: condicoes
nivel: facil
---

Faça um programa que leia um número (pode ter casas decimais) e mostre `Positivo` se ele for maior que zero, `Negativo` se for menor que zero ou `Zero` se for exatamente zero.

Exemplo: para a entrada `8`, a saída é:

```saida
Positivo
```

Para a entrada `-3.5`, a saída é:

```saida
Negativo
```

:::inicial
```python
numero = float(input("Digite um número: "))

```
:::dica
São três respostas possíveis, então `if` e `else` sozinhos não bastam. Entre os dois vai um `elif`, com a segunda condição.
:::dica
Comece com `if numero > 0:`. Depois, `elif numero < 0:`. Quando o número não é maior nem menor que zero, só sobra uma possibilidade.
:::dica
O caso do zero não precisa de condição: ele é o `else`.
:::solucao
```python
numero = float(input("Digite um número: "))

if numero > 0:
    print("Positivo")
elif numero < 0:
    print("Negativo")
else:
    print("Zero")
```
O `float()` aceita números inteiros e com casas decimais, como `-3.5`. O Python testa as condições de cima para baixo e roda só o bloco da primeira que for verdadeira. Se o número não é maior que zero (o `if` falhou) nem menor que zero (o `elif` falhou), ele só pode ser zero, e por isso o `else` dispensa uma terceira comparação.

Repare que os operadores são `>` e `<`, sem o sinal de igual. Com `>=` no primeiro teste, o zero seria classificado como positivo.
:::teste Número positivo
```entrada
8
```
```saida
Positivo
```
:::teste Número negativo
```entrada
-3.5
```
```saida
Negativo
```
:::teste Zero
```entrada
0
```
```saida
Zero
```
:::teste Positivo bem pequeno
```entrada
0.01
```
```saida
Positivo
```
