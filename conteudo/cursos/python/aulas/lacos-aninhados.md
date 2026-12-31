---
titulo: Laços dentro de laços
descricao: Coloque um laço dentro de outro para trabalhar com linhas e colunas, desenhar figuras com texto e montar tabelas como a tabuada completa.
minutos: 30
status: completo
objetivos:
  - Escrever um for dentro de outro
  - Acompanhar a ordem em que as voltas acontecem
  - Desenhar figuras de texto com laços
  - Usar print com end dentro de laços
---

## Um laço dentro de outro

Você já colocou `if` dentro de `for`. O bloco de um laço aceita qualquer comando, inclusive **outro laço**. Isso se chama laço aninhado, e aparece sempre que existe uma repetição dentro de outra: as poltronas de cada fileira, as aulas de cada dia, as colunas de cada linha.

Um cinema pequeno tem 2 fileiras, e cada fileira tem 3 poltronas:

```python
for fileira in range(1, 3):
    for poltrona in range(1, 4):
        print(f"Fileira {fileira}, poltrona {poltrona}")
```

O laço de fora é o **externo**. O de dentro é o **interno**. A regra que explica tudo:

**Para cada volta do laço externo, o laço interno roda inteiro, do começo ao fim.**

Olhe a saída de novo. A fileira fica parada no 1 enquanto a poltrona passa por 1, 2 e 3. Só então a fileira muda para 2, e a poltrona **recomeça** do 1. É como um relógio: o ponteiro dos minutos dá uma volta completa para o das horas andar um passo.

## Quantas vezes o bloco de dentro roda

Basta multiplicar: 2 voltas do externo vezes 3 voltas do interno dão 6 execuções do `print()`.

```python
contador = 0

for fileira in range(10):
    for poltrona in range(12):
        contador += 1

print(f"O bloco de dentro rodou {contador} vezes.")
```

> [!nota] Esse número cresce depressa. Um laço de 1000 voltas dentro de outro de 1000 voltas roda o bloco um milhão de vezes. Se um programa com laços aninhados ficar lento, a causa costuma ser essa.

## O recuo diz quem está dentro de quem

Com dois laços, existem três lugares onde uma linha pode ficar, e o recuo decide qual é:

```python
for dia in range(1, 3):
    print(f"Dia {dia}")
    for refeicao in range(1, 4):
        print(f"  Refeição {refeicao}")
    print("  Boa noite!")

print("Fim da viagem")
```

- Com **8 espaços**, a linha pertence ao laço interno: roda uma vez por refeição.
- Com **4 espaços**, pertence só ao laço externo: roda uma vez por dia, antes ou depois do interno.
- **Sem recuo**, está fora dos dois: roda uma vez, no fim.

## Escrevendo na mesma linha

Para desenhar com texto, você precisa colocar vários caracteres na mesma linha. Na aula de formatação você viu o `end`, que troca a quebra de linha do fim do `print()`:

```python
for coluna in range(8):
    print("*", end="")

print()
print("Linha de baixo")
```

Os oito asteriscos ficaram grudados porque cada `print()` terminou com um texto vazio, em vez de pular a linha. O `print()` vazio depois do laço é quem **fecha a linha**. Sem ele, o próximo texto continuaria ao lado dos asteriscos.

## Linhas e colunas

Juntando as duas ideias, dá para desenhar uma grade. O laço externo cuida das **linhas** e o interno cuida das **colunas** de cada linha. Um mapa de sala com 3 fileiras de 6 lugares:

```python
for fileira in range(3):
    for lugar in range(6):
        print("[ ]", end="")
    print()
```

Leia o bloco do laço externo como uma receita para **uma linha**: desenhe 6 lugares lado a lado e depois feche a linha. O laço externo repete essa receita 3 vezes.

O `print()` vazio tem 4 espaços de recuo. Ele está dentro do laço externo e fora do interno: roda uma vez no fim de cada fileira.

## Quando o laço de dentro depende do de fora

O `range()` do laço interno pode usar a variável do laço externo. Assim cada linha fica com um tamanho diferente:

```python
for linha in range(1, 5):
    for numero in range(1, linha + 1):
        print(numero, end=" ")
    print()
```

