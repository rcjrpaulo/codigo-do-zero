---
titulo: Percorrendo listas com for
descricao: Passe por todos os itens de uma lista com for, some, conte e filtre valores, e use enumerate quando precisar também da posição.
minutos: 30
status: completo
objetivos:
  - Percorrer uma lista com for
  - Somar, contar e filtrar itens
  - Usar enumerate para ter posição e valor
  - Usar sum, min e max
---

## Um item de cada vez

Guardar valores em uma lista só vale a pena porque dá para trabalhar com **todos** eles de uma vez. Fazer algo com cada item de uma lista se chama **percorrer** a lista, e o comando para isso você já conhece: o `for`.

```python
frutas = ["banana", "maçã", "uva"]

for fruta in frutas:
    print(f"Eu gosto de {fruta}.")
```

Leia assim: "para cada fruta da lista frutas, rode o bloco". A cada volta, a variável `fruta` recebe o próximo item: primeiro `banana`, depois `maçã`, depois `uva`. Quando os itens acabam, o laço termina.

É o mesmo `for` das aulas de repetição. Lá, a sequência percorrida era um `range()`. Aqui é uma lista. O `for` funciona com qualquer sequência.

> [!dica] Um costume que ajuda a ler: lista com nome no plural e variável do laço no singular. `for nota in notas`, `for nome in nomes`, `for preco in precos`.

## Somar e contar

Os padrões de contador e acumulador funcionam do mesmo jeito. A diferença é que os valores vêm da lista, e não mais de um `input()` a cada volta:

```python
precos = [4.5, 12.0, 3.25, 20.0]

total = 0
for preco in precos:
    total += preco

print(f"Total: R$ {total:.2f}")
```

Um contador com condição:

```python
notas = [7.5, 4.0, 9.0, 6.5, 8.0]

aprovados = 0
for nota in notas:
    if nota >= 7:
        aprovados += 1

print(f"Notas a partir de 7: {aprovados} de {len(notas)}")
```

## O maior e o menor

Vale a ideia do campeonato: o primeiro item começa como campeão, e cada item seguinte desafia.

```python
temperaturas = [22, 31, 27, 35, 29]

maior = temperaturas[0]
for temperatura in temperaturas:
    if temperatura > maior:
        maior = temperatura

print(f"Maior temperatura: {maior}")
```

## sum(), min() e max()

Somar, achar o menor e achar o maior são tarefas tão comuns que o Python já traz prontas:

```python
notas = [7.5, 4.0, 9.0, 6.5, 8.0]

print(sum(notas))
print(min(notas))
print(max(notas))

media = sum(notas) / len(notas)
print(f"Média: {media:.1f}")
```

- `sum(lista)` devolve a soma dos itens.
- `min(lista)` devolve o menor. `max(lista)` devolve o maior.

No dia a dia, use esses comandos. Então para que escrever o laço? Porque o laço resolve o que eles não resolvem: somar **só** os valores acima de 100, contar quantos passaram, achar em que **posição** está o maior. Quem entende o laço consegue adaptar.

> [!atencao] `min()` e `max()` precisam de pelo menos um item. Com uma lista vazia, dão `ValueError`. E a média de uma lista vazia divide por zero.

## Quando você precisa da posição

O `for item in lista` entrega os itens, mas não diz em que posição cada um está. Uma saída é percorrer os **índices**, com `range(len(lista))`:

```python
nomes = ["Ana", "Beto", "Caio"]

for i in range(len(nomes)):
    print(i, nomes[i])
```

O `len(nomes)` vale 3, então o `range(3)` entrega 0, 1 e 2: exatamente os índices da lista.

Esse formato é necessário quando você quer **alterar** os itens. Mudar a variável do laço não muda a lista:

```python
precos = [10, 20, 30]

for preco in precos:
    preco = preco * 2

print(precos)
```

A lista ficou igual. A variável `preco` recebe uma cópia do valor de cada item, e mexer nela não mexe na lista. Para alterar de verdade, use o índice:

```python
precos = [10, 20, 30]

for i in range(len(precos)):
    precos[i] = precos[i] * 2

print(precos)
```

