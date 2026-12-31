---
titulo: "Dicionários: chave e valor"
descricao: Guarde informações com nome usando dicionários. Aprenda a criar, consultar pela chave, adicionar, alterar e remover pares de chave e valor.
minutos: 30
status: completo
objetivos:
  - Criar dicionários com chaves e valores
  - Consultar, adicionar e alterar valores
  - Evitar o KeyError com in e get
  - Remover pares com del e pop
---

## Quando a posição não diz nada

Em uma lista, você encontra um item pela **posição**: o primeiro, o terceiro, o último. Funciona bem para filas e sequências. Agora pense na tabela de preços de uma barraca:

```python
produtos = ["pastel", "tapioca", "água"]
precos = [8.0, 12.0, 3.0]

print(precos[1])
```

Para saber o preço da tapioca, você precisa lembrar que ela está na posição 1 das duas listas, e torcer para ninguém mexer na ordem de uma delas. O que você queria mesmo era perguntar: "qual é o preço **da tapioca**?".

O **dicionário** faz isso. Nele, cada valor é guardado junto de um nome, a **chave**, e é pela chave que você consulta. O nome vem do dicionário de papel: você procura uma palavra (a chave) e encontra o significado (o valor). A agenda do celular é outro exemplo: pelo nome da pessoa, você acha o telefone.

## Criando um dicionário

Um dicionário se escreve com **chaves** `{ }`. Dentro, cada item é um par `chave: valor`, e os pares são separados por vírgula:

```python
precos = {"pastel": 8.0, "tapioca": 12.0, "água": 3.0}

print(precos)
print(type(precos))
print(len(precos))
```

O `len()` conta os pares: aqui são 3.

Quando o dicionário é grande, o costume é escrever um par por linha. O Python aceita, desde que tudo fique entre as chaves:

```python
aluna = {
    "nome": "Lia",
    "idade": 14,
    "turma": "8B",
}

print(aluna)
```

Os valores podem ser de qualquer tipo, e de tipos diferentes no mesmo dicionário. As chaves quase sempre são textos.

> [!nota] A palavra "chave" aparece com dois sentidos nesta aula: o símbolo `{ }` e o nome que identifica cada valor. Pelo contexto dá para saber qual é.

## Consultando pela chave

Para pegar um valor, use colchetes, como nas listas. No lugar do índice vai a **chave**:

```python
precos = {"pastel": 8.0, "tapioca": 12.0, "água": 3.0}

print(precos["tapioca"])

total = precos["pastel"] + precos["água"]
print(f"Pastel e água: R$ {total:.2f}")
```

A chave pode vir de uma variável, como a resposta de um `input()`:

```python entradas=pastel
precos = {"pastel": 8.0, "tapioca": 12.0, "água": 3.0}

pedido = input("O que você quer? ")
print(f"{pedido} custa R$ {precos[pedido]:.2f}")
```

## Adicionando e alterando

As duas coisas se fazem com a mesma escrita: `dicionario[chave] = valor`.

```python
precos = {"pastel": 8.0, "tapioca": 12.0}

precos["suco"] = 7.0
print(precos)

precos["pastel"] = 9.0
print(precos)
```

- Se a chave **não existe**, o par é criado.
- Se a chave **já existe**, o valor antigo é substituído.

Uma chave nunca aparece duas vezes no mesmo dicionário. Isso é diferente das listas, em que guardar em uma posição que não existe dá erro. No dicionário, é assim que ele cresce.

O atalho `+=` também funciona sobre um valor:

```python
estoque = {"caneta": 15, "caderno": 4}

estoque["caneta"] += 10
estoque["caderno"] -= 1

print(estoque)
```

Um dicionário pode começar vazio e ser preenchido aos poucos, como uma lista:

```python
agenda = {}

agenda["Ana"] = "98888-1111"
agenda["Beto"] = "97777-2222"

print(agenda)
```

## KeyError: a chave que não existe

Consultar uma chave que não está no dicionário para o programa com `KeyError`:

```python erro=KeyError
precos = {"pastel": 8.0, "tapioca": 12.0}

print(precos["coxinha"])
```

A última linha da mensagem mostra a chave que o Python procurou e não achou. As causas mais comuns:

- A chave foi digitada diferente: `"Pastel"` com maiúscula não é `"pastel"`.
- A chave veio de um `input()`, e a pessoa pediu algo que não está cadastrado.

A página [KeyError](/erros-do-python/keyerror/) mostra mais casos. Existem dois jeitos de evitar esse erro.

## in: a chave existe?

O operador `in` pergunta se uma **chave** está no dicionário:

