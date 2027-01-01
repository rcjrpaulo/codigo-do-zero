---
title: "KeyError no Python: o que é e como resolver"
description: "KeyError aparece quando o programa pede a um dicionário uma chave que não existe. Veja as causas mais comuns e como resolver com in e com o método get()."
error: KeyError
summary: "O programa pediu a um dicionário uma chave que não existe: chave escrita diferente, tipo trocado ou item que ainda não foi cadastrado."
order: 7
---

## O que é o KeyError

`KeyError` quer dizer **erro de chave**. Ele aparece quando o programa pede a um dicionário uma chave que não está lá.

Um dicionário guarda pares de **chave** e **valor**. Pense em uma tabela de preços: a chave é o nome do produto, e o valor é o preço. Você pergunta pela chave e recebe o valor. Se perguntar por um produto que não está na tabela, o Python não tem o que responder, e para com um `KeyError`.

## Como é a mensagem

```
Traceback (most recent call last):
  File "programa.py", line 2, in <module>
    print(precos["café"])
          ~~~~~~^^^^^^^^
KeyError: 'café'
```

A mensagem do `KeyError` é a mais curta de todas: depois dos dois-pontos vem só a chave que não foi encontrada, do jeito exato que o programa pediu. Não há frase em inglês para traduzir.

Repare nos detalhes dessa chave. Se ela aparece entre aspas (`'10'`), foi pedida como texto. Se aparece sem aspas (`10`), foi pedida como número. Espaços sobrando também ficam visíveis ali, como em `'café '`.

## Causas mais comuns

### 1. A chave não foi cadastrada

```python error=KeyError
precos = {"pão": 8, "leite": 5}
print(precos["café"])
```

O dicionário tem as chaves "pão" e "leite". "café" nunca foi incluído. Se o produto deveria existir, cadastre antes de usar:

```python
precos = {"pão": 8, "leite": 5}
precos["café"] = 18
print(precos["café"])
```

### 2. A chave foi escrita de outro jeito

A chave precisa ser **idêntica**: maiúsculas, minúsculas, acentos e espaços contam.

```python error=KeyError
capitais = {"Bahia": "Salvador", "Ceará": "Fortaleza"}
print(capitais["bahia"])
```

A chave cadastrada é "Bahia", com B maiúsculo.

```python
capitais = {"Bahia": "Salvador", "Ceará": "Fortaleza"}
print(capitais["Bahia"])
```

Quando a chave vem do que a pessoa digita, vale padronizar antes de procurar. Os métodos `strip()` (tira espaços das pontas) e `lower()` (passa para minúsculas) ajudam, desde que as chaves do dicionário também estejam em minúsculas.

### 3. Tipo da chave trocado

O número `10` e o texto `"10"` são chaves diferentes. Este caso é comum quando a chave vem do `input()`, que sempre devolve texto.

```python error=KeyError inputs=10
camisas = {10: "Marta", 9: "Bia"}
numero = input("Número da camisa: ")
print(camisas[numero])
```

As chaves do dicionário são números inteiros, e a variável `numero` guarda um texto. Converta antes de procurar:

```python inputs=10
camisas = {10: "Marta", 9: "Bia"}
numero = int(input("Número da camisa: "))
print(camisas[numero])
```

### 4. Somar em uma chave que ainda não existe

Para contar coisas com um dicionário, é comum escrever `contagem[item] += 1`. Essa linha lê o valor atual antes de somar. Se a chave ainda não existe, não há valor para ler.

```python error=KeyError
estoque = {"caneta": 12}
estoque["lápis"] += 5
```

Confira se a chave existe. Se não existir, crie com o valor inicial:

```python
estoque = {"caneta": 12}
if "lápis" in estoque:
    estoque["lápis"] += 5
else:
    estoque["lápis"] = 5
print(estoque)
```

## Duas formas seguras de consultar

Quando você não tem certeza de que a chave existe, há dois caminhos.

O primeiro é perguntar antes, com `in`:

```python
precos = {"pão": 8, "leite": 5}
produto = "café"
if produto in precos:
    print(produto, "custa", precos[produto])
else:
    print("Não temos", produto)
```

O segundo é o método `get()`. Ele devolve o valor da chave ou, se ela não existir, um valor padrão que você escolhe. Sem valor padrão, ele devolve `None`. Nos dois casos, não há erro.

```python
precos = {"pão": 8, "leite": 5}
print(precos.get("leite", 0))
print(precos.get("café", 0))
print(precos.get("café"))
```

> [!warning] O `get()` esconde o problema. Use quando a falta da chave for uma situação normal do programa. Se a chave **deveria** existir, o `KeyError` é um aviso útil de que algo está errado.

## Como resolver, passo a passo

1. Leia a chave que aparece na mensagem. Repare se está entre aspas e se tem espaços.
2. Mostre as chaves que existem de verdade com `print(dicionario.keys())`, na linha anterior à do erro.
3. Compare a chave pedida com as que existem, letra por letra: maiúsculas, acentos, espaços.
4. Confira o tipo: a chave pedida é texto e as do dicionário são números, ou o contrário?
5. Se a chave realmente pode não existir, use `in` ou `get()`.

## Como evitar

- Padronize as chaves: todas em minúsculas e sem espaços nas pontas.
- Converta o que vem do `input()` para o mesmo tipo das chaves.
- Use `in` antes de consultar chaves que dependem do usuário.
- Para contagens, crie a chave com valor inicial antes de somar.

## Para continuar

- O [mapa do curso](/python/) mostra em qual módulo entram os dicionários.
- A conversão do que vem do teclado está em [Lendo números com input()](/python/input-com-numeros/).
- Em listas, o erro equivalente é o [IndexError](/erros-do-python/indexerror/): a posição pedida não existe.
- Se você escreveu `precos.cafe` em vez de `precos["café"]`, o erro vira [AttributeError](/erros-do-python/attributeerror/).
- A chave ficou sem aspas, como em `precos[café]`? O Python procura uma variável com esse nome, e o erro é [NameError](/erros-do-python/nameerror/).

:::faq
Q: Por que a mensagem do KeyError é só uma palavra?
A: Porque o Python mostra apenas a chave que ele não encontrou no dicionário. Essa é a informação mais útil: compare essa chave com as que existem de verdade, usando print(dicionario.keys()).

Q: Qual é a diferença entre dicionario["chave"] e dicionario.get("chave")?
A: Com colchetes, uma chave que não existe causa KeyError. Com get(), o programa recebe None (ou o valor padrão que você passar como segundo argumento) e continua rodando.

Q: Como saber se uma chave existe antes de usar?
A: Use o operador in, como em if "café" in precos. A expressão dá True quando a chave existe e False quando não existe.

Q: Qual é a diferença entre KeyError e IndexError?
A: Os dois significam "isso que você pediu não existe aqui". O KeyError acontece em dicionários, que são consultados por chave. O IndexError acontece em listas, textos e tuplas, que são consultados por posição.
:::end
