---
titulo: Salário com aumento percentual
descricao: Exercício resolvido de Python com input() e porcentagem. Leia o salário e o percentual de aumento e mostre o valor do aumento e o novo salário com :.2f.
assunto: entrada-e-saida
nivel: medio
---

Faça um programa que leia o salário atual de uma pessoa e, na linha seguinte, o percentual de aumento que ela vai receber. Os dois valores podem ter casas decimais.

Mostre o valor do aumento e o novo salário, com duas casas decimais.

Exemplo: para as entradas `1500` e `10` (um aumento de 10%), a saída é:

```saida
Aumento: R$ 150.00
Novo salário: R$ 1650.00
```

:::inicial
```python
salario = float(input("Salário atual: "))
percentual = float(input("Percentual de aumento: "))

```
:::dica
São dois `input()`, um para cada valor, e os dois precisam de `float()`. No campo **Entradas**, escreva um valor em cada linha.
:::dica
O aumento é o salário multiplicado pelo percentual e dividido por 100: `aumento = salario * percentual / 100`.
:::dica
O novo salário é `salario + aumento`. Mostre as duas linhas com f-string e `:.2f`.
:::solucao
```python
salario = float(input("Salário atual: "))
percentual = float(input("Percentual de aumento: "))

aumento = salario * percentual / 100
novo_salario = salario + aumento

print(f"Aumento: R$ {aumento:.2f}")
print(f"Novo salário: R$ {novo_salario:.2f}")
```
Cada `input()` lê uma linha da entrada, na ordem: primeiro o salário, depois o percentual. O `float()` nos dois permite valores como `3250.4` e percentuais quebrados como `7.5`.

A porcentagem é uma multiplicação seguida de uma divisão por 100. Com salário de 1500 e percentual 10, a conta é 1500 vezes 10, que dá 15000, dividido por 100, que dá 150. O novo salário soma o aumento ao valor original.

O programa funciona também com percentual zero: o aumento sai `0.00` e o salário não muda. O `:.2f` garante as duas casas decimais em todos os casos.
:::teste Aumento de 10%
```entrada
1500
10
```
```saida
Aumento: R$ 150.00
Novo salário: R$ 1650.00
```
:::teste Aumento de 7.5%
```entrada
2000
7.5
```
```saida
Aumento: R$ 150.00
Novo salário: R$ 2150.00
```
:::teste Sem aumento
```entrada
1320
0
```
```saida
Aumento: R$ 0.00
Novo salário: R$ 1320.00
```
:::teste Salário com centavos
```entrada
3250.4
5
```
```saida
Aumento: R$ 162.52
Novo salário: R$ 3412.92
```