```python entradas=coxinha
precos = {"pastel": 8.0, "tapioca": 12.0, "água": 3.0}

pedido = input("O que você quer? ")

if pedido in precos:
    print(f"{pedido} custa R$ {precos[pedido]:.2f}")
else:
    print(f"Não temos {pedido}.")
```

> [!atencao] Em um dicionário, o `in` procura só nas **chaves**. `8.0 in precos` dá `False`, mesmo existindo um produto com esse preço.

## get(): consulta com plano B

O método `get()` consulta a chave e, se ela não existir, devolve um valor reserva em vez de dar erro. O valor reserva é o segundo item dos parênteses:

```python
estoque = {"caneta": 15, "caderno": 4}

print(estoque.get("caneta", 0))
print(estoque.get("borracha", 0))
print(estoque.get("borracha"))
```

- `estoque.get("caneta", 0)` achou a chave e devolveu o valor dela, 15.
- `estoque.get("borracha", 0)` não achou e devolveu o reserva, 0.
- Sem o valor reserva, o `get()` devolve `None`, o "nada" do Python.

Use colchetes quando a chave **tem de existir** e a falta dela é um defeito do programa. Use `in` ou `get()` quando a falta da chave é uma situação normal.

## Removendo

O `del` apaga o par. O método `pop()` apaga e **devolve o valor**, como o `pop()` das listas:

```python
estoque = {"caneta": 15, "caderno": 4, "régua": 0}

del estoque["régua"]
print(estoque)

quantidade = estoque.pop("caderno")
print(quantidade)
print(estoque)
```

Os dois dão `KeyError` se a chave não existir. Na dúvida, confira antes com `in`.

## Lista ou dicionário?

| | Lista | Dicionário |
|---|---|---|
| Escrita | `["a", "b"]` | `{"chave": "valor"}` |
| Como se encontra um item | pela posição: `lista[0]` | pela chave: `dicionario["chave"]` |
| Adicionar | `lista.append(item)` | `dicionario[chave] = valor` |
| O `in` procura | nos itens | nas chaves |
| Uso típico | vários valores do mesmo tipo, em ordem | valores com nome: fichas, tabelas de consulta |

Pergunte-se como você vai procurar o dado. "O terceiro da fila": lista. "O telefone da Ana": dicionário.

## Erros comuns

Esquecer as aspas da chave. Sem aspas, o Python procura uma variável com esse nome:

```python erro=NameError
precos = {"pastel": 8.0}
print(precos[pastel])
```

Usar posição em um dicionário. Ele não tem "primeiro item": o `0` entre colchetes é tratado como uma chave, que não existe:

```python erro=KeyError
precos = {"pastel": 8.0, "tapioca": 12.0}
print(precos[0])
```

Repetir a chave na criação. Não dá erro, mas só o último valor fica:

```python
precos = {"pastel": 8.0, "tapioca": 12.0, "pastel": 10.0}
print(precos)
```

Usar `+=` em uma chave que ainda não existe. O `+=` precisa do valor antigo para somar:

```python erro=KeyError
estoque = {"caneta": 15}
estoque["lápis"] += 5
```

## Resumo

- Um dicionário guarda pares de chave e valor: `{"pastel": 8.0, "água": 3.0}`.
- `dicionario[chave]` consulta. Se a chave não existe, dá `KeyError`.
- `dicionario[chave] = valor` cria o par ou troca o valor, se a chave já existir.
- `chave in dicionario` responde se a chave existe. O `in` não olha os valores.
- `dicionario.get(chave, reserva)` consulta sem risco de erro.
- `del dicionario[chave]` apaga o par. `dicionario.pop(chave)` apaga e devolve o valor.
- Cada chave aparece uma vez só, e maiúsculas contam.

:::exercicio ficha-do-aluno
titulo: A ficha do aluno

Leia o nome de um aluno, a idade (número inteiro) e a turma, nesta ordem. Guarde os três em um dicionário chamado `aluno`, com as chaves `nome`, `idade` e `turma`. Depois mostre a ficha, pegando os valores do dicionário.

Para as entradas `Davi`, `13` e `7A`, a saída é:

```saida
Nome: Davi
Idade: 13
Turma: 7A
```

O teste também confere o dicionário `aluno`.

