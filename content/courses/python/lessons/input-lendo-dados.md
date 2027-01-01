---
title: "input(): lendo o que o usuário digita"
description: Faça programas que conversam com o usuário. Aprenda a ler dados com input(), a guardar a resposta em uma variável e a usar o campo Entradas do site.
minutes: 25
status: complete
objectives:
  - Ler um texto digitado com input()
  - Guardar a resposta em uma variável
  - Usar o campo Entradas do site, uma entrada por linha
  - Entender que input() sempre devolve texto
---

## Programas que conversam

Até agora, todos os dados dos seus programas estavam escritos no próprio código. Para cumprimentar outra pessoa, era preciso abrir o programa e trocar o nome.

Programas de verdade recebem dados de fora: você digita a senha, o valor do Pix, o nome de quem vai receber. Esses dados que chegam enquanto o programa roda se chamam **entrada**. O que o programa mostra, você já sabe, é a **saída**.

No Python, o comando que lê uma entrada digitada é o `input()`.

## Seu primeiro input()

Rode o exemplo:

```python inputs=Ana
nome = input("Qual é o seu nome? ")
print("Olá,", nome)
```

A primeira linha faz três coisas, nesta ordem:

1. Mostra a pergunta que está entre os parênteses.
2. Lê a resposta.
3. Devolve a resposta, que o `=` guarda na variável `nome`.

Daí em diante, `nome` é uma variável como qualquer outra.

## O campo Entradas

De onde veio a resposta "Ana", se ninguém digitou nada?

Em um computador com o Python instalado, o programa **para** na linha do `input()` e fica esperando a pessoa digitar e apertar Enter. Só então ele continua.

Aqui no site é um pouco diferente: o programa não para. As respostas ficam escritas **antes**, no campo **Entradas**, que aparece embaixo do código. O `input()` lê o que estiver lá.

Experimente: toque em **Editar** no exemplo acima, troque Ana pelo seu nome no campo Entradas e rode de novo.

Na saída, o site mostra a pergunta seguida da resposta lida, igual apareceria em um terminal de verdade.

### Uma entrada por linha

Quando o programa tem mais de um `input()`, cada um lê **a próxima linha** do campo Entradas. O primeiro `input()` fica com a primeira linha, o segundo com a segunda, e assim por diante.

```python inputs=Bia|Natal
nome = input("Nome: ")
cidade = input("Cidade: ")
print(nome, "mora em", cidade)
```

No campo Entradas deste exemplo há duas linhas: Bia na primeira e Natal na segunda. Troque a ordem das duas e veja o que acontece com a frase.

### Quando faltam entradas

Se o programa pedir mais entradas do que há linhas no campo, não existe o que ler. O exemplo abaixo tem dois `input()`, mas só uma linha em Entradas:

```python error=EOFError inputs=Bia
nome = input("Nome: ")
cidade = input("Cidade: ")
print(nome, "mora em", cidade)
```

O erro é o `EOFError`. EOF é a sigla de *end of file*, "fim do arquivo": as entradas acabaram antes da hora. O conserto não é no código, é no campo Entradas: escreva mais uma linha, com a cidade.

> [!tip] Antes de rodar, conte os `input()` do programa e confira se o campo Entradas tem pelo menos essa quantidade de linhas.

## A pergunta do input()

O texto entre os parênteses é a mensagem que orienta quem vai digitar. Um detalhe de capricho: termine a mensagem com um espaço, para a resposta não ficar grudada na pergunta.

O `input()` também funciona sem mensagem nenhuma:

```python inputs=azul
cor = input()
print("Sua cor favorita é", cor)
```

Funciona, mas quem usa o programa fica sem saber o que digitar. Prefira sempre fazer a pergunta.

## input() sempre devolve texto

Esta é a regra mais importante da aula: **o que o `input()` devolve é sempre um `str`**, mesmo quando a pessoa digita só números.

```python inputs=15
idade = input("Sua idade: ")
print(type(idade))
```

Por isso, uma conta com o valor lido não faz o que parece:

```python inputs=15
idade = input("Sua idade: ")
print(idade * 2)
```

Saiu `1515`: o texto `"15"` repetido duas vezes. Na próxima aula você vai juntar o `input()` com as conversões para ler números de verdade.

