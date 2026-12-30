---
titulo: Consultar o preço de um produto com dicionário
descricao: Exercício resolvido de Python com dicionário e get(). Leia o nome de um produto e mostre o preço dele, ou um aviso quando o produto não existir na tabela.
assunto: dicionarios
nivel: facil
---

Uma mercearia guarda a tabela de preços em um dicionário: o nome do produto é a chave, e o preço é o valor. O código inicial já traz essa tabela pronta.

Faça um programa que leia o nome de um produto e mostre o preço dele, com duas casas decimais, neste formato: `Preço: R$ 6.50`.

Se o produto não estiver na tabela, mostre `Produto não encontrado`.

O cliente pode digitar o nome com letras maiúsculas (`Café`, `LEITE`), e a consulta precisa funcionar do mesmo jeito.

Exemplo: para a entrada `arroz`, a saída é:

```saida
Preço: R$ 6.50
```

Para a entrada `sabão`, a saída é:

```saida
Produto não encontrado
```

:::inicial
```python
precos = {
    "arroz": 6.50,
    "feijão": 8.90,
    "café": 15.00,
    "leite": 4.75,
}

produto = input("Qual produto? ")

```
:::dica
As chaves do dicionário estão todas em minúsculas. Antes de consultar, passe o texto digitado para minúsculas com `lower()`.
:::dica
Consultar com colchetes, `precos[nome]`, dá erro quando a chave não existe. O método `get()` é mais tranquilo: `precos.get(nome)` devolve o preço ou, se a chave não existir, o valor especial `None`.
:::dica
Guarde o resultado: `preco = precos.get(nome)`. Depois decida com `if preco is None:`. Nesse caso, mostre o aviso. No `else`, mostre `print(f"Preço: R$ {preco:.2f}")`.
:::solucao
```python
precos = {
    "arroz": 6.50,
    "feijão": 8.90,
    "café": 15.00,
    "leite": 4.75,
}

produto = input("Qual produto? ")

nome = produto.lower()    # as chaves estão em minúsculas
preco = precos.get(nome)  # devolve None se o produto não existir

if preco is None:
    print("Produto não encontrado")
else:
    print(f"Preço: R$ {preco:.2f}")
```
Um dicionário funciona como uma tabela de consulta: você entrega a chave e recebe o valor na hora, sem precisar percorrer nada.

Existem dois jeitos de consultar. Com colchetes, `precos["sabão"]`, o Python exige que a chave exista. Se ela não existir, o programa para com `KeyError`. Com `precos.get("sabão")`, uma chave que não existe não é um erro: o método devolve `None`, o valor que o Python usa para dizer "nada aqui".

Como o programa não sabe o que o cliente vai digitar, o `get()` é a escolha segura. Depois da consulta, o `if preco is None` separa os dois casos: produto fora da tabela ou preço encontrado.

O `lower()` cuida das maiúsculas. Para o Python, `"Café"` e `"café"` são textos diferentes, e uma consulta com `Café` não acharia nada. Convertendo antes, `Café`, `CAFÉ` e `café` chegam ao dicionário do mesmo jeito. O acento não atrapalha: `É` vira `é`.

O `:.2f` mostra o preço com duas casas decimais. Sem ele, 6.50 apareceria como `6.5` e 15.00 como `15.0`.

Uma armadilha: escrever só `if preco:` em vez de `if preco is None:`. Parece funcionar, mas o Python trata o número zero como falso. Se um dia a tabela tiver um brinde com preço 0, o programa diria que o produto não existe. Comparar com `None` deixa clara a pergunta que está sendo feita: "a chave existe?".

O `get()` também aceita um segundo valor, que ele devolve no lugar do `None` quando a chave não existe:

```python
precos = {"arroz": 6.50, "leite": 4.75}

print(precos.get("arroz", 0))
print(precos.get("sabão", 0))
print(precos.get("sabão"))
```

Esse valor padrão ajuda em contas, como somar o total de uma compra em que um item sem preço deve valer zero.

Outra forma de resolver o exercício é perguntar antes de consultar, com `if nome in precos:`, e usar os colchetes dentro do `if`. As duas formas estão certas.
:::teste Produto que existe
```entrada
arroz
```
```saida
Preço: R$ 6.50
```
:::teste Nome com maiúscula e acento
```entrada
Café
```
```saida
Preço: R$ 15.00
```
:::teste Produto que não existe
```entrada
sabão
```
```saida
Produto não encontrado
```
:::teste Nome todo em maiúsculas
```entrada
FEIJÃO
```
```saida
Preço: R$ 8.90
```