:::inicial
```python
nome = input("Nome: ")
idade = int(input("Idade: "))
turma = input("Turma: ")

# Crie o dicionário aluno e mostre a ficha
```
:::dica
O dicionário se cria com chaves, e cada par é `"chave": valor`. As chaves são textos, entre aspas. Os valores são as variáveis que já foram lidas.
:::dica
A criação fica assim: `aluno = {"nome": nome, "idade": idade, "turma": turma}`.
:::dica
Para mostrar, consulte pela chave dentro da f-string: `print(f"Nome: {aluno['nome']}")`. Dentro de uma f-string com aspas duplas, use aspas simples na chave.
:::solucao
```python
nome = input("Nome: ")
idade = int(input("Idade: "))
turma = input("Turma: ")

aluno = {"nome": nome, "idade": idade, "turma": turma}

print(f"Nome: {aluno['nome']}")
print(f"Idade: {aluno['idade']}")
print(f"Turma: {aluno['turma']}")
```
Em cada par, a parte da esquerda é a chave (um texto fixo, entre aspas) e a da direita é o valor (a variável lida). O dicionário junta os três dados do aluno em uma coisa só, em que cada valor tem nome. Na hora de mostrar, a chave vai entre aspas simples porque a f-string já usa aspas duplas por fora. A idade foi guardada como `int`, por causa da conversão feita na leitura.
:::teste Ficha do Davi
```entrada
Davi
13
7A
```
```saida
Nome: Davi
Idade: 13
Turma: 7A
```
```chamada
aluno
```
```esperado
{"nome": "Davi", "idade": 13, "turma": "7A"}
```
:::teste Ficha da Sofia
```entrada
Sofia
16
2C
```
```saida
Nome: Sofia
Idade: 16
Turma: 2C
```
```chamada
aluno
```
```esperado
{"nome": "Sofia", "idade": 16, "turma": "2C"}
```
:::fim

:::exercicio consultar-preco
titulo: Quanto custa?

O código inicial tem a tabela de preços de uma papelaria. Leia o nome de um produto. Se ele estiver na tabela, mostre o preço com duas casas decimais. Senão, mostre `Produto não cadastrado`.

Para a entrada `caderno`, a saída é:

```saida
caderno: R$ 18.90
```

Para a entrada `mochila`, a saída é:

```saida
Produto não cadastrado
```

:::inicial
```python
precos = {"caneta": 2.5, "caderno": 18.9, "borracha": 1.75, "régua": 4.0}

produto = input("Produto: ")

```
:::dica
Consultar direto com `precos[produto]` dá `KeyError` quando o produto não existe. Pergunte antes se a chave está no dicionário.
:::dica
A condição é `if produto in precos:`. Dentro dela, o preço é `precos[produto]`.
:::dica
A linha do preço: `print(f"{produto}: R$ {precos[produto]:.2f}")`. No `else`, a mensagem de produto não cadastrado.
:::solucao
```python
precos = {"caneta": 2.5, "caderno": 18.9, "borracha": 1.75, "régua": 4.0}

produto = input("Produto: ")

if produto in precos:
    print(f"{produto}: R$ {precos[produto]:.2f}")
else:
    print("Produto não cadastrado")
```
O `in` confere se o texto digitado é uma das chaves. Só quando é, o programa consulta `precos[produto]`, e assim o `KeyError` nunca acontece. Não foi preciso laço nem uma sequência de `elif`, um para cada produto: o dicionário vai direto ao valor. E a tabela pode ganhar mil produtos sem que o `if` mude uma letra.
:::teste Caderno
```entrada
caderno
```
```saida
caderno: R$ 18.90
```
:::teste Produto que não existe
```entrada
mochila
```
```saida
Produto não cadastrado
```
:::teste Borracha
```entrada
borracha
```
```saida
borracha: R$ 1.75
```
:::teste Maiúscula é outra chave
```entrada
Caneta
```
```saida
Produto não cadastrado
```
:::fim

:::exercicio chegou-mercadoria
titulo: Chegou mercadoria

O código inicial tem o estoque de um mercadinho. Chegou uma entrega: leia o nome do produto e, depois, a quantidade que chegou (número inteiro). Se o produto já existe no estoque, some a quantidade. Se não existe, cadastre com essa quantidade. Mostre a quantidade atual do produto e quantos produtos diferentes o estoque tem.

Para as entradas `arroz` e `20`, a saída é:

```saida
arroz: 32 unidades
Produtos no estoque: 3
```

Para as entradas `café` e `6`, a saída é:

```saida
café: 6 unidades
Produtos no estoque: 4
```

