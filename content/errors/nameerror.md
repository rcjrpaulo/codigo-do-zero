---
title: "NameError no Python: o que é e como resolver"
description: "NameError: name is not defined aparece quando o Python não conhece um nome. Veja as causas (digitação, falta de aspas, ordem das linhas) com exemplos."
error: NameError
summary: "O Python encontrou um nome que não conhece: variável escrita errado, texto sem aspas ou variável usada antes de ser criada."
order: 3
---

## O que é o NameError

`NameError` quer dizer **erro de nome**. Ele aparece quando o programa usa uma palavra que o Python não conhece: não é um comando da linguagem e nada com esse nome foi criado antes daquela linha.

Diferente do `SyntaxError`, a escrita da linha está dentro das regras. O problema é só o nome. Por isso o programa começa a rodar e para quando chega nessa linha.

## Como é a mensagem

```
Traceback (most recent call last):
  File "programa.py", line 2, in <module>
    print(idade)
          ^^^^^
NameError: name 'idade' is not defined
```

A última linha diz tudo: `name 'idade' is not defined` significa "o nome 'idade' não está definido". O nome entre aspas simples é exatamente a palavra que o Python não reconheceu. Comece sempre por ela.

Às vezes a mensagem termina com uma sugestão, como `Did you mean: 'total'?` ("você quis dizer 'total'?") ou `Did you forget to import 'math'?` ("você esqueceu de importar 'math'?"). Vale a pena ler: ela costuma acertar.

## Causas mais comuns

### 1. Erro de digitação

Uma letra trocada, faltando ou sobrando já é outro nome para o Python.

```python error=NameError
preco_total = 45
print(preco_totl)
```

A variável criada foi `preco_total`. Na linha 2 falta a letra "a".

```python
preco_total = 45
print(preco_total)
```

Vale também para os comandos do Python. `pritn` e `Print` não existem, só `print`.

### 2. Maiúsculas e minúsculas

Para o Python, `nome`, `Nome` e `NOME` são três nomes diferentes.

```python error=NameError
cidade = "Recife"
print(Cidade)
```

```python
cidade = "Recife"
print(cidade)
```

O mesmo vale para `True`, `False` e `None`, que começam com letra maiúscula. Escrever `true` ou `false` dá `NameError`.

### 3. Texto sem aspas

Sem aspas, o Python entende a palavra como nome de variável e vai procurar uma variável com esse nome.

```python error=NameError
fruta = banana
print(fruta)
```

Não existe nenhuma variável chamada `banana`. O que se queria era o **texto** "banana":

```python
fruta = "banana"
print(fruta)
```

### 4. Variável usada antes de ser criada

O Python executa de cima para baixo. Uma variável só existe depois da linha que dá um valor a ela.

```python error=NameError
print("Total a pagar:", total)
total = 30 + 12
```

```python
total = 30 + 12
print("Total a pagar:", total)
```

Uma variação desse caso: a variável é criada dentro de um `if`, e a condição dá falso. O bloco não roda, a variável nunca é criada e a linha de baixo falha.

```python error=NameError
nota = 4
if nota >= 6:
    situacao = "aprovado"
print(situacao)
```

A saída é garantir que a variável receba um valor nos dois caminhos:

```python
nota = 4
if nota >= 6:
    situacao = "aprovado"
else:
    situacao = "reprovado"
print(situacao)
```

### 5. Faltou importar um módulo

Algumas ferramentas do Python ficam em módulos e precisam de `import` antes de serem usadas.

```python error=NameError
print(math.sqrt(49))
```

```python
import math

print(math.sqrt(49))
```

## Como resolver, passo a passo

1. Leia a última linha da mensagem e copie o nome que está entre aspas simples.
2. Vá até a linha indicada e encontre esse nome.
3. Era para ser um texto? Coloque aspas.
4. Era para ser uma variável? Procure a linha em que ela foi criada e compare letra por letra, incluindo maiúsculas, minúsculas e o sublinhado.
5. A variável foi criada **antes** da linha do erro? Se a criação está mais abaixo, ou dentro de um `if` que não rodou, mude a ordem ou dê um valor inicial.
6. Era um comando do Python ou algo de um módulo? Confira a escrita e veja se o `import` está no começo do programa.

## Como evitar

- Escolha nomes simples e fáceis de digitar, sempre em minúsculas: `preco_total`, `nome_cliente`.
- Crie as variáveis no começo do programa, antes de qualquer `if`.
- Rode o programa a cada poucas linhas. O erro aparece perto de onde você acabou de escrever.
- Ao reaproveitar um nome, copie do lugar onde ele foi criado em vez de digitar de novo.

## Para continuar

- A aula [Variáveis: guardando valores](/python/variaveis/) ensina a criar variáveis e escolher nomes.
- Em [Tipos de dados: int, float, str e bool](/python/tipos-de-dados/) você vê por que textos precisam de aspas.
- A aula [Erros são normais](/python/erros-sao-normais/) treina a leitura da mensagem.
- Se o nome existe, mas o que vem depois do ponto não existe, o erro é outro: [AttributeError](/erros-do-python/attributeerror/).
- Se o que falhou foi a linha do `import`, veja [ModuleNotFoundError](/erros-do-python/modulenotfounderror/).

:::faq
Q: O que significa name is not defined?
A: Significa "o nome não está definido". O Python encontrou uma palavra que não é comando da linguagem nem variável criada antes daquela linha. O nome problemático aparece entre aspas simples na mensagem.

Q: Eu criei a variável e mesmo assim deu NameError. Por quê?
A: Quase sempre é um destes três motivos: o nome foi escrito de um jeito na criação e de outro no uso (uma letra ou uma maiúscula de diferença), a variável foi criada em uma linha que vem depois da linha do erro, ou ela foi criada dentro de um if cujo bloco não rodou.

Q: Qual é a diferença entre NameError e SyntaxError?
A: No SyntaxError a escrita da linha quebra as regras da linguagem, e o programa nem começa a rodar. No NameError a escrita está correta, mas existe um nome desconhecido, e o programa roda até chegar nessa linha.

Q: Variável criada dentro de uma função existe fora dela?
A: Não. Uma variável criada dentro de uma função só existe lá dentro. Se você tentar usar esse nome fora da função, o Python responde com NameError. Para levar o valor para fora, a função precisa devolvê-lo com return.
:::end