Na linha 1, o laço interno vai de 1 a 1. Na linha 2, de 1 a 2. Na linha 4, de 1 a 4. O desenho vira uma escada.

## Tabelas

Laços aninhados também montam tabelas: uma linha para cada valor do laço externo, uma coluna para cada valor do interno. Com a largura fixa `:>4`, que você viu na aula de formatação, os números ficam alinhados:

```python
for linha in range(1, 5):
    for coluna in range(1, 6):
        print(f"{linha * coluna:>4}", end="")
    print()
```

Cada número é o resultado de `linha * coluna`. A tabela inteira de multiplicação saiu de quatro linhas de código.

## break em laços aninhados

O `break` encerra apenas **o laço em que ele está**. Dentro do laço interno, ele interrompe só o interno, e o externo continua com a próxima volta:

```python
for fileira in range(1, 4):
    for poltrona in range(1, 6):
        if poltrona == 3:
            break
        print(f"Fileira {fileira}, poltrona {poltrona}")
```

Em cada fileira o laço interno parou na poltrona 3, mas as três fileiras apareceram.

## Erros comuns

Colocar o `print()` vazio dentro do laço interno. Ele fecha a linha depois de cada caractere, e o desenho vira uma coluna:

```python
for linha in range(2):
    for coluna in range(3):
        print("*", end="")
        print()
```

Esquecer o `print()` vazio. Nada fecha as linhas e tudo sai em uma linha só:

```python
for linha in range(2):
    for coluna in range(3):
        print("*", end="")
```

Usar o mesmo nome de variável nos dois laços. O laço interno escreve por cima do valor do externo, e você perde a conta de em que linha está:

```python
for i in range(1, 3):
    for i in range(1, 4):
        print(i, end=" ")
    print(f"<- fim da linha {i}")
```

As duas linhas dizem "fim da linha 3", porque quando o laço interno acaba o `i` vale 3. Dê um nome para cada variável, de preferência nomes que digam o que é o quê: `linha` e `coluna`, `dia` e `hora`.

## Resumo

- Um laço pode ficar dentro de outro. Para cada volta do externo, o interno roda inteiro.
- O bloco de dentro roda (voltas do externo) vezes (voltas do interno).
- O recuo define se a linha pertence ao laço interno, só ao externo ou a nenhum.
- `print("*", end="")` escreve sem pular linha. Um `print()` vazio fecha a linha.
- Em desenhos e tabelas, o laço externo percorre as linhas e o interno as colunas.
- O `range()` do laço interno pode usar a variável do externo.
- `break` encerra só o laço em que está.

:::exercicio retangulo
titulo: Retângulo de asteriscos

Leia a quantidade de linhas e, depois, a quantidade de colunas. Desenhe um retângulo de asteriscos com esse tamanho, sem espaço entre os asteriscos.

Para as entradas `3` e `5`, a saída é:

```saida
*****
*****
*****
```

:::inicial
```python
linhas = int(input("Linhas: "))
colunas = int(input("Colunas: "))

```
:::dica
São dois laços: o externo dá uma volta por linha e o interno dá uma volta por coluna.
:::dica
Dentro do laço interno, mostre um asterisco sem pular linha: `print("*", end="")`.
:::dica
Depois do laço interno, ainda dentro do externo (4 espaços de recuo), um `print()` vazio fecha a linha.
:::solucao
```python
linhas = int(input("Linhas: "))
colunas = int(input("Colunas: "))

for linha in range(linhas):
    for coluna in range(colunas):
        print("*", end="")
    print()
```
O laço interno desenha uma linha inteira: um asterisco por coluna, todos grudados por causa do `end=""`. Quando ele termina, o `print()` vazio pula para a linha de baixo. O laço externo repete esse trabalho uma vez para cada linha. O recuo do `print()` vazio é o detalhe mais importante: com 4 espaços, ele roda uma vez por linha.

Você também pode resolver com um laço só, repetindo o texto: `print("*" * colunas)`. As duas formas estão certas. A versão com dois laços é a que funciona quando cada posição precisa de um tratamento diferente.
:::teste 3 linhas e 5 colunas
```entrada
3
5
```
```saida
*****
*****
*****
```
:::teste 1 linha e 1 coluna
```entrada
1
1
```
```saida
*
```
:::teste 2 linhas e 8 colunas
```entrada
2
8
```
```saida
********
********
```
:::teste 4 linhas e 2 colunas
```entrada
4
2
```
```saida
**
**
**
**
```
:::fim