:::inicial
```python
estoque = {"arroz": 12, "feijão": 8, "macarrão": 0}

produto = input("Produto: ")
quantidade = int(input("Quantidade que chegou: "))

```
:::dica
São dois casos, e o `in` separa os dois: o produto já é uma chave do estoque ou ainda não é.
:::dica
Se já existe, some com `estoque[produto] += quantidade`. Se não existe, crie com `estoque[produto] = quantidade`.
:::dica
A quantidade de produtos diferentes é `len(estoque)`.
:::solucao
```python
estoque = {"arroz": 12, "feijão": 8, "macarrão": 0}

produto = input("Produto: ")
quantidade = int(input("Quantidade que chegou: "))

if produto in estoque:
    estoque[produto] += quantidade
else:
    estoque[produto] = quantidade

print(f"{produto}: {estoque[produto]} unidades")
print(f"Produtos no estoque: {len(estoque)}")
```
O `+=` só pode ser usado em uma chave que já existe, porque ele precisa do valor antigo. Por isso o `if`: produto conhecido soma, produto novo é criado. Depois do `if`, a chave existe nos dois casos, e a consulta `estoque[produto]` é segura. O `len()` conta os pares, e aumenta só quando um produto novo entra.

As quatro linhas do `if` e do `else` cabem em uma, com `get()`: `estoque[produto] = estoque.get(produto, 0) + quantidade`.
:::teste Chegou arroz
```entrada
arroz
20
```
```saida
arroz: 32 unidades
Produtos no estoque: 3
```
:::teste Produto novo
```entrada
café
6
```
```saida
café: 6 unidades
Produtos no estoque: 4
```
:::teste Produto que estava zerado
```entrada
macarrão
15
```
```saida
macarrão: 15 unidades
Produtos no estoque: 3
```
:::fim

:::exercicio tradutor
titulo: Tradutor de bolso

O código inicial tem um pequeno dicionário de português para inglês. Leia uma palavra em português e mostre a tradução. A pessoa pode digitar com letras maiúsculas ou com espaços sobrando: o programa deve entender do mesmo jeito. Se a palavra não estiver no dicionário, avise.

Para a entrada `Gato`, a saída é:

```saida
gato em inglês é cat
```

Para a entrada `janela`, a saída é:

```saida
Não sei traduzir janela
```

Nas duas frases, mostre a palavra já em minúsculas e sem os espaços das pontas.

:::inicial
```python
traducoes = {"casa": "house", "gato": "cat", "livro": "book", "água": "water", "escola": "school"}

palavra = input("Palavra em português: ")

```
:::dica
Antes de consultar, arrume a palavra com os métodos de texto: `palavra = palavra.strip().lower()`.
:::dica
Com a palavra arrumada, confira se ela é uma chave: `if palavra in traducoes:`.
:::dica
A tradução é `traducoes[palavra]`. Use uma f-string em cada caminho do `if` e do `else`.
:::solucao
```python
traducoes = {"casa": "house", "gato": "cat", "livro": "book", "água": "water", "escola": "school"}

palavra = input("Palavra em português: ")
palavra = palavra.strip().lower()

if palavra in traducoes:
    print(f"{palavra} em inglês é {traducoes[palavra]}")
else:
    print(f"Não sei traduzir {palavra}")
```
As chaves do dicionário estão todas em minúsculas e sem espaços. Para a busca funcionar, a palavra digitada precisa ficar no mesmo formato, e é isso que `strip().lower()` faz antes da consulta. Sem essa linha, `Gato` não seria encontrada, porque para o dicionário `"Gato"` e `"gato"` são chaves diferentes. Padronizar a entrada antes de procurar é um hábito que evita muito `KeyError`.
:::teste Gato com maiúscula
```entrada
Gato
```
```saida
gato em inglês é cat
```
:::teste Palavra que não está no dicionário
```entrada
janela
```
```saida
Não sei traduzir janela
```
:::teste Tudo em maiúsculas
```entrada
ESCOLA
```
```saida
escola em inglês é school
```
:::teste Espaços no começo
```entrada
   livro
```
```saida
livro em inglês é book
```
:::fim

:::quiz
? Com `idades = {"Ana": 12, "Beto": 15}`, como se consulta a idade do Beto?
- `idades[1]`
+ `idades["Beto"]`
- `idades.Beto`
= O valor é consultado pela chave, entre colchetes. O dicionário não usa posição.

? O que a linha `idades["Caio"] = 9` faz, se a chave Caio ainda não existe?
- Dá KeyError
+ Cria o par Caio e 9 no dicionário
- Não faz nada
= Guardar em uma chave nova cria o par. Se a chave já existisse, o valor seria substituído.

? Com `precos = {"pão": 0.75}`, o que `precos.get("leite", 0)` devolve?
+ 0
- Um KeyError
- `None`
= O get devolve o valor reserva quando a chave não existe. Sem o segundo valor, devolveria None.

? Em um dicionário, o que o operador `in` procura?
- Os valores
+ As chaves
- As chaves e os valores
= O in confere apenas as chaves. `"pão" in precos` é verdadeiro, e `0.75 in precos` é falso.
:::fim