Enquanto isso, tudo o que você aprendeu sobre textos vale para o que foi lido:

```python inputs=Joana
nome = input("Seu nome: ")
print("Oi, " + nome + "!")
print("Seu nome tem", len(nome), "letras")
```

## Como os exercícios são corrigidos

Nos exercícios com `input()`, o botão **Verificar** roda o seu programa algumas vezes, cada vez com entradas diferentes. Três coisas para saber:

- **Use a variável, não um valor fixo.** Se o teste digitar João e o seu programa mostrar sempre Ana, ele não passa.
- **A pergunta do `input()` não conta.** A correção olha só o que sai com `print()`. Você pode escrever a pergunta do jeito que quiser.
- **Não faça a pergunta com `print()`.** Aí o texto da pergunta entraria na saída e ela ficaria diferente da esperada.

Para experimentar à vontade, escreva suas próprias respostas no campo Entradas e use o botão **Rodar**.

## Resumo

- `input("pergunta")` mostra a pergunta, lê uma resposta e devolve o que foi lido.
- Guarde a resposta em uma variável: `nome = input("Nome: ")`.
- Neste site, as respostas são escritas antes, no campo Entradas, uma por linha. Cada `input()` lê a próxima linha.
- Faltou linha em Entradas: `EOFError`.
- `input()` sempre devolve texto (`str`), até quando a pessoa digita números.
- Na correção, só conta o que sai com `print()`.

:::exercise ola-nome
title: Olá, você!

Faça um programa que pergunte o nome da pessoa e cumprimente. Se a entrada for Ana, a saída deve ser:

```output
Olá, Ana!
```

Atenção ao ponto de exclamação: ele fica grudado no nome, sem espaço.

Para testar com o botão **Rodar**, escreva um nome no campo Entradas.

:::starter
```python
nome = input("Qual é o seu nome? ")

# Mostre o cumprimento
```
:::hint
O nome lido está na variável `nome`. Falta um `print()` que junte `"Olá, "`, o nome e `"!"`.
:::hint
Com vírgulas no `print()`, sobra um espaço antes do ponto de exclamação. Junte os pedaços com o `+`: `"Olá, " + nome + "!"`.
:::solution
```python
nome = input("Qual é o seu nome? ")
print("Olá, " + nome + "!")
```
O `input()` devolve o texto lido, que fica guardado em `nome`. Como o ponto de exclamação precisa ficar grudado no nome, a concatenação com `+` é a ferramenta certa: `print("Olá,", nome, "!")` mostraria `Olá, Ana !`, com um espaço sobrando. Repare que o espaço depois da vírgula está dentro das aspas, em `"Olá, "`. E a pergunta do `input()` pode ser qualquer uma: ela não entra na correção.
:::test Cumprimenta a Ana
```input
Ana
```
```output
Olá, Ana!
```
:::test Cumprimenta o João
```input
João
```
```output
Olá, João!
```
:::test Funciona com nome composto
```input
Maria Clara
```
```output
Olá, Maria Clara!
```
:::end

:::exercise nome-e-cidade
title: Nome e cidade

Leia o nome de uma pessoa e, depois, a cidade onde ela mora. Mostre uma frase com os dois. Para as entradas Bia e Natal, a saída é:

```output
Bia mora em Natal.
```

São dois `input()`: o primeiro lê o nome e o segundo lê a cidade. No campo Entradas, escreva um valor em cada linha.

:::hint
Cada `input()` guarda a resposta em uma variável diferente: `nome = input(...)` e, na linha de baixo, `cidade = input(...)`.
:::hint
O ponto final fica grudado na cidade. Monte a frase com `+`: `nome + " mora em " + cidade + "."`. Não esqueça os espaços dentro de `" mora em "`.
:::solution
```python
nome = input("Nome: ")
cidade = input("Cidade: ")
print(nome + " mora em " + cidade + ".")
```
Os `input()` são executados na ordem em que aparecem: o primeiro lê a primeira linha das entradas e o segundo lê a segunda. Se você trocar a ordem dos dois no código, a frase sai invertida ("Natal mora em Bia."). Se aparecer um `EOFError` ao rodar, o campo Entradas está com menos de duas linhas.
:::test Bia, de Natal
```input
Bia
Natal
```
```output
Bia mora em Natal.
```
:::test Davi, de Porto Velho
```input
Davi
Porto Velho
```
```output
Davi mora em Porto Velho.
```
:::end

