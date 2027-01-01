---
title: Calcular o troco de uma compra
description: Exercício resolvido de Python com print() e contas. Calcule o total e o troco de uma compra e treine a ordem das operações e o uso de parênteses.
topic: primeiros-passos
level: medium
---

Na papelaria, você comprou 3 cadernos de 14 reais cada e 5 canetas de 2 reais cada. Pagou com uma nota de 100 reais.

Faça o Python calcular e mostrar o total da compra e o troco, exatamente neste formato:

```output
Total da compra: 52
Troco: 48
```

Não faça as contas de cabeça: escreva as contas dentro do `print()` e deixe o Python calcular.

:::starter
```python
# Linha 1: o total da compra

# Linha 2: o troco
```
:::hint
Para mostrar um texto e o resultado de uma conta na mesma linha, separe os dois com vírgula: `print("Total da compra:", conta)`.
:::hint
O total é `3 * 14 + 5 * 2`. A multiplicação é feita antes da soma, então aqui não precisa de parênteses.
:::hint
O troco é 100 menos o total **inteiro**. Para a soma ser feita antes da subtração, coloque o total entre parênteses: `100 - (3 * 14 + 5 * 2)`.
:::solution
```python
print("Total da compra:", 3 * 14 + 5 * 2)
print("Troco:", 100 - (3 * 14 + 5 * 2))
```
Na primeira linha, o Python faz as duas multiplicações antes da soma: `42 + 10`, que dá 52. É a mesma ordem da matemática.

Na segunda linha, os parênteses são obrigatórios. Sem eles, a conta `100 - 3 * 14 + 5 * 2` vira `100 - 42 + 10`, que dá 68: os 10 reais das canetas seriam **somados** ao troco em vez de descontados. Com os parênteses, o total é calculado primeiro e só depois é tirado dos 100 reais.
:::test Total e troco
```output
Total da compra: 52
Troco: 48
```
