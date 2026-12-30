---
titulo: Inverter uma lista sem usar reverse
descricao: Exercício resolvido de Python com listas, índices e range() de trás para frente. Monte uma lista invertida sem usar reverse() nem a fatia [::-1].
assunto: listas
nivel: dificil
---

Faça um programa que leia uma lista de números inteiros e mostre uma lista nova com os mesmos números na ordem contrária: o último vira o primeiro, o penúltimo vira o segundo, e assim por diante.

Para treinar índices, resolva **sem usar** o método `reverse()`, a função `reversed()` e a fatia `[::-1]`.

Os números chegam todos em uma linha só, separados por espaço. O código inicial já faz a leitura: o `split()` corta a linha nos espaços, e o laço transforma cada pedaço em número e guarda na lista `numeros`.

Mostre a lista nova com `print()`.

Exemplo: para a entrada `4 8 15 16`, a saída é:

```saida
[16, 15, 8, 4]
```

:::inicial
```python
numeros = []
for parte in input("Números separados por espaço: ").split():
    numeros.append(int(parte))

```
:::dica
Monte uma lista nova, que começa vazia. Se você pegar os itens da lista original de trás para frente e for guardando com `append()`, a lista nova já nasce invertida.
:::dica
Em uma lista com 4 itens, as posições vão de 0 a 3. A última posição é sempre `len(numeros) - 1`. Você precisa de um laço que passe pelas posições 3, 2, 1 e 0, nessa ordem.
:::dica
O `range()` aceita um terceiro valor, o passo. `range(len(numeros) - 1, -1, -1)` começa na última posição, anda de um em um para trás e para antes do -1, ou seja, no 0. Dentro do laço: `invertida.append(numeros[posicao])`.
:::solucao
```python
numeros = []
for parte in input("Números separados por espaço: ").split():
    numeros.append(int(parte))

invertida = []

# posições da última até a primeira: ..., 2, 1, 0
for posicao in range(len(numeros) - 1, -1, -1):
    invertida.append(numeros[posicao])

print(invertida)
```
A ideia é ler a lista original de trás para frente e copiar cada item para o fim de uma lista nova.

O trabalho todo está no `range()` com três valores: onde começa, onde para e de quanto em quanto anda.

- **Começa** em `len(numeros) - 1`. As posições de uma lista começam no zero, então uma lista com 4 itens tem as posições 0, 1, 2 e 3. A última é sempre o tamanho menos um.
- **Para** antes do -1. O `range()` nunca entrega o valor de parada. Para a posição 0 entrar na fila, a parada precisa ser um passo depois dela, e andando para trás isso é o -1.
- **Anda** de -1 em -1, ou seja, voltando uma posição por vez.

Acompanhe com 4, 8, 15, 16. O `range(3, -1, -1)` entrega 3, 2, 1 e 0. Na posição 3 está o 16, que vai para a lista nova. Depois o 15, da posição 2. Depois o 8 e, por último, o 4. Resultado: `[16, 15, 8, 4]`.

Os erros mais comuns estão nesses três valores:

- Começar em `len(numeros)`. Essa posição não existe, e o Python para com `IndexError`.
- Parar em `0`. O laço termina na posição 1, e o primeiro item da lista fica de fora.
- Esquecer o terceiro valor. Sem o passo negativo, o `range()` tenta contar para cima a partir de um número maior que a parada, e não entrega nada.

Outro caminho, sem mexer com posições, é percorrer a lista na ordem normal e colocar cada item no **começo** da lista nova, com `insert(0, numero)`. Quem chega por último fica na frente.

No dia a dia, você vai usar os atalhos que o exercício proibiu:

```python
numeros = [4, 8, 15, 16]

print(numeros[::-1])

numeros.reverse()
print(numeros)
```

A fatia `[::-1]` cria uma lista **nova** invertida e deixa a original como estava. O método `reverse()` inverte a **própria** lista e não devolve nada. Por isso `print(numeros.reverse())` mostra `None`, uma pegadinha conhecida.
:::teste Lista com quatro números
```entrada
4 8 15 16
```
```saida
[16, 15, 8, 4]
```
:::teste Lista com um número só
```entrada
7
```
```saida
[7]
```
:::teste Lista com cinco números
```entrada
1 2 3 4 5
```
```saida
[5, 4, 3, 2, 1]
```
:::teste Valores repetidos e negativos
```entrada
5 5 -2 0
```
```saida
[0, -2, 5, 5]
```
