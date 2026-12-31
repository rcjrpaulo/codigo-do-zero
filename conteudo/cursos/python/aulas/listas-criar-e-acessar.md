---
titulo: "Listas: criar e acessar itens"
descricao: Guarde vários valores em uma única variável com as listas do Python. Aprenda a criar, acessar pelo índice e descobrir o tamanho com len().
minutos: 30
status: completo
objetivos:
  - Criar listas com colchetes
  - Acessar itens pelo índice, começando do zero
  - Usar índices negativos e len()
  - Entender o erro IndexError
---

## Por que listas

Até agora, cada variável guardou um valor só. Para as notas de um aluno em quatro provas, você precisaria de quatro variáveis:

```python
nota1 = 7.5
nota2 = 8.0
nota3 = 6.0
nota4 = 9.5
print(nota1, nota2, nota3, nota4)
```

Com quatro notas ainda dá. Com os 40 alunos de uma turma, ou os 300 produtos de um mercadinho, não dá mais. E pior: você nem sempre sabe **quantos** valores vão existir quando escreve o programa.

A **lista** resolve isso. Ela é uma variável que guarda vários valores, em ordem, debaixo de um nome só.

## Criando uma lista

Uma lista se escreve com **colchetes**, e os itens são separados por **vírgula**:

```python
notas = [7.5, 8.0, 6.0, 9.5]
frutas = ["banana", "maçã", "uva"]

print(notas)
print(frutas)
print(type(frutas))
```

O `print()` mostra a lista inteira, com os colchetes. Os textos aparecem entre aspas simples: é o jeito de o Python avisar que aqueles itens são do tipo `str`.

Algumas coisas que vale saber:

- Os itens ficam **na ordem** em que você escreveu.
- O mesmo valor pode aparecer mais de uma vez.
- Uma lista pode estar vazia: `[]`. Parece inútil, mas é assim que começam as listas que o programa preenche aos poucos (assunto da próxima aula).
- Dá para misturar tipos, como `["Ana", 15, True]`, mas o comum é uma lista guardar valores do mesmo tipo.

## Acessando um item pelo índice

Cada item tem uma posição, chamada **índice**. Para pegar um item, escreva o nome da lista e o índice entre colchetes:

```python
frutas = ["banana", "maçã", "uva", "caju"]

print(frutas[0])
print(frutas[1])
print(frutas[3])
```

O primeiro item está no índice **0**, e não no 1. Assim:

| Índice | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Item | banana | maçã | uva | caju |

Você já viu essa contagem no `range()`, que também começa do zero. Um jeito de pensar: o índice diz **quantos passos** o item está depois do começo. O primeiro está a zero passos.

Um item acessado pelo índice funciona como uma variável comum. Pode entrar em contas, comparações e f-strings:

```python
notas = [7.5, 8.0, 6.0, 9.5]

soma = notas[0] + notas[1]
print(f"A primeira nota foi {notas[0]}.")
print(f"As duas primeiras somam {soma}.")

if notas[3] >= 7:
    print("Foi bem na última prova.")
```

## len(): o tamanho da lista

O `len()`, que você usou para contar os caracteres de um texto, também conta os itens de uma lista:

```python
frutas = ["banana", "maçã", "uva", "caju"]
print(len(frutas))
print(len([]))
```

Existe uma relação importante entre o tamanho e os índices. Em uma lista de 4 itens, os índices vão de 0 a 3. O **último índice é sempre o tamanho menos 1**:

```python
frutas = ["banana", "maçã", "uva", "caju"]

ultimo_indice = len(frutas) - 1
print(ultimo_indice)
print(frutas[ultimo_indice])
```

## Índices negativos: contando do fim

Pegar o último item é tão comum que o Python oferece um atalho. Índices **negativos** contam de trás para a frente: `-1` é o último item, `-2` é o penúltimo, e assim por diante.

```python
frutas = ["banana", "maçã", "uva", "caju"]

print(frutas[-1])
print(frutas[-2])
```

| Índice | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Item | banana | maçã | uva | caju |
| Índice negativo | -4 | -3 | -2 | -1 |