## enumerate(): posição e item juntos

Quando você só quer **mostrar** a posição junto com o item, existe um jeito mais limpo: o `enumerate()`. Com ele, o `for` usa **duas variáveis**, separadas por vírgula. A primeira recebe a posição e a segunda recebe o item:

```python
nomes = ["Ana", "Beto", "Caio"]

for posicao, nome in enumerate(nomes):
    print(posicao, nome)
```

A contagem começa do 0, como os índices. Para uma lista numerada do jeito que as pessoas contam, peça para começar do 1 com `start=1`:

```python
musicas = ["Asa Branca", "Garota de Ipanema", "Trem das Onze"]

for numero, musica in enumerate(musicas, start=1):
    print(f"{numero}. {musica}")
```

## Criando uma lista filtrada

Filtrar é montar uma lista nova só com os itens que passam em um teste. A receita junta três coisas que você já sabe: lista vazia, `for` com `if`, e `append()`.

```python
idades = [15, 22, 8, 34, 17, 40]

adultos = []
for idade in idades:
    if idade >= 18:
        adultos.append(idade)

print(adultos)
print(idades)
```

A lista original continua inteira. A nova tem só quem passou no teste.

A mesma receita, sem o `if`, cria uma lista **transformada**:

```python
precos = [10.0, 25.0, 8.0]

com_desconto = []
for preco in precos:
    com_desconto.append(preco * 0.9)

print(com_desconto)
```

## Erros comuns

Usar o item como se fosse índice. No `for nota in notas`, a variável já **é** o item. Escrever `notas[nota]` pede a posição de número igual ao valor:

```python erro=IndexError
pontos = [10, 20, 30]

for ponto in pontos:
    print(pontos[ponto])
```

Esquecer o `range()` ao percorrer índices. O `len()` devolve um número, e o `for` não percorre um número:

```python erro=TypeError
nomes = ["Ana", "Beto"]

for i in len(nomes):
    print(nomes[i])
```

Remover itens da lista que está sendo percorrida. A lista encolhe no meio do caminho, o `for` se perde e pula itens:

```python
numeros = [2, 4, 6, 7, 8]

for numero in numeros:
    if numero % 2 == 0:
        numeros.remove(numero)

print(numeros)
```

Sobraram números pares. Quando quiser tirar itens, faça ao contrário: monte uma **lista nova** com os que devem ficar, como na receita do filtro.

## Resumo

- `for item in lista:` percorre a lista, entregando um item por volta.
- Contadores e acumuladores funcionam igual: a variável nasce antes do laço e muda dentro dele.
- `sum()`, `min()` e `max()` dão a soma, o menor e o maior item.
- `for i in range(len(lista)):` percorre os índices. Use para alterar itens: `lista[i] = ...`.
- `for posicao, item in enumerate(lista):` entrega posição e item. Com `start=1`, a contagem começa do 1.
- Para filtrar, crie uma lista vazia e use `append()` dentro de um `if`.
- Não remova itens da lista que o `for` está percorrendo.

:::exercicio lista-numerada
titulo: Tarefas numeradas

O código inicial lê uma quantidade de tarefas e guarda todas na lista `tarefas`. Complete o programa para mostrar cada tarefa em uma linha, numerada a partir do 1.

Para as entradas `3`, `estudar`, `lavar a louça` e `regar as plantas`, a saída é:

```saida
1. estudar
2. lavar a louça
3. regar as plantas
```

:::inicial
```python
quantidade = int(input("Quantas tarefas? "))

tarefas = []
for i in range(quantidade):
    tarefas.append(input("Tarefa: "))

# Mostre as tarefas numeradas a partir daqui
```
:::dica
Você precisa do número e do item ao mesmo tempo. O `enumerate()` entrega os dois.
:::dica
Para a numeração começar no 1, use `enumerate(tarefas, start=1)`. O `for` fica com duas variáveis: `for numero, tarefa in ...`.
:::dica
Dentro do laço, uma f-string monta a linha: `print(f"{numero}. {tarefa}")`.
:::solucao
```python
quantidade = int(input("Quantas tarefas? "))

tarefas = []
for i in range(quantidade):
    tarefas.append(input("Tarefa: "))

for numero, tarefa in enumerate(tarefas, start=1):
    print(f"{numero}. {tarefa}")
```
O primeiro laço monta a lista e o segundo mostra. O `enumerate(tarefas, start=1)` entrega pares de número e item: 1 com a primeira tarefa, 2 com a segunda, e assim por diante. As duas variáveis do `for` recebem esses dois valores a cada volta.