:::exercicio triangulo
titulo: Triângulo de asteriscos

Leia a altura de um triângulo e desenhe com asteriscos: a primeira linha tem 1 asterisco, a segunda tem 2, e assim por diante, até a última linha, que tem tantos asteriscos quanto a altura.

Para a entrada `4`, a saída é:

```saida
*
**
***
****
```

:::inicial
```python
altura = int(input("Altura: "))

```
:::dica
O laço externo passa pelas linhas de 1 até a altura: `for linha in range(1, altura + 1):`.
:::dica
A linha número `linha` tem `linha` asteriscos. Então o laço interno dá `linha` voltas: `for coluna in range(linha):`.
:::dica
Dentro do interno, `print("*", end="")`. Depois dele, com 4 espaços de recuo, o `print()` vazio.
:::solucao
```python
altura = int(input("Altura: "))

for linha in range(1, altura + 1):
    for coluna in range(linha):
        print("*", end="")
    print()
```
A diferença para o retângulo está no `range()` do laço interno: em vez de um número fixo de colunas, ele usa a variável `linha` do laço externo. Na linha 1 o interno dá 1 volta, na linha 2 dá 2, e assim o desenho cresce. O laço externo começa em 1 (e não em 0) para a primeira linha já ter um asterisco.
:::teste Altura 4
```entrada
4
```
```saida
*
**
***
****
```
:::teste Altura 1
```entrada
1
```
```saida
*
```
:::teste Altura 6
```entrada
6
```
```saida
*
**
***
****
*****
******
```
:::fim

:::exercicio varias-tabuadas
titulo: Várias tabuadas de uma vez

Leia um número inteiro e mostre as tabuadas do 1 até esse número. Cada tabuada começa com uma linha de título e vai do 1 ao 5.

Para a entrada `2`, a saída é:

```saida
Tabuada do 1
1 x 1 = 1
1 x 2 = 2
1 x 3 = 3
1 x 4 = 4
1 x 5 = 5
Tabuada do 2
2 x 1 = 2
2 x 2 = 4
2 x 3 = 6
2 x 4 = 8
2 x 5 = 10
```

:::inicial
```python
ultima = int(input("Tabuadas do 1 até: "))

```
:::dica
O laço externo escolhe o número da tabuada, de 1 até `ultima`. O laço interno passa pelos multiplicadores, de 1 a 5.
:::dica
O título `Tabuada do ...` aparece uma vez por tabuada. Ele fica dentro do laço externo e **antes** do laço interno.
:::dica
A linha da conta fica dentro do laço interno: `print(f"{numero} x {vezes} = {numero * vezes}")`.
:::solucao
```python
ultima = int(input("Tabuadas do 1 até: "))

for numero in range(1, ultima + 1):
    print(f"Tabuada do {numero}")
    for vezes in range(1, 6):
        print(f"{numero} x {vezes} = {numero * vezes}")
```
O laço externo dá uma volta para cada tabuada. Em cada volta ele mostra o título (4 espaços de recuo, uma vez por tabuada) e depois entrega o trabalho para o laço interno, que mostra as cinco linhas da conta (8 espaços de recuo). Quando o interno termina, o externo passa para o próximo número e o interno recomeça do 1. Aqui não foi preciso `end`, porque cada conta ocupa a própria linha.
:::teste Até a tabuada do 2
```entrada
2
```
```saida
Tabuada do 1
1 x 1 = 1
1 x 2 = 2
1 x 3 = 3
1 x 4 = 4
1 x 5 = 5
Tabuada do 2
2 x 1 = 2
2 x 2 = 4
2 x 3 = 6
2 x 4 = 8
2 x 5 = 10
```
:::teste Só a tabuada do 1
```entrada
1
```
```saida
Tabuada do 1
1 x 1 = 1
1 x 2 = 2
1 x 3 = 3
1 x 4 = 4
1 x 5 = 5
```
:::teste Até a tabuada do 3
```entrada
3
```
```saida
Tabuada do 1
1 x 1 = 1
1 x 2 = 2
1 x 3 = 3
1 x 4 = 4
1 x 5 = 5
Tabuada do 2
2 x 1 = 2
2 x 2 = 4
2 x 3 = 6
2 x 4 = 8
2 x 5 = 10
Tabuada do 3
3 x 1 = 3
3 x 2 = 6
3 x 3 = 9
3 x 4 = 12
3 x 5 = 15
```
:::fim