A vantagem do `frutas[-1]` é funcionar para qualquer tamanho de lista, sem você precisar saber quantos itens existem.

## O índice pode vir de uma variável

Dentro dos colchetes cabe qualquer coisa que resulte em um número inteiro: uma variável, uma conta, um valor lido com `input()`.

```python entradas=3
meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho"]

numero = int(input("Número do mês (1 a 6): "))
print(f"Mês {numero}: {meses[numero - 1]}")
```

As pessoas contam a partir do 1 e a lista conta a partir do 0. Por isso o `numero - 1`: o mês 3 está no índice 2. Essa pequena conta aparece o tempo todo.

## Trocando o valor de um item

Uma lista pode ser alterada depois de criada. Para trocar um item, use o índice do lado esquerdo do `=`, como se fosse uma variável:

```python
compras = ["arroz", "feijão", "macarrão"]
print(compras)

compras[2] = "farinha"
print(compras)
```

O item do índice 2 foi substituído. Os outros continuam onde estavam, e o tamanho da lista não mudou.

## IndexError: o índice que não existe

Se você pedir uma posição que a lista não tem, o programa para com `IndexError`:

```python erro=IndexError
frutas = ["banana", "maçã", "uva"]
print(frutas[3])
```

A mensagem diz *list index out of range*, "índice da lista fora do intervalo". A lista tem 3 itens, nos índices 0, 1 e 2. O índice 3 não existe.

É o erro mais comum de quem começa com listas, e as causas costumam ser duas:

- Contar a partir do 1. O terceiro item de uma lista está no índice 2.
- Usar o tamanho como índice. `frutas[len(frutas)]` sempre dá erro, porque o último índice é `len(frutas) - 1`.

O mesmo erro aparece quando você tenta **guardar** um valor em uma posição que não existe. Trocar um item só funciona em posições que já estão na lista:

```python erro=IndexError
frutas = ["banana", "maçã", "uva"]
frutas[3] = "caju"
```

Para aumentar a lista existe outro comando, que você vai ver na próxima aula. A página [IndexError](/erros-do-python/indexerror/) tem mais exemplos desse erro.

## Outros erros comuns

Usar parênteses no lugar dos colchetes. Parênteses servem para chamar comandos, como `print()`. Para pegar um item, são colchetes:

```python erro=TypeError
frutas = ["banana", "maçã", "uva"]
print(frutas(0))
```

Esquecer uma vírgula entre dois textos. O Python não reclama: ele **gruda** os dois textos em um item só, e a lista fica com um item a menos:

```python
frutas = ["banana", "maçã" "uva"]
print(frutas)
print(len(frutas))
```

Usar um índice com casa decimal. O índice é sempre um número inteiro:

```python erro=TypeError
frutas = ["banana", "maçã", "uva"]
print(frutas[1.0])
```

## Resumo

- Uma lista guarda vários valores em ordem, em uma variável só: `frutas = ["banana", "uva"]`.
- Cada item tem um índice, e o primeiro é o **0**: `frutas[0]`.
- `len(lista)` devolve a quantidade de itens. O último índice é `len(lista) - 1`.
- Índices negativos contam do fim: `lista[-1]` é o último item.
- `lista[indice] = valor` troca o item daquela posição.
- Pedir um índice que não existe causa `IndexError`.

:::exercicio primeira-e-ultima
titulo: A primeira e a última fruta

Crie uma lista chamada `frutas` com estes quatro textos, nesta ordem: `manga`, `caju`, `goiaba` e `acerola`. Depois mostre a primeira e a última fruta, pegando os valores **da lista**, pelo índice.

A saída é:

```saida
Primeira: manga
Última: acerola
```

O teste também confere se a lista `frutas` foi criada com os quatro itens.