Outra solução usa os índices: `for i in range(len(tarefas)):` e, dentro, `print(f"{i + 1}. {tarefas[i]}")`. Funciona igual, com um pouco mais de conta.
:::teste Três tarefas
```entrada
3
estudar
lavar a louça
regar as plantas
```
```saida
1. estudar
2. lavar a louça
3. regar as plantas
```
:::teste Uma tarefa
```entrada
1
dormir cedo
```
```saida
1. dormir cedo
```
:::teste Quatro tarefas
```entrada
4
a
b
c
d
```
```saida
1. a
2. b
3. c
4. d
```
:::fim

:::exercicio somar-sem-sum
titulo: Some sem usar sum()

O código inicial lê os valores das contas do mês e guarda na lista `contas`. Calcule o total percorrendo a lista com `for`, **sem usar** o comando `sum()`, e mostre com duas casas decimais.

Para as entradas `3`, `120.5`, `89.9` e `45`, a saída é:

```saida
Total: R$ 255.40
```

:::inicial
```python
quantidade = int(input("Quantas contas? "))

contas = []
for i in range(quantidade):
    contas.append(float(input("Valor: ")))

# Calcule e mostre o total a partir daqui
```
:::dica
É o acumulador de sempre: uma variável `total = 0`, criada antes do laço.
:::dica
Percorra a lista com `for conta in contas:` e, dentro do bloco, `total += conta`.
:::dica
O `print(f"Total: R$ {total:.2f}")` fica depois do laço, sem recuo.
:::solucao
```python
quantidade = int(input("Quantas contas? "))

contas = []
for i in range(quantidade):
    contas.append(float(input("Valor: ")))

total = 0
for conta in contas:
    total += conta

print(f"Total: R$ {total:.2f}")
```
O acumulador começa em zero e recebe cada valor da lista, um por volta. É exatamente o que o `sum()` faz por dentro. Fazer à mão uma vez ajuda a entender o comando pronto e, mais importante, a adaptar quando a soma tiver alguma condição. Se a lista estiver vazia, o laço não roda e o total fica em `0.00`.
:::teste Três contas
```entrada
3
120.5
89.9
45
```
```saida
Total: R$ 255.40
```
:::teste Uma conta
```entrada
1
59.99
```
```saida
Total: R$ 59.99
```
:::teste Nenhuma conta
```entrada
0
```
```saida
Total: R$ 0.00
```
:::fim

:::exercicio so-os-pares
titulo: Uma lista só com os pares

O código inicial lê números inteiros e guarda na lista `numeros`. Crie uma lista nova, chamada `pares`, só com os números pares, na mesma ordem em que aparecem. Mostre a lista `pares`.

Para as entradas `5`, `4`, `7`, `10`, `3` e `8`, a saída é:

```saida
[4, 10, 8]
```

:::inicial
```python
quantidade = int(input("Quantos números? "))

numeros = []
for i in range(quantidade):
    numeros.append(int(input("Número: ")))

# Monte e mostre a lista pares a partir daqui
```
:::dica
Comece com a lista nova vazia: `pares = []`.
:::dica
Percorra `numeros` com `for`. Um número é par quando `numero % 2 == 0`.
:::dica
Dentro do `if`, guarde o número na lista nova: `pares.append(numero)`. No fim, fora do laço, `print(pares)`.
:::solucao
```python
quantidade = int(input("Quantos números? "))

numeros = []
for i in range(quantidade):
    numeros.append(int(input("Número: ")))

pares = []
for numero in numeros:
    if numero % 2 == 0:
        pares.append(numero)

print(pares)
```
É a receita do filtro: lista vazia antes do laço, um `if` que decide quem passa e um `append()` para guardar. Como o `for` percorre a lista original do começo ao fim, os pares entram na lista nova na mesma ordem. A lista `numeros` não é alterada. Se nenhum número for par, a lista `pares` continua vazia e aparece como `[]`.
:::teste Três pares em cinco números
```entrada
5
4
7
10
3
8
```
```saida
[4, 10, 8]
```
:::teste Nenhum par
```entrada
3
1
3
5
```
```saida
[]
```
:::teste Com zero e negativo
```entrada
4
0
-2
-3
6
```
```saida
[0, -2, 6]
```
:::fim