:::exercicio dois-dados
titulo: Dois dados e uma soma

Em um jogo de tabuleiro, você joga dois dados de 6 lados. Leia a soma desejada e mostre todas as combinações dos dois dados que dão essa soma, uma por linha, com o primeiro dado em ordem crescente. No fim, mostre quantas combinações existem.

Para a entrada `7`, a saída é:

```saida
1 + 6
2 + 5
3 + 4
4 + 3
5 + 2
6 + 1
Combinações: 6
```

Se nenhuma combinação der a soma pedida, aparece só a linha `Combinações: 0`.

:::inicial
```python
soma = int(input("Soma desejada: "))

```
:::dica
Cada dado vai de 1 a 6. Use um laço para o primeiro dado e, dentro dele, outro para o segundo: os dois com `range(1, 7)`.
:::dica
Dentro do laço interno, teste se a combinação serve: `if dado1 + dado2 == soma:`.
:::dica
Para contar, crie `combinacoes = 0` antes dos laços e some 1 dentro do `if`. A linha final fica fora dos dois laços.
:::solucao
```python
soma = int(input("Soma desejada: "))

combinacoes = 0
for dado1 in range(1, 7):
    for dado2 in range(1, 7):
        if dado1 + dado2 == soma:
            print(f"{dado1} + {dado2}")
            combinacoes += 1

print(f"Combinações: {combinacoes}")
```
Os dois laços juntos passam pelas 36 jogadas possíveis (6 vezes 6), e o `if` deixa passar só as que dão a soma pedida. Como o laço externo é o do primeiro dado, as combinações já saem em ordem crescente dele. O contador segue o padrão de sempre: nasce antes dos laços, cresce dentro do `if` e é mostrado no fim, fora de tudo. Para uma soma impossível, como 13, o `if` nunca é verdadeiro e só a última linha aparece.
:::teste Soma 7
```entrada
7
```
```saida
1 + 6
2 + 5
3 + 4
4 + 3
5 + 2
6 + 1
Combinações: 6
```
:::teste Soma 2
```entrada
2
```
```saida
1 + 1
Combinações: 1
```
:::teste Soma 4
```entrada
4
```
```saida
1 + 3
2 + 2
3 + 1
Combinações: 3
```
:::teste Soma 11
```entrada
11
```
```saida
5 + 6
6 + 5
Combinações: 2
```
:::teste Soma impossível
```entrada
13
```
```saida
Combinações: 0
```
:::fim

:::quiz
? Um laço externo dá 4 voltas e o interno dá 5. Quantas vezes roda o bloco do laço interno?
- 9
+ 20
- 5
= Para cada uma das 4 voltas do externo, o interno dá as suas 5 voltas completas: 4 vezes 5.

? Para que serve o print() vazio depois do laço interno, em um desenho de linhas e colunas?
+ Para fechar a linha e passar para a de baixo
- Para apagar a linha anterior
- Para deixar uma linha em branco entre todas as linhas
= Os prints com `end=""` não pulam linha. O print() vazio faz a quebra, uma vez por linha do desenho.

? Com `for a in range(2):` por fora e `for b in range(3):` por dentro, qual é a ordem dos valores de a e b?
- a muda a cada passo e b só muda depois de a dar a volta completa
+ b passa por 0, 1 e 2 enquanto a vale 0; depois b recomeça com a valendo 1
- a e b mudam juntos
= O laço interno roda inteiro para cada volta do externo, e recomeça do início na volta seguinte.

? Um break dentro do laço interno encerra o quê?
- Os dois laços
- O programa
+ Só o laço interno
= O break sai apenas do laço em que está. O laço externo segue para a próxima volta.
:::fim