:::inicial
```python
# Crie a lista frutas aqui

```
:::dica
A lista vai entre colchetes, com os textos entre aspas e separados por vírgula: `frutas = ["manga", "caju", ...]`.
:::dica
A primeira fruta está em `frutas[0]`. A última está em `frutas[-1]`.
:::dica
Cada linha da saída é um `print()` com f-string: `print(f"Primeira: {frutas[0]}")`.
:::solucao
```python
frutas = ["manga", "caju", "goiaba", "acerola"]

print(f"Primeira: {frutas[0]}")
print(f"Última: {frutas[-1]}")
```
A lista foi criada com colchetes, e os quatro textos ficaram na ordem em que foram escritos. O índice 0 pega o primeiro item, porque a contagem começa do zero. O índice `-1` pega o último, contando de trás para a frente. Também daria certo com `frutas[3]`, mas o `-1` continua funcionando se um dia a lista ganhar mais frutas.
:::teste Mostra a primeira e a última
```saida
Primeira: manga
Última: acerola
```
:::teste A lista frutas tem os quatro itens na ordem
```chamada
frutas
```
```esperado
["manga", "caju", "goiaba", "acerola"]
```
:::fim

:::exercicio dia-da-semana
titulo: Que dia da semana é?

O programa já tem uma lista com os dias da semana, começando no domingo. Leia um número e mostre o dia correspondente: `1` é domingo, `2` é segunda-feira, e assim por diante. Se o número for menor que 1 ou maior que o tamanho da lista, mostre `Dia inválido`.

Para a entrada `2`, a saída é:

```saida
segunda-feira
```

Para a entrada `8`, a saída é:

```saida
Dia inválido
```

:::inicial
```python
dias = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"]

numero = int(input("Número do dia (1 a 7): "))

```
:::dica
A pessoa conta a partir do 1 e a lista conta a partir do 0. O dia de número `numero` está no índice `numero - 1`.
:::dica
Antes de acessar a lista, confira se o número é válido: ele precisa estar entre 1 e `len(dias)`.
:::dica
A condição pode ser `if numero >= 1 and numero <= len(dias):`. No bloco do `if`, `print(dias[numero - 1])`. No `else`, a mensagem de dia inválido.
:::solucao
```python
dias = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"]

numero = int(input("Número do dia (1 a 7): "))

if numero >= 1 and numero <= len(dias):
    print(dias[numero - 1])
else:
    print("Dia inválido")
```
O `if` protege a lista: só os números de 1 até o tamanho dela chegam à linha que usa o índice. Lá, o `numero - 1` converte a contagem das pessoas (a partir do 1) para a contagem da lista (a partir do 0). Sem o `if`, o número 8 causaria `IndexError`. E o número 0 daria uma resposta errada sem avisar: o índice `-1` existe e é o último item, `sábado`.
:::teste Dia 2
```entrada
2
```
```saida
segunda-feira
```
:::teste Dia 1
```entrada
1
```
```saida
domingo
```
:::teste Dia 7
```entrada
7
```
```saida
sábado
```
:::teste Dia 8 não existe
```entrada
8
```
```saida
Dia inválido
```
:::teste Dia 0 não existe
```entrada
0
```
```saida
Dia inválido
```
:::fim

:::exercicio atualizar-estoque
titulo: Atualize a prateleira

Um mercadinho tem 4 prateleiras, e a lista `estoque` guarda quantos produtos há em cada uma. Leia o número da prateleira (de 1 a 4) e, na linha seguinte, a nova quantidade de produtos. Troque o valor na lista e mostre a lista inteira.

Para as entradas `2` e `9`, a saída é:

```saida
[12, 9, 30, 8]
```

