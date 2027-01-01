---
title: "IndentationError no Python: o que é e como resolver"
description: "IndentationError é erro de recuo no começo da linha. Veja as mensagens expected an indented block e unexpected indent, com exemplos para rodar e consertar."
error: IndentationError
summary: "O recuo (os espaços no começo da linha) está errado: faltou recuar dentro de um bloco, sobrou espaço ou as linhas ficaram desalinhadas."
order: 2
---

## O que é o IndentationError

`IndentationError` quer dizer **erro de indentação**. Indentação é o recuo: os espaços no começo da linha.

Em muitas linguagens, o recuo é só capricho. No Python ele tem significado: é o recuo que diz quais linhas estão **dentro** de um `if`, de um `for`, de um `while` ou de uma função. Se o recuo está errado, o Python não sabe onde o bloco começa e onde termina.

Assim como o `SyntaxError`, este erro é detectado antes de o programa rodar. Enquanto ele existir, nenhuma linha é executada.

## Como é a mensagem

```
  File "programa.py", line 3
    print("Aprovado")
    ^^^^^
IndentationError: expected an indented block after 'if' statement on line 2
```

As três mensagens que você vai encontrar:

| Mensagem em inglês | Tradução |
|---|---|
| `expected an indented block` | era esperado um bloco com recuo |
| `unexpected indent` | recuo inesperado (sobrando) |
| `unindent does not match any outer indentation level` | a volta do recuo não combina com nenhum nível anterior |

## Causas mais comuns

### 1. Faltou o recuo depois dos dois-pontos

Toda linha que termina com dois-pontos abre um bloco. As linhas de dentro precisam começar mais à direita. Sem isso, a mensagem é `expected an indented block`.

```python error=IndentationError
nota = 7
if nota >= 6:
print("Aprovado")
```

O `print` deveria estar dentro do `if`, mas começa na mesma coluna que ele. O conserto são 4 espaços no começo da linha:

```python
nota = 7
if nota >= 6:
    print("Aprovado")
```

### 2. Recuo sobrando

Se a linha começa com espaços sem estar dentro de um bloco, a mensagem é `unexpected indent`. Acontece muito ao colar código ou ao apertar a barra de espaço sem querer.

```python error=IndentationError
print("Lista de compras")
    print("Arroz")
print("Feijão")
```

```python
print("Lista de compras")
print("Arroz")
print("Feijão")
```

### 3. Linhas do mesmo bloco desalinhadas

As linhas de um mesmo bloco precisam começar **exatamente** na mesma coluna. Um espaço a mais em uma delas já é erro:

```python error=IndentationError
idade = 70
if idade >= 60:
    print("Atendimento preferencial")
     print("Dirija-se ao guichê 1")
```

A segunda linha do bloco tem 5 espaços, e a primeira tem 4.

```python
idade = 70
if idade >= 60:
    print("Atendimento preferencial")
    print("Dirija-se ao guichê 1")
```

### 4. A volta do recuo não bate com nada

Quando o bloco termina, a linha seguinte precisa voltar para a mesma coluna de um nível que já existia. No exemplo, a última linha tem 2 espaços: não está dentro do `if` (seriam 4) nem fora dele (seriam 0). A mensagem é `unindent does not match any outer indentation level`.

```python error=IndentationError
saldo = 50
if saldo > 0:
    print("Saldo positivo")
  print("Fim da consulta")
```

```python
saldo = 50
if saldo > 0:
    print("Saldo positivo")
print("Fim da consulta")
```

### 5. Bloco vazio ou só com comentário

Um bloco precisa de pelo menos um comando. Comentário não conta, porque o Python ignora comentários.

```python error=IndentationError
dia = "sábado"
if dia == "domingo":
    # depois eu decido o que fazer aqui
print("Fim")
```

Se você ainda não sabe o que vai dentro do bloco, use `pass`, que é um comando que não faz nada:

```python
dia = "sábado"
if dia == "domingo":
    pass
print("Fim")
```

## Tab e espaços misturados

Existe um erro primo do `IndentationError`: o `TabError`. Ele aparece quando, no mesmo bloco, uma linha foi recuada com a tecla <kbd>Tab</kbd> e outra com espaços. Na tela as duas parecem iguais, mas para o Python são diferentes. A mensagem é `inconsistent use of tabs and spaces in indentation`.

A solução é apagar o recuo das linhas do bloco e refazer todas do mesmo jeito. A convenção do Python é usar **4 espaços** por nível. A maioria dos editores, incluindo o deste site, já transforma o <kbd>Tab</kbd> em espaços.

## Como resolver, passo a passo

1. Veja o número da linha na mensagem e vá até ela.
2. Leia a mensagem: `expected an indented block` pede **mais** recuo; `unexpected indent` pede **menos**; `unindent does not match` pede **alinhamento**.
3. Olhe a linha de cima. Ela termina com dois-pontos? Então a linha do erro precisa estar 4 espaços mais à direita que ela.
4. Compare o começo da linha com as vizinhas do mesmo bloco. Todas precisam começar na mesma coluna.
5. Na dúvida, apague todos os espaços do começo da linha e digite de novo: 4 espaços para cada nível.
6. Rode de novo.

## Como evitar

- Use sempre 4 espaços por nível. Não misture com <kbd>Tab</kbd>.
- Depois de digitar os dois-pontos e apertar <kbd>Enter</kbd>, deixe o editor criar o recuo sozinho.
- Ao colar código de outro lugar, confira o recuo das linhas coladas antes de rodar.
- Leia o recuo como parte do programa: o que está recuado só acontece dentro daquele bloco.

## Para continuar

- A aula [if: a primeira decisão do programa](/python/if-primeira-decisao/) explica blocos e recuo desde o começo.
- Em [if e else: um caminho ou outro](/python/if-else/) e [elif: escolhendo entre várias opções](/python/elif-varias-opcoes/) você pratica blocos com mais de um caminho.
- A aula [Erros são normais](/python/erros-sao-normais/) mostra como ler a mensagem e achar a linha.
- Se o recuo está certo e o erro continua, veja [SyntaxError](/erros-do-python/syntaxerror/): pode ter faltado o dois-pontos.

:::faq
Q: Quantos espaços devo usar em cada nível de recuo?
A: A convenção do Python é 4 espaços. O Python aceita outras quantidades, desde que todas as linhas do mesmo bloco usem a mesma, mas 4 é o padrão que você vai encontrar em quase todo código.

Q: Posso usar a tecla Tab em vez de espaços?
A: Pode apertar a tecla, porque a maioria dos editores troca o Tab por 4 espaços automaticamente. O que não pode é misturar, no mesmo bloco, linhas recuadas com o caractere Tab e linhas recuadas com espaços: isso dá TabError.

Q: Qual é a diferença entre IndentationError e SyntaxError?
A: O IndentationError é um tipo específico de erro de sintaxe: ele trata só do recuo no começo da linha. Os dois são encontrados antes de o programa rodar e, por isso, impedem que qualquer linha seja executada.

Q: Meu código parece alinhado e o erro continua. O que pode ser?
A: Provavelmente há mistura de Tab com espaços, que não dá para ver na tela. Apague o recuo das linhas do bloco e digite de novo, usando só espaços.
:::end
