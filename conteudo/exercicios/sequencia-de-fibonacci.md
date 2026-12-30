---
titulo: Sequência de Fibonacci
descricao: Exercício resolvido de Python com for e troca de variáveis. Leia um número N e mostre os N primeiros termos da sequência de Fibonacci, um por linha.
assunto: repeticoes
nivel: medio
---

A sequência de Fibonacci começa com 0 e 1. Dali em diante, cada termo é a soma dos dois anteriores:

0, 1, 1, 2, 3, 5, 8, 13, 21...

O terceiro termo é 0 + 1. O quarto é 1 + 1. O quinto é 1 + 2, e assim por diante.

Faça um programa que leia um número inteiro N (1 ou maior) e mostre os N primeiros termos da sequência, um em cada linha.

Exemplo: para a entrada `7`, a saída é:

```saida
0
1
1
2
3
5
8
```

:::inicial
```python
quantidade = int(input("Quantos termos? "))

```
:::dica
Para calcular o próximo termo, você só precisa lembrar de dois números: o termo da vez e o que vem logo depois dele. Duas variáveis dão conta, uma começando em 0 e a outra em 1.
:::dica
O laço roda `quantidade` vezes: `for contador in range(quantidade):`. Em cada volta, mostre o termo da vez e depois "ande" uma casa na sequência.
:::dica
Para andar uma casa: calcule `soma = atual + proximo`, depois faça `atual = proximo` e, por último, `proximo = soma`. A ordem dessas três linhas importa.
:::solucao
```python
quantidade = int(input("Quantos termos? "))

atual = 0    # o termo que será mostrado nesta volta
proximo = 1  # o termo que vem logo depois

for contador in range(quantidade):
    print(atual)
    soma = atual + proximo
    atual = proximo
    proximo = soma
```
O programa não guarda a sequência inteira. Ele carrega só uma "janela" com dois números vizinhos, `atual` e `proximo`, e empurra essa janela uma casa para a frente a cada volta.

Acompanhe as primeiras voltas. No começo, a janela é 0 e 1: o programa mostra 0. A soma dá 1, e a janela passa a ser 1 e 1: mostra 1. A soma dá 2, e a janela passa a ser 1 e 2: mostra 1. Depois 2 e 3, depois 3 e 5, e a sequência vai aparecendo.

A variável `soma` existe para não perder um valor no caminho. Se você escrever `atual = proximo` e logo depois `proximo = atual + proximo`, a segunda linha já usa o `atual` novo, e a conta sai errada. Guardar a soma antes de mexer nas variáveis evita esse erro, que é o mais comum neste exercício.

O `print()` vem antes das contas, e por isso o primeiro número mostrado é o 0. Se ele ficasse no fim do laço, a sequência começaria no 1 e o zero se perderia.

A variável `contador` não é usada dentro do laço. Ela só serve para o `for` contar as voltas. Com N igual a 1, o laço roda uma vez e mostra só o 0.

O Python permite trocar as duas variáveis em uma linha só, sem a variável `soma`. Ele calcula tudo o que está do lado direito antes de guardar qualquer coisa:

```python
atual = 0
proximo = 1

for contador in range(10):
    print(atual, end=" ")
    atual, proximo = proximo, atual + proximo
```

Nesse exemplo, o `end=" "` troca a quebra de linha do `print()` por um espaço, e os termos saem lado a lado.
:::teste Sete primeiros termos
```entrada
7
```
```saida
0
1
1
2
3
5
8
```
:::teste Só o primeiro termo
```entrada
1
```
```saida
0
```
:::teste Dois termos
```entrada
2
```
```saida
0
1
```
:::teste Doze primeiros termos
```entrada
12
```
```saida
0
1
1
2
3
5
8
13
21
34
55
89
```
