---
title: "Linha por linha: ordem e comentários"
description: Entenda como o Python lê um programa de cima para baixo, por que a ordem das linhas importa e como usar comentários para explicar o seu código.
minutes: 20
status: complete
objectives:
  - Prever a saída de um programa lendo linha por linha
  - Escrever comentários com o símbolo #
  - Usar comentário para desligar uma linha sem apagar
  - Evitar espaços sobrando no começo da linha
---

## A ordem importa

O Python executa o programa como quem lê uma receita: uma linha por vez, de cima para baixo, sem pular nada. Trocar a ordem das linhas muda o resultado.

```python
print("Quebre os ovos")
print("Misture a massa")
print("Leve ao forno")
```

Antes de rodar o próximo exemplo, tente prever o que vai sair. Depois rode e compare.

```python
print("Total:")
print(3 * 5)
print("Fim da conta")
```

Esse hábito de **ler o código e prever o resultado** é um dos mais valiosos na programação. Quando o resultado é diferente do que você previu, você acabou de descobrir algo para aprender.

## Comentários

Um **comentário** é uma anotação no meio do código que o Python ignora. Ele serve para pessoas: para você mesmo daqui a um mês, ou para alguém que vá ler seu programa.

Tudo o que vem depois do símbolo `#` (cerquilha, o "jogo da velha") é comentário.

```python
# Este programa calcula o valor de uma compra
print("Valor da compra:")
print(3 * 12)  # 3 cadernos de 12 reais
```

Repare nos dois jeitos de usar:

- Em uma linha só dele, explicando o que vem a seguir.
- No fim de uma linha de código, explicando aquela linha.

Um bom comentário explica **o porquê** ou dá um contexto que o código sozinho não mostra. Comentar o óbvio só polui:

```python static
print("Oi")  # mostra Oi   <- não ajuda em nada
print(3 * 12)  # 3 cadernos de 12 reais   <- ajuda: diz o que os números significam
```

## Desligando uma linha

Como o Python ignora comentários, colocar `#` no começo de uma linha é um jeito rápido de **desligar** essa linha sem apagar. Isso é muito usado para testar.

```python
print("Linha 1")
# print("Linha 2")
print("Linha 3")
```

A linha 2 continua escrita, mas não roda. Para ligar de novo, é só tirar o `#`.

> [!warning] O `#` dentro de aspas não vira comentário, porque ali ele faz parte do texto. `print("Pedido #42")` mostra `Pedido #42`.

## Linhas em branco e espaços

Linhas em branco **no código** são ignoradas pelo Python. Use à vontade para separar as partes do programa e facilitar a leitura.

```python
# Parte 1: cabeçalho
print("Lista de tarefas")

# Parte 2: as tarefas
print("1. Estudar")
print("2. Praticar")
```

Espaços no meio da linha também são livres. Estas duas linhas fazem a mesma coisa, mas a segunda é mais fácil de ler:

```python
print(2+3*4)
print(2 + 3 * 4)
```

Já os espaços **no começo da linha** são outra história. No Python, esse recuo tem significado (você vai usar bastante a partir das aulas sobre condições). Por enquanto, a regra é simples: toda linha começa encostada na margem esquerda. Um espaço sobrando no começo causa erro:

```python error=IndentationError
print("Esta linha está certa")
  print("Esta tem espaços sobrando no começo")
```

## Planejando com comentários

Um truque de quem programa há muito tempo: antes de escrever o código, escreva os passos em comentários, em português. Depois é só preencher cada passo.

```python
# 1. Mostrar o título
print("Recibo")

# 2. Mostrar o valor de cada item
print("Camiseta:", 40)
print("Boné:", 25)

# 3. Mostrar o total
print("Total:", 40 + 25)
```

Quando um problema parecer grande, comece assim. Dividir em passos pequenos é metade do trabalho.

## Resumo

- O Python executa de cima para baixo, uma linha por vez. A ordem muda o resultado.
- `#` começa um comentário, que o Python ignora.
- Um `#` no começo da linha desliga a linha sem apagar.
- Linhas em branco e espaços no meio da linha são livres.
- Espaço no começo da linha tem significado. Por enquanto, não use.

:::exercise coloque-em-ordem
title: Coloque em ordem

As linhas do programa abaixo estão embaralhadas. Reorganize para que a saída seja:

```output
1. Acordar
2. Tomar café
3. Estudar Python
4. Descansar
```