:::inicial
```python
estoque = [12, 5, 30, 8]

prateleira = int(input("Prateleira (1 a 4): "))
quantidade = int(input("Nova quantidade: "))

```
:::dica
A prateleira 1 está no índice 0. O índice é sempre `prateleira - 1`.
:::dica
Para trocar um item, o índice fica do lado esquerdo do `=`: `estoque[indice] = valor`.
:::dica
A troca é `estoque[prateleira - 1] = quantidade`. Depois, `print(estoque)` mostra a lista com os colchetes.
:::solucao
```python
estoque = [12, 5, 30, 8]

prateleira = int(input("Prateleira (1 a 4): "))
quantidade = int(input("Nova quantidade: "))

estoque[prateleira - 1] = quantidade
print(estoque)
```
A linha `estoque[prateleira - 1] = quantidade` substitui só o item daquela posição. Os outros três continuam com os valores que tinham. O `- 1` faz a conversão da prateleira (que as pessoas contam a partir do 1) para o índice (que começa do 0). O `print(estoque)` mostra a lista no formato do Python, com colchetes e vírgulas.
:::teste Prateleira 2 com 9 produtos
```entrada
2
9
```
```saida
[12, 9, 30, 8]
```
:::teste Prateleira 1 zerada
```entrada
1
0
```
```saida
[0, 5, 30, 8]
```
:::teste Prateleira 4 com 100 produtos
```entrada
4
100
```
```saida
[12, 5, 30, 100]
```
:::fim

:::exercicio conserte-o-podio
titulo: Conserte o pódio

Este programa lê os nomes dos três primeiros colocados de uma corrida, guarda em uma lista e deveria mostrar o pódio. Só que ele mostra os nomes trocados e ainda para com `IndexError`. Conserte.

Para as entradas `Lia`, `Caio` e `Duda`, a saída certa é:

```saida
Ouro: Lia
Prata: Caio
Bronze: Duda
```

:::inicial
```python
primeiro = input("Primeiro colocado: ")
segundo = input("Segundo colocado: ")
terceiro = input("Terceiro colocado: ")

podio = [primeiro, segundo, terceiro]

print(f"Ouro: {podio[1]}")
print(f"Prata: {podio[2]}")
print(f"Bronze: {podio[3]}")
```
:::dica
Rode o programa e leia a mensagem: em qual linha o erro acontece? Quantos itens a lista tem, e quais são os índices deles?
:::dica
Uma lista de 3 itens tem os índices 0, 1 e 2. O índice 3 não existe, e o primeiro colocado está no índice 0.
:::dica
Troque os índices das três linhas: ouro é `podio[0]`, prata é `podio[1]` e bronze é `podio[2]`.
:::solucao
```python
primeiro = input("Primeiro colocado: ")
segundo = input("Segundo colocado: ")
terceiro = input("Terceiro colocado: ")

podio = [primeiro, segundo, terceiro]

print(f"Ouro: {podio[0]}")
print(f"Prata: {podio[1]}")
print(f"Bronze: {podio[2]}")
```
Quem escreveu o programa contou as posições a partir do 1. Com isso, o ouro mostrava o segundo colocado, a prata mostrava o terceiro e o bronze pedia o índice 3, que não existe em uma lista de três itens: `IndexError`. Repare que as duas primeiras linhas rodavam **sem erro nenhum**, só com a resposta errada. Índice deslocado nem sempre dá mensagem, então vale conferir a saída.
:::teste Lia, Caio e Duda
```entrada
Lia
Caio
Duda
```
```saida
Ouro: Lia
Prata: Caio
Bronze: Duda
```
:::teste Outra corrida
```entrada
Bento
Mara
Tito
```
```saida
Ouro: Bento
Prata: Mara
Bronze: Tito
```
:::fim

:::quiz
? Na lista `cores = ["azul", "verde", "roxo"]`, o que é `cores[1]`?
- azul
+ verde
- roxo
= Os índices começam do zero. O índice 1 é o segundo item da lista.

? Uma lista tem 5 itens. Qual é o índice do último?
- 5
+ 4
- 6
= Os índices vão de 0 a 4. O último índice é sempre o tamanho menos 1. Também dá para usar -1.

? O que `nomes[-1]` devolve?
- Um erro, porque não existe índice negativo
- O primeiro item
+ O último item
= Índices negativos contam de trás para a frente. O -1 é o último item, o -2 é o penúltimo.

? Com `letras = ["a", "b"]`, o que acontece em `print(letras[2])`?
- Mostra b
- Mostra uma linha em branco
+ O programa para com IndexError
= A lista tem dois itens, nos índices 0 e 1. O índice 2 não existe.
:::fim
