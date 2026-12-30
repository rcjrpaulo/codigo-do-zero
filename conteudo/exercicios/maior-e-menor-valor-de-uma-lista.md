---
titulo: Maior e menor valor de uma lista (sem max e min)
descricao: Exercício resolvido de Python com listas e for. Encontre o maior e o menor valor de uma lista de números sem usar max() nem min(), com solução comentada.
assunto: listas
nivel: medio
---

Faça um programa que leia uma lista de números inteiros e mostre o maior e o menor valor dela, **sem usar** as funções `max()` e `min()`.

Os números chegam todos em uma linha só, separados por espaço, e a lista tem sempre pelo menos um número. O código inicial já faz a leitura: o `split()` corta a linha nos espaços, e o laço transforma cada pedaço em número inteiro e guarda na lista `numeros`.

Exemplo: para a entrada `4 16 8 15`, a saída é:

```saida
Maior: 16
Menor: 4
```

:::inicial
```python
numeros = []
for parte in input("Números separados por espaço: ").split():
    numeros.append(int(parte))

```
:::dica
Pense em como você faria com uma pilha de cartas numeradas: segura a primeira na mão e vai comparando com as outras. Sempre que aparece uma maior, você troca a carta da mão.
:::dica
Crie duas variáveis, `maior` e `menor`, e comece as duas com o primeiro item da lista: `numeros[0]`. Não comece com zero.
:::dica
Percorra a lista com `for numero in numeros:`. Dentro do laço, use dois `if` separados: `if numero > maior:` atualiza o `maior`, e `if numero < menor:` atualiza o `menor`.
:::solucao
```python
numeros = []
for parte in input("Números separados por espaço: ").split():
    numeros.append(int(parte))

# o primeiro item é o "campeão provisório" das duas disputas
maior = numeros[0]
menor = numeros[0]

for numero in numeros:
    if numero > maior:
        maior = numero
    if numero < menor:
        menor = numero

print(f"Maior: {maior}")
print(f"Menor: {menor}")
```
A técnica é a do campeão provisório. O primeiro número da lista começa como o maior e também como o menor. Depois, cada número da lista desafia os dois: se for maior que o campeão atual, toma o lugar dele. Se for menor que o menor atual, toma esse outro lugar.

Acompanhe com a lista 4, 16, 8, 15. As duas variáveis começam em 4. O 16 é maior que 4, então `maior` vira 16. O 8 não ganha de ninguém. O 15 também não. No fim, `maior` vale 16 e `menor` vale 4.

O erro mais comum é começar com `maior = 0`. Parece inocente, mas quebra quando todos os números são negativos: em uma lista com -5, -2 e -9, nenhum deles é maior que zero, e o programa responderia 0, um valor que nem está na lista. Começar com `numeros[0]` funciona sempre, porque o ponto de partida é um valor que existe de verdade.

Os dois testes são `if` separados, e não `if` com `elif`. Cada número precisa passar pelas duas comparações.

O laço compara o primeiro item com ele mesmo na primeira volta. Não tem problema: a comparação dá falso e nada muda.

Fora do exercício, use as funções prontas do Python. Elas fazem essa mesma busca por dentro:

```python
numeros = [4, 16, 8, 15]

print(max(numeros))
print(min(numeros))
```

Tanto a versão manual quanto `max()` e `min()` dão erro com uma lista vazia, porque não existe "maior valor" de nada. Por isso o enunciado garante pelo menos um número.
:::teste Lista com quatro números
```entrada
4 16 8 15
```
```saida
Maior: 16
Menor: 4
```
:::teste Só números negativos
```entrada
-5 -2 -9
```
```saida
Maior: -2
Menor: -9
```
:::teste Lista com um número só
```entrada
7
```
```saida
Maior: 7
Menor: 7
```
:::teste Valores repetidos e o maior no começo
```entrada
30 9 9 1 1 12
```
```saida
Maior: 30
Menor: 1
```
