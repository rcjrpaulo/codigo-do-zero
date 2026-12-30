---
titulo: "Caixa eletrônico: quantas notas entregar"
descricao: Exercício resolvido de Python com input(), divisão inteira e resto. Leia o valor do saque e calcule quantas notas de 100, 50 e 10 e moedas de 1 entregar.
assunto: entrada-e-saida
nivel: dificil
---

Um caixa eletrônico de brinquedo tem notas de 100, 50 e 10 reais e moedas de 1 real. Ele sempre entrega o saque com a **menor quantidade possível** de notas e moedas: primeiro as notas de 100, depois as de 50, depois as de 10 e, por último, as moedas.

Faça um programa que leia o valor do saque (um número inteiro) e mostre quantas notas de cada tipo e quantas moedas o caixa entrega.

Exemplo: para a entrada `387`, a saída é:

```saida
Notas de 100: 3
Notas de 50: 1
Notas de 10: 3
Moedas de 1: 7
```

Quando um tipo de nota não é usado, a linha aparece com zero.

:::inicial
```python
valor = int(input("Valor do saque: "))

```
:::dica
A divisão inteira `//` diz quantas notas cabem no valor, e o resto `%` diz quanto ainda falta entregar. Para as notas de 100: `valor // 100` e `valor % 100`.
:::dica
Guarde o que sobrou em uma variável, por exemplo `resto = valor % 100`. As notas de 50 são calculadas em cima do resto, e não do valor inteiro: `resto // 50`.
:::dica
Depois de cada tipo de nota, atualize o resto: `resto = resto % 50`. No fim, o que sobrar depois das notas de 10 é a quantidade de moedas de 1.
:::solucao
```python
valor = int(input("Valor do saque: "))

notas_100 = valor // 100
resto = valor % 100

notas_50 = resto // 50
resto = resto % 50

notas_10 = resto // 10
moedas_1 = resto % 10

print(f"Notas de 100: {notas_100}")
print(f"Notas de 50: {notas_50}")
print(f"Notas de 10: {notas_10}")
print(f"Moedas de 1: {moedas_1}")
```
O programa repete a mesma dupla de contas para cada tipo de nota: `//` descobre quantas notas cabem, e `%` descobre quanto sobrou para o próximo tipo.

Acompanhe com 387. Cabem 3 notas de 100, e sobram 87. Em 87 cabe 1 nota de 50, e sobram 37. Em 37 cabem 3 notas de 10, e sobram 7, que são entregues em moedas de 1.

A variável `resto` é atualizada no caminho: em `resto = resto % 50`, o Python calcula o lado direito com o valor antigo (87) e guarda o resultado (37) no mesmo nome. Começar pelas notas maiores é o que garante a menor quantidade de notas.

Para conferir qualquer resposta, some tudo de volta: 3 × 100 + 1 × 50 + 3 × 10 + 7 × 1 = 387.
:::teste Saque de 387 reais
```entrada
387
```
```saida
Notas de 100: 3
Notas de 50: 1
Notas de 10: 3
Moedas de 1: 7
```
:::teste Saque de 100 reais
```entrada
100
```
```saida
Notas de 100: 1
Notas de 50: 0
Notas de 10: 0
Moedas de 1: 0
```
:::teste Saque de 49 reais
```entrada
49
```
```saida
Notas de 100: 0
Notas de 50: 0
Notas de 10: 4
Moedas de 1: 9
```
:::teste Saque de 1260 reais
```entrada
1260
```
```saida
Notas de 100: 12
Notas de 50: 1
Notas de 10: 1
Moedas de 1: 0
```
:::teste Saque de 5 reais
```entrada
5
```
```saida
Notas de 100: 0
Notas de 50: 0
Notas de 10: 0
Moedas de 1: 5
```
