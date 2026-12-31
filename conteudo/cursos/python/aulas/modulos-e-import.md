---
titulo: "Módulos: usando o que já vem pronto"
descricao: O Python já vem com muita coisa pronta. Aprenda a usar import e conheça os módulos math, random e datetime com exemplos práticos.
minutos: 30
status: completo
objetivos:
  - Importar módulos com import e from
  - Usar funções de math
  - Sortear valores com random
  - Trabalhar com datas usando datetime
---

## Uma caixa de ferramentas que já veio junto

Você aprendeu a criar funções. A boa notícia é que milhares de funções já foram escritas, testadas e vêm junto com o Python, organizadas em **módulos**. Um módulo é um arquivo com funções e valores prontos sobre um assunto: matemática, sorteios, datas, arquivos.

O conjunto desses módulos se chama **biblioteca padrão**. Eles não ficam ligados o tempo todo: para usar um, você avisa com `import`.

## import: trazendo um módulo

```python
import math

print(math.sqrt(49))
print(math.pi)
```

A linha `import math` traz o módulo de matemática. Depois dela, tudo o que está dentro do módulo é usado com o nome dele, um ponto e o nome da ferramenta:

- `math.sqrt(49)` calcula a raiz quadrada (*square root*) de 49.
- `math.pi` é o valor de pi, com muitas casas. É um valor, não uma função, por isso não leva parênteses.

O costume é colocar todos os `import` **nas primeiras linhas** do programa.

## Um passeio pelo math

Além da raiz e do pi, duas funções de arredondamento aparecem muito:

- `math.floor(x)` arredonda sempre **para baixo** (*floor* é "piso").
- `math.ceil(x)` arredonda sempre **para cima** (*ceiling* é "teto").

```python
import math

pessoas = 50
lugares_por_van = 15

vans = math.ceil(pessoas / lugares_por_van)
print(pessoas / lugares_por_van)
print(f"Vans necessárias: {vans}")
```

A conta dá 3,33, mas ninguém aluga um terço de van. O `round()` arredondaria para 3 e deixaria gente a pé. O `math.ceil()` sobe para 4.

Com `math.pi`, a área de um círculo de raio 2 fica:

```python
import math

raio = 2
area = math.pi * raio ** 2
print(f"Área: {area:.2f}")
```

## from: trazendo só uma parte

Se você vai usar poucas coisas de um módulo, pode trazer só elas, pelo nome. Aí o prefixo não é mais necessário:

```python
from math import sqrt, pi

print(sqrt(81))
print(pi)
```

As duas formas funcionam. A diferença é só de leitura:

| Forma | Como se usa | Quando preferir |
|---|---|---|
| `import math` | `math.sqrt(9)` | Fica claro de onde cada função vem |
| `from math import sqrt` | `sqrt(9)` | O código fica mais curto |

## random: sorteios

O módulo `random` ("aleatório") faz sorteios. As três funções mais usadas:

- `random.randint(a, b)` sorteia um número inteiro de `a` até `b`, **incluindo os dois**.
- `random.choice(lista)` escolhe um item da lista.
- `random.shuffle(lista)` embaralha a própria lista.

```python
import random

dado = random.randint(1, 6)
print(f"O dado caiu em {dado}")

sabores = ["calabresa", "marguerita", "frango", "portuguesa"]
print(f"Pizza de hoje: {random.choice(sabores)}")

random.shuffle(sabores)
print(sabores)
```

Rode várias vezes: o resultado muda. Repare que, diferente do `range()`, o `randint(1, 6)` inclui o 6.

## A semente: sorteio que se repete

O computador não sorteia de verdade. Ele faz uma sequência de contas que **parece** aleatória, a partir de um número inicial chamado **semente** (*seed*). Normalmente a semente muda a cada execução. Se você fixar a semente, a sequência de sorteios passa a ser sempre a mesma:

```python
import random

random.seed(10)
print(random.randint(1, 100))
print(random.randint(1, 100))
print(random.randint(1, 100))
```

Rode quantas vezes quiser: saem sempre os mesmos três números. Isso é útil para testar um programa com sorteio, porque dá para saber o que esperar.

> [!nota] É assim que o site corrige exercícios com sorteio: cada teste fixa uma semente antes de rodar o seu programa. Por isso os enunciados dizem exatamente qual função usar e quantas vezes. Nesses exercícios, não chame `random.seed()` no seu código.