Você não precisa digitar tudo de novo: recorte e cole as linhas no lugar certo.

:::starter
```python
print("3. Estudar Python")
print("1. Acordar")
print("4. Descansar")
print("2. Tomar café")
```
:::hint
O Python mostra as frases na mesma ordem em que os `print()` aparecem no código.
:::hint
A linha com `"1. Acordar"` precisa ser a primeira do programa, a com `"2. Tomar café"` a segunda, e assim por diante.
:::solution
```python
print("1. Acordar")
print("2. Tomar café")
print("3. Estudar Python")
print("4. Descansar")
```
Nada mudou dentro das linhas, só a posição delas. Como o Python executa de cima para baixo, a ordem das linhas no código é a ordem das frases na saída.
:::test As quatro frases na ordem certa
```output
1. Acordar
2. Tomar café
3. Estudar Python
4. Descansar
```
:::end

:::exercise desligue-a-linha
title: Desligue a linha errada

O programa abaixo mostra um aviso para os clientes de uma padaria, mas uma das linhas não deveria estar ali. Sem apagar nenhuma linha, faça a saída ficar assim:

```output
Padaria aberta
Pão quentinho saindo agora
Volte sempre
```

:::starter
```python
print("Padaria aberta")
print("Pão quentinho saindo agora")
print("Estamos sem pão")
print("Volte sempre")
```
:::hint
Para o Python ignorar uma linha sem que você precise apagar, transforme a linha em comentário.
:::hint
Coloque um `#` no começo da linha que mostra `Estamos sem pão`.
:::solution
```python
print("Padaria aberta")
print("Pão quentinho saindo agora")
# print("Estamos sem pão")
print("Volte sempre")
```
Com o `#` na frente, a terceira linha vira comentário e o Python passa direto por ela. A vantagem sobre apagar: no dia em que o pão acabar, basta tirar o `#`.
:::test Só as três frases certas
```output
Padaria aberta
Pão quentinho saindo agora
Volte sempre
```
:::end

:::exercise recibo-organizado
title: Um recibo passo a passo

O código inicial tem o plano de um recibo escrito em comentários, mas dois passos estão sem código e uma linha está com espaços sobrando no começo.

Complete e conserte para a saída ficar assim:

```output
Recibo
Caderno: 12
Caneta: 3
Total: 15
```

O total deve ser calculado pelo Python.

:::starter
```python
# 1. Mostrar o título
print("Recibo")

# 2. Mostrar o preço do caderno (12)
   print("Caderno:", 12)

# 3. Mostrar o preço da caneta (3)

# 4. Mostrar o total

```
:::hint
Primeiro conserte o erro: a linha do caderno tem espaços no começo. Ela precisa começar encostada na margem esquerda.
:::hint
Embaixo do comentário do passo 3, escreva um `print()` no mesmo formato do caderno. No passo 4, o total é a conta `12 + 3`, sem aspas.
:::solution
```python
# 1. Mostrar o título
print("Recibo")

# 2. Mostrar o preço do caderno (12)
print("Caderno:", 12)

# 3. Mostrar o preço da caneta (3)
print("Caneta:", 3)

# 4. Mostrar o total
print("Total:", 12 + 3)
```
Os comentários serviram de roteiro: cada passo virou uma linha de código. Os espaços no começo da linha do caderno causavam um `IndentationError`, porque no Python o recuo no início da linha tem significado. As linhas em branco entre os passos não mudam nada para o Python, só ajudam na leitura.
:::test O recibo completo
```output
Recibo
Caderno: 12
Caneta: 3
Total: 15
```
:::end

:::quiz
? O que o Python faz com o que vem depois de um `#` na linha?
+ Ignora
- Mostra na tela
- Executa duas vezes
= Tudo o que vem depois do # até o fim da linha é comentário, feito para pessoas lerem.

? O que este programa mostra? `print("A")`, depois `# print("B")`, depois `print("C")`, cada um em uma linha.
- A, B e C
+ A e C
- Só B
= A linha do meio começa com #, então é um comentário e não roda.

? Qual destas coisas causa erro no Python?
- Uma linha em branco no meio do código
- Espaços em volta do sinal de mais, como em `2 + 3`
+ Espaços sobrando no começo de uma linha
= O recuo no começo da linha tem significado no Python. Fora de um bloco, ele causa IndentationError.
:::end