:::exercicio maior-venda
titulo: A maior venda e o dia dela

O código inicial lê o valor vendido em cada dia e guarda na lista `vendas`, que tem pelo menos um valor. Sem usar `max()`, descubra a maior venda e em que dia ela aconteceu. O primeiro valor é o dia 1. Se houver empate, vale o primeiro dia.

Para as entradas `4`, `300`, `950`, `420` e `700`, a saída é:

```saida
Maior venda: 950 (dia 2)
```

:::inicial
```python
dias = int(input("Quantos dias? "))

vendas = []
for i in range(dias):
    vendas.append(int(input("Venda do dia: ")))

# Descubra a maior venda e o dia dela a partir daqui
```
:::dica
São duas variáveis para guardar: o maior valor até agora e o dia dele. Comece com o primeiro item: `maior = vendas[0]` e `dia_da_maior = 1`.
:::dica
Para saber o dia de cada venda, percorra com `for dia, venda in enumerate(vendas, start=1):`.
:::dica
Dentro do laço, se `venda > maior`, atualize as duas variáveis: o novo maior e o dia em que ele aconteceu.
:::solucao
```python
dias = int(input("Quantos dias? "))

vendas = []
for i in range(dias):
    vendas.append(int(input("Venda do dia: ")))

maior = vendas[0]
dia_da_maior = 1

for dia, venda in enumerate(vendas, start=1):
    if venda > maior:
        maior = venda
        dia_da_maior = dia

print(f"Maior venda: {maior} (dia {dia_da_maior})")
```
O `max()` devolveria só o valor, sem dizer onde ele está. Com o laço, o programa guarda as duas informações juntas: cada vez que aparece uma venda maior que a campeã, ele troca o valor **e** anota o dia. A comparação usa `>` e não `>=`: em caso de empate a condição dá falso, e o primeiro dia continua como resposta.
:::teste Maior venda no dia 2
```entrada
4
300
950
420
700
```
```saida
Maior venda: 950 (dia 2)
```
:::teste Empate fica com o primeiro dia
```entrada
3
500
800
800
```
```saida
Maior venda: 800 (dia 2)
```
:::teste Um dia só
```entrada
1
120
```
```saida
Maior venda: 120 (dia 1)
```
:::teste Maior venda no último dia
```entrada
5
10
20
30
40
50
```
```saida
Maior venda: 50 (dia 5)
```
:::fim

:::quiz
? Em `for nome in nomes:`, o que a variável `nome` recebe a cada volta?
- O índice do item
+ O próprio item da lista
- A lista inteira
= O for entrega os itens, um por volta. Para ter o índice, use range(len(lista)) ou enumerate.

? O que `sum([2, 3, 5]) / len([2, 3, 5])` calcula?
- A soma dos itens
- A quantidade de itens
+ A média dos itens
= sum dá a soma (10) e len dá a quantidade (3). Soma dividida pela quantidade é a média.

? O que o `enumerate(lista, start=1)` entrega a cada volta do for?
+ Um número, contando a partir do 1, e o item
- Só os itens, começando do segundo
- Só os índices
= O enumerate entrega pares de posição e item. O start=1 faz a contagem começar do 1 em vez do 0.

? Dentro de `for preco in precos:`, a linha `preco = preco * 2` muda a lista?
- Sim, todos os itens dobram
+ Não, a lista continua igual
- Só o primeiro item muda
= A variável do laço recebe o valor do item, e mexer nela não mexe na lista. Para alterar, use o índice: `precos[i] = precos[i] * 2`.
:::fim
