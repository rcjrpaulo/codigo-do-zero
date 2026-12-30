---
titulo: Dividir a conta do restaurante
descricao: Exercício resolvido de Python com input(), int e float. Some os 10% de serviço à conta do restaurante e divida o total igualmente entre os amigos.
assunto: entrada-e-saida
nivel: medio
---

Um grupo de amigos foi a um restaurante e vai dividir a conta igualmente. O restaurante cobra 10% de taxa de serviço sobre o valor consumido.

Faça um programa que leia o valor consumido (pode ter centavos) e, na linha seguinte, o número de pessoas (um inteiro). Mostre o total com a taxa de serviço e quanto cada pessoa paga, com duas casas decimais.

Exemplo: para as entradas `150` e `4`, a saída é:

```saida
Total com serviço: R$ 165.00
Cada um paga: R$ 41.25
```

:::inicial
```python
consumo = float(input("Valor consumido: "))
pessoas = int(input("Número de pessoas: "))

```
:::dica
Faça uma conta de cada vez. Primeiro calcule a taxa de serviço: 10% do consumo, ou seja, `consumo * 10 / 100`.
:::dica
O total é o consumo mais a taxa. Guarde em uma variável `total`, porque você vai usar esse valor duas vezes: para mostrar e para dividir.
:::dica
Cada pessoa paga `total / pessoas`. Mostre as duas linhas com f-string e `:.2f`.
:::solucao
```python
consumo = float(input("Valor consumido: "))
pessoas = int(input("Número de pessoas: "))

servico = consumo * 10 / 100
total = consumo + servico
por_pessoa = total / pessoas

print(f"Total com serviço: R$ {total:.2f}")
print(f"Cada um paga: R$ {por_pessoa:.2f}")
```
Os dois valores lidos têm tipos diferentes de propósito: o consumo é dinheiro e pode ter centavos (`float`), e o número de pessoas é sempre inteiro (`int`).

O programa resolve o problema em três passos pequenos, cada um guardado em uma variável: a taxa, o total e a parte de cada um. Fica fácil de ler e de conferir. Um erro comum é dividir o consumo pelas pessoas e esquecer a taxa, ou somar a taxa só depois de dividir e mostrar o total errado.

A divisão `/` pode gerar muitas casas decimais (200 reais mais a taxa, divididos por 3, dá 73.3333...). O `:.2f` arredonda para duas casas só na hora de mostrar.
:::teste Quatro amigos, 150 reais
```entrada
150
4
```
```saida
Total com serviço: R$ 165.00
Cada um paga: R$ 41.25
```
:::teste Três amigos, divisão quebrada
```entrada
200
3
```
```saida
Total com serviço: R$ 220.00
Cada um paga: R$ 73.33
```
:::teste Uma pessoa sozinha
```entrada
80
1
```
```saida
Total com serviço: R$ 88.00
Cada um paga: R$ 88.00
```
:::teste Consumo com centavos
```entrada
90.4
2
```
```saida
Total com serviço: R$ 99.44
Cada um paga: R$ 49.72
```