## datetime: datas

O módulo `datetime` trabalha com datas e horas. A peça mais simples dele é `date`, que representa um dia do calendário: ano, mês e dia, nessa ordem.

```python
from datetime import date

independencia = date(2026, 9, 7)

print(independencia)
print(independencia.year)
print(independencia.month)
print(independencia.day)
print(independencia.strftime("%d/%m/%Y"))
```

O `print()` mostra a data no formato internacional, com o ano na frente. O `strftime()` monta o texto no formato que você pedir: `%d` é o dia, `%m` é o mês e `%Y` é o ano com quatro dígitos.

A parte mais útil: datas podem ser subtraídas. O resultado tem um valor `days`, com o número de dias entre as duas.

```python
from datetime import date

inicio_das_aulas = date(2027, 2, 8)
feriado = date(2027, 4, 21)

diferenca = feriado - inicio_das_aulas
print(f"Do início das aulas até o feriado são {diferenca.days} dias.")
```

Fazer essa conta na mão, lembrando quais meses têm 30 ou 31 dias, daria trabalho. O módulo já sabe até dos anos bissextos.

Para pegar a data de hoje existe `date.today()`:

```python estatico
from datetime import date

hoje = date.today()
print(hoje.strftime("%d/%m/%Y"))
```

Esse exemplo não tem botão de rodar porque o resultado muda todo dia. Copie para o [interpretador online](/interpretador-python-online/) e veja a data de hoje.

## O que vem pronto e o que precisa instalar

Tudo o que você viu nesta aula faz parte da biblioteca padrão, e funciona aqui no site e em qualquer computador com Python.

Fora dela existe um mundo de **pacotes** feitos por outras pessoas, para gráficos, planilhas, sites, jogos. Esses precisam ser instalados antes, no computador, com uma ferramenta chamada `pip`. Aqui no site eles não estão disponíveis, e você não precisa deles para terminar o curso.

Quando o Python não encontra um módulo, o erro é o `ModuleNotFoundError`:

```python erro=ModuleNotFoundError
import matematica

print(matematica.pi)
```

Pode ser nome digitado errado (o módulo se chama `math`) ou um pacote que não foi instalado. A página do erro [ModuleNotFoundError](/erros-do-python/modulenotfounderror/) mostra como resolver cada caso.

## Erros comuns

### Esquecer o nome do módulo

Depois de `import math`, a função continua morando dentro do módulo. Sem o prefixo, o Python não acha:

```python erro=NameError
import math

print(sqrt(25))
```

### Esquecer o import

O mesmo `NameError`, agora porque o nome `random` nunca foi apresentado:

```python erro=NameError
numero = random.randint(1, 10)
print(numero)
```

### Pedir algo que o módulo não tem

Nome errado depois do ponto dá `AttributeError`. Maiúsculas e minúsculas contam:

```python erro=AttributeError
import math

print(math.Pi)
```

### Dar ao seu arquivo o nome de um módulo

Este acontece no computador. Se você salvar o seu programa como `random.py`, a linha `import random` vai importar **o seu próprio arquivo**, e não o módulo do Python. Nada funciona, e a mensagem de erro confunde. Evite salvar programas com nomes como `random.py`, `math.py` ou `datetime.py`.

## Resumo

- Módulos são coleções de funções e valores prontos. A biblioteca padrão já vem com o Python.
- `import math` traz o módulo, e o uso é `math.sqrt(9)`. `from math import sqrt` traz só a função, usada como `sqrt(9)`.
- `math` tem `sqrt`, `pi`, `floor` e `ceil`.
- `random` tem `randint(a, b)` (inclui `a` e `b`), `choice(lista)` e `shuffle(lista)`.
- `random.seed(numero)` fixa a semente, e os sorteios passam a se repetir.
- `date(ano, mes, dia)`, do módulo `datetime`, representa uma data. Subtrair duas datas dá a diferença em dias.
- Pacotes de fora da biblioteca padrão precisam ser instalados no computador.

:::exercicio area-do-circulo
titulo: Área da pizza

Uma pizzaria quer saber a área de cada pizza para comparar os tamanhos. Leia o raio (pode ter casas decimais) e mostre a área do círculo com duas casas. A área é pi vezes o raio ao quadrado. Use o `math.pi`.

Para a entrada `10`, a saída é:

```saida
Área: 314.16
```

:::inicial
```python
raio = float(input("Raio da pizza: "))

```
:::dica
A primeira linha do programa deve ser `import math`. O pi fica em `math.pi`, sem parênteses.
:::dica
A conta é `math.pi * raio ** 2`. Mostre com `print(f"Área: {area:.2f}")`.
:::solucao
```python
import math

raio = float(input("Raio da pizza: "))
area = math.pi * raio ** 2

print(f"Área: {area:.2f}")
```
O `import` vem primeiro, no começo do programa. `math.pi` é um valor guardado no módulo, com 15 casas decimais, por isso o resultado sai mais preciso do que usando 3.14 (com raio 10, a diferença já aparece na segunda casa: 314.16 contra 314.00). O operador `**` eleva ao quadrado, e a potência é calculada antes da multiplicação.
:::teste Raio 10
```entrada
10
```
```saida
Área: 314.16
```
:::teste Raio 17.5
```entrada
17.5
```
```saida
Área: 962.11
```
:::teste Raio 1
```entrada
1
```
```saida
Área: 3.14
```
:::fim

:::exercicio dois-dados
titulo: Dois dados

Em um jogo de tabuleiro, o jogador lança dois dados e anda a soma. Sorteie o primeiro dado com `random.randint(1, 6)`, depois o segundo, também com `random.randint(1, 6)`, e mostre os dois e a soma.

A saída tem este formato (os números mudam a cada sorteio):

```saida
Dado 1: 2
Dado 2: 5
Soma: 7
```

Os testes fixam a semente do sorteio. Para a saída bater, chame `random.randint(1, 6)` exatamente duas vezes, primeiro para o dado 1 e depois para o dado 2.

:::inicial
```python
import random

dado1 = 1
dado2 = 1
```
:::dica
Troque os dois `1` por sorteios: `dado1 = random.randint(1, 6)`. O `randint` inclui o 1 e o 6.
:::dica
Depois dos dois sorteios, são três `print()` com f-string. A soma é `dado1 + dado2`.
:::solucao
```python
import random

dado1 = random.randint(1, 6)
dado2 = random.randint(1, 6)

print(f"Dado 1: {dado1}")
print(f"Dado 2: {dado2}")
print(f"Soma: {dado1 + dado2}")
```
Cada chamada de `random.randint(1, 6)` faz um sorteio novo, por isso são duas chamadas, uma para cada dado. Guardar os resultados em variáveis é essencial: se você chamasse `randint` de novo dentro do `print()` da soma, seriam outros sorteios, e a soma não bateria com os dados mostrados. Quando você roda no site, os números mudam a cada vez. Nos testes, a semente fixa faz o sorteio se repetir, e é assim que a correção sabe o que esperar.
:::teste Sorteio com a semente 1
semente: 1
```saida
Dado 1: 2
Dado 2: 5
Soma: 7
```
:::teste Sorteio com a semente 2
semente: 2
```saida
Dado 1: 1
Dado 2: 1
Soma: 2
```
:::teste Sorteio com a semente 9
semente: 9
```saida
Dado 1: 4
Dado 2: 5
Soma: 9
```
:::fim

:::exercicio diagonal-do-terreno
titulo: A diagonal do terreno

Para cercar um terreno retangular, o pedreiro confere se os cantos estão retos medindo a diagonal. Leia a largura e o comprimento do terreno, em metros, e mostre a diagonal com duas casas decimais.

A diagonal é a raiz quadrada de (largura ao quadrado mais comprimento ao quadrado). É o teorema de Pitágoras. Use `math.sqrt()`.

Para as entradas `3` e `4`, a saída é:

```saida
Diagonal: 5.00 m
```

