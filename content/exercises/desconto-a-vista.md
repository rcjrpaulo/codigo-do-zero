---
title: Desconto para pagamento à vista
description: Exercício resolvido de Python com input(), float e f-string. Leia o preço de um produto e mostre o desconto de 10% e o preço à vista com duas casas decimais.
topic: entrada-e-saida
level: easy
---

Uma loja dá 10% de desconto para quem paga à vista.

Faça um programa que leia o preço de um produto (pode ter centavos) e mostre o valor do desconto e o preço à vista, os dois com duas casas decimais.

Exemplo: para a entrada `120`, a saída é:

```output
Desconto: R$ 12.00
Preço à vista: R$ 108.00
```

:::starter
```python
preco = float(input("Preço do produto: "))

```
:::hint
10% de um valor é esse valor multiplicado por 10 e dividido por 100. Guarde o resultado em uma variável: `desconto = preco * 10 / 100`.
:::hint
O preço à vista é o preço menos o desconto. Guarde em outra variável.
:::hint
Para mostrar com duas casas decimais, use f-string com `:.2f` dentro das chaves: `print(f"Desconto: R$ {desconto:.2f}")`.
:::solution
```python
preco = float(input("Preço do produto: "))

desconto = preco * 10 / 100
a_vista = preco - desconto

print(f"Desconto: R$ {desconto:.2f}")
print(f"Preço à vista: R$ {a_vista:.2f}")
```
O `input()` devolve sempre um texto. O `float()` transforma esse texto em número com casas decimais, o que permite digitar preços como `59.9`. Com `int()`, um preço com centavos daria erro.

A conta do desconto multiplica por 10 e divide por 100, que é o que "10 por cento" quer dizer. O preço à vista reaproveita a variável `desconto`, em vez de repetir a conta.

Na f-string, o `:.2f` depois do nome da variável pede o número com exatamente duas casas decimais. Sem ele, o desconto de 120 reais apareceria como `12.0`, e dinheiro se escreve com dois dígitos nos centavos.
:::test Produto de 120 reais
```input
120
```
```output
Desconto: R$ 12.00
Preço à vista: R$ 108.00
```
:::test Produto de 59.90
```input
59.9
```
```output
Desconto: R$ 5.99
Preço à vista: R$ 53.91
```
:::test Produto de 1000 reais
```input
1000
```
```output
Desconto: R$ 100.00
Preço à vista: R$ 900.00
```
:::test Produto de 250.50
```input
250.5
```
```output
Desconto: R$ 25.05
Preço à vista: R$ 225.45
```