:::exercise risada
title: Fábrica de risadas

Leia uma sílaba de risada (como ha, he ou kkk) e mostre essa sílaba **repetida três vezes**, com um ponto de exclamação no fim. Para a entrada ha, a saída é:

```output
hahaha!
```

:::starter
```python
silaba = input("Digite uma sílaba de risada: ")
print(silaba)
```
:::hint
O valor lido é um texto, e texto pode ser repetido com `*`: `silaba * 3`.
:::hint
Junte a repetição com o ponto de exclamação usando `+`: `print(silaba * 3 + "!")`.
:::solution
```python
silaba = input("Digite uma sílaba de risada: ")
print(silaba * 3 + "!")
```
O que o `input()` devolve é um `str` como qualquer outro, então dá para repetir com `*` e juntar com `+`. A multiplicação é feita antes da soma, como nas contas com números: primeiro o Python monta `hahaha` e depois gruda o `!`. Com parênteses mudando a ordem, em `(silaba + "!") * 3`, a saída seria `ha!ha!ha!`.
:::test Risada com ha
```input
ha
```
```output
hahaha!
```
:::test Risada com he
```input
he
```
```output
hehehe!
```
:::test Risada com kkk
```input
kkk
```
```output
kkkkkkkkk!
```
:::end

:::exercise titulo-medido
title: Título sob medida

Leia um título e mostre três linhas: o título, um sublinhado de hifens **do mesmo tamanho** do título e a quantidade de caracteres. Para a entrada Python, a saída é:

```output
Python
------
6 caracteres
```

O título muda a cada teste, então o tamanho do sublinhado não pode ser fixo.

:::starter
```python
titulo = input("Título: ")
print(titulo)
print("------")
```
:::hint
O tamanho do texto lido é `len(titulo)`. Guarde em uma variável, por exemplo `tamanho`, porque você vai usar duas vezes.
:::hint
O sublinhado é `"-" * tamanho`. A última linha mistura número com texto, então use a vírgula: `print(tamanho, "caracteres")`.
:::solution
```python
titulo = input("Título: ")
tamanho = len(titulo)

print(titulo)
print("-" * tamanho)
print(tamanho, "caracteres")
```
O código inicial só funciona para títulos de 6 caracteres, porque o sublinhado foi escrito à mão. Com `len()`, o programa mede o texto que chegou e monta o sublinhado na medida, seja qual for a entrada. Espaços contam como caracteres, por isso "Lista de compras" tem 16. Na última linha a vírgula resolve a mistura de `int` com `str`. Outra opção seria `str(tamanho) + " caracteres"`.
:::test Título de 6 caracteres
```input
Python
```
```output
Python
------
6 caracteres
```
:::test Título com espaços
```input
Lista de compras
```
```output
Lista de compras
----------------
16 caracteres
```
:::test Título curto
```input
Oi
```
```output
Oi
--
2 caracteres
```
:::end

:::quiz
? A pessoa digita 25 em resposta a `idade = input("Idade: ")`. O que fica guardado em `idade`?
- O número inteiro 25
+ O texto "25"
- O número 25.0
= input() sempre devolve texto (str), mesmo quando a pessoa digita só dígitos.

? Neste site, onde ficam as respostas que o `input()` vai ler?
- Em uma janela que abre na hora
- Dentro dos parênteses do input()
+ No campo Entradas, uma resposta por linha
= As respostas são escritas antes de rodar, no campo Entradas. Cada input() lê a próxima linha.

? Um programa tem três `input()`, mas o campo Entradas só tem duas linhas. O que acontece?
- O terceiro input() devolve um texto vazio
+ O programa para com um EOFError
- O programa repete a última entrada
= Não há mais o que ler, e o Python avisa com EOFError. O conserto é escrever mais uma linha em Entradas.

? Na correção dos exercícios, o que é comparado com a saída esperada?
- A pergunta do input() e o que sai com print()
+ Só o que sai com print()
- Só a pergunta do input()
= O texto de dentro do input() não conta. Você pode escrever a pergunta que quiser.
:::end