:::inicial
```python
largura = float(input("Largura: "))
comprimento = float(input("Comprimento: "))

```
:::dica
Comece com `import math` na primeira linha. Calcule primeiro a soma dos quadrados: `largura ** 2 + comprimento ** 2`.
:::dica
Passe essa soma para `math.sqrt()`: `diagonal = math.sqrt(largura ** 2 + comprimento ** 2)`. Na saída, o `m` de metros é texto comum, depois das chaves.
:::solucao
```python
import math

largura = float(input("Largura: "))
comprimento = float(input("Comprimento: "))

diagonal = math.sqrt(largura ** 2 + comprimento ** 2)
print(f"Diagonal: {diagonal:.2f} m")
```
`math.sqrt()` recebe um número e devolve a raiz quadrada dele, sempre como `float`. A conta de dentro dos parênteses é feita primeiro: os dois quadrados e a soma. Com largura 3 e comprimento 4, a soma dá 25 e a raiz dá 5. O `:.2f` cuida das duas casas, e o ` m` fica fora das chaves.
:::teste Terreno de 3 por 4
```entrada
3
4
```
```saida
Diagonal: 5.00 m
```
:::teste Terreno de 10 por 25
```entrada
10
25
```
```saida
Diagonal: 26.93 m
```
:::teste Terreno quadrado de 12.5
```entrada
12.5
12.5
```
```saida
Diagonal: 17.68 m
```
:::fim

:::exercicio quem-lava-a-louca
titulo: Quem lava a louça?

Uma república decide no sorteio quem lava a louça. Leia a quantidade de moradores e depois o nome de cada um, um por linha. Guarde os nomes em uma lista, na ordem em que foram digitados, e sorteie um com `random.choice()`.

Para as entradas `3`, `Ana`, `Bruno` e `Carla`, a saída tem este formato (o nome depende do sorteio):

```saida
Hoje a louça é com: Bruno
```

Os testes fixam a semente. Para a saída bater, chame `random.choice()` uma única vez, com a lista na ordem da leitura.

:::inicial
```python
import random

quantidade = int(input("Quantos moradores? "))
nomes = []

```
:::dica
Use um `for` com `range(quantidade)`. A cada volta, leia um nome com `input()` e guarde com `nomes.append(...)`.
:::dica
Depois do laço, `sorteado = random.choice(nomes)` escolhe um item da lista. Mostre com `print(f"Hoje a louça é com: {sorteado}")`.
:::solucao
```python
import random

quantidade = int(input("Quantos moradores? "))
nomes = []

for vez in range(quantidade):
    nome = input("Nome: ")
    nomes.append(nome)

sorteado = random.choice(nomes)
print(f"Hoje a louça é com: {sorteado}")
```
O laço monta a lista com `append()`, um nome por volta, como você fez na aula de listas. `random.choice(nomes)` devolve um dos itens, todos com a mesma chance. O sorteio é feito uma vez só, depois que a lista está completa, e o resultado vai para uma variável. O programa funciona para qualquer número de moradores, porque `choice` se adapta ao tamanho da lista.
:::teste Três moradores, semente 7
semente: 7
```entrada
3
Ana
Bruno
Carla
```
```saida
Hoje a louça é com: Bruno
```
:::teste Três moradores, semente 5
semente: 5
```entrada
3
Ana
Bruno
Carla
```
```saida
Hoje a louça é com: Carla
```
:::teste Cinco moradores, semente 2
semente: 2
```entrada
5
Davi
Elisa
Fábio
Gabi
Hugo
```
```saida
Hoje a louça é com: Davi
```
:::teste Cinco moradores, semente 9
semente: 9
```entrada
5
Davi
Elisa
Fábio
Gabi
Hugo
```
```saida
Hoje a louça é com: Gabi
```
:::fim

:::quiz
? Depois de `import math`, como se calcula a raiz quadrada de 16?
- `sqrt(16)`
+ `math.sqrt(16)`
- `math(sqrt(16))`
= Com import math, tudo o que é do módulo leva o prefixo math e um ponto. Para usar só sqrt(16), o import teria de ser from math import sqrt.

? Quais valores `random.randint(1, 6)` pode sortear?
- De 1 a 5
- De 2 a 5
+ De 1 a 6, incluindo o 1 e o 6
= Diferente do range, o randint inclui os dois extremos.

? Para que serve fixar a semente com `random.seed(42)`?
- Para os números sorteados ficarem maiores
+ Para a sequência de sorteios ser sempre a mesma, o que ajuda a testar
- Para o sorteio ficar mais rápido
= Com a mesma semente, o programa sorteia sempre os mesmos valores, na mesma ordem.

? Em um programa de 100 pessoas e vans de 15 lugares, qual função dá o número certo de vans?
- `round(100 / 15)`
- `math.floor(100 / 15)`
+ `math.ceil(100 / 15)`
= A conta dá 6,67. O ceil arredonda para cima, 7 vans. O floor daria 6 e deixaria 10 pessoas sem lugar.
:::fim
