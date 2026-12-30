---
titulo: Itens em comum entre duas listas
descricao: Exercício resolvido de Python com conjuntos (set) e o operador de interseção. Descubra quais itens aparecem em duas listas e mostre em ordem alfabética.
assunto: dicionarios
nivel: medio
---

Duas pessoas que moram juntas fizeram, cada uma, a sua lista de compras. Para não comprar nada em dobro, elas querem saber quais itens estão nas **duas** listas.

Faça um programa que leia as duas listas e mostre os itens em comum.

Cada lista chega em uma linha, com os itens separados por espaço. Cada item é uma palavra só, em minúsculas e sem acento. Uma mesma lista pode ter itens repetidos. O código inicial já faz a leitura: o `split()` corta cada linha nos espaços e devolve uma lista de textos.

Mostre os itens em comum em uma lista em **ordem alfabética**, sem repetição, depois do texto `Em comum:`. Se não houver nenhum, mostre `Nenhum item em comum`.

Exemplo: para as entradas `leite arroz ovo banana` e `tomate ovo leite queijo`, a saída é:

```saida
Em comum: ['leite', 'ovo']
```

:::inicial
```python
lista_1 = input("Primeira lista: ").split()
lista_2 = input("Segunda lista: ").split()

```
:::dica
Um conjunto (`set`) é uma coleção sem itens repetidos, e ele sabe fazer operações entre grupos. `set(lista_1)` transforma a lista em conjunto.
:::dica
O operador `&` entre dois conjuntos devolve a interseção: só o que está nos dois. `em_comum = set(lista_1) & set(lista_2)`.
:::dica
Um conjunto não tem ordem. Para mostrar em ordem alfabética, use `sorted(em_comum)`, que devolve uma lista ordenada. Antes, confira com `len(em_comum)` se sobrou algum item, para decidir qual mensagem mostrar.
:::solucao
```python
lista_1 = input("Primeira lista: ").split()
lista_2 = input("Segunda lista: ").split()

# & é a interseção: fica só o que está nos dois conjuntos
em_comum = set(lista_1) & set(lista_2)

if len(em_comum) == 0:
    print("Nenhum item em comum")
else:
    print(f"Em comum: {sorted(em_comum)}")
```
Achar o que duas coleções têm em comum é uma operação pronta dos conjuntos, a **interseção**. Por isso a solução é curta: o trabalho é transformar as listas em conjuntos e usar o operador certo.

O `set(lista_1)` cria um conjunto com os itens da lista. Nessa transformação, os repetidos somem: se alguém escreveu `ovo` duas vezes, o conjunto guarda um só. Isso já garante que a resposta não terá repetição.

O `&` compara os dois conjuntos e devolve um terceiro, só com os itens que estão em ambos. No exemplo, `leite` e `ovo` estão nas duas listas. `arroz` e `banana` estão só na primeira. `tomate` e `queijo`, só na segunda.

Um conjunto **não tem ordem**: os itens podem sair em qualquer sequência, e ela pode mudar de uma execução para outra. Se você mostrasse o conjunto direto, o teste poderia passar em uma tentativa e falhar na seguinte. O `sorted()` resolve: ele recebe o conjunto e devolve uma **lista** em ordem alfabética, sempre igual.

Quando não há nada em comum, a interseção é um conjunto vazio, e o `len()` dele é zero. O `if` trata esse caso antes, com a mensagem própria.

Um cuidado: o conjunto vazio aparece na tela como `set()`, e não como `{}`. As chaves vazias criam um dicionário vazio.

Sem conjuntos, a mesma tarefa pede um laço e duas perguntas com `in`: uma para saber se o item está na outra lista e outra para não guardar item repetido.

```python
lista_1 = ["leite", "arroz", "ovo", "ovo", "banana"]
lista_2 = ["tomate", "ovo", "leite", "queijo"]

em_comum = []

for item in lista_1:
    if item in lista_2 and item not in em_comum:
        em_comum.append(item)

em_comum.sort()
print(em_comum)
```

As duas versões chegam à mesma resposta. A do conjunto é mais curta e, em listas grandes, bem mais rápida, porque um conjunto encontra um item sem precisar olhar um por um.

Os conjuntos têm outros operadores parecidos: `|` junta tudo o que está em qualquer um dos dois, e `-` devolve o que está no primeiro e não está no segundo.
:::teste Dois itens em comum
```entrada
leite arroz ovo banana
tomate ovo leite queijo
```
```saida
Em comum: ['leite', 'ovo']
```
:::teste Nenhum item em comum
```entrada
arroz banana
tomate queijo alface
```
```saida
Nenhum item em comum
```
:::teste Itens repetidos dentro das listas
```entrada
ovo ovo cebola ovo
cebola ovo cebola
```
```saida
Em comum: ['cebola', 'ovo']
```
:::teste Mesmos itens em outra ordem
```entrada
uva pera kiwi
kiwi uva pera
```
```saida
Em comum: ['kiwi', 'pera', 'uva']
```
:::teste Um item só em comum
```entrada
queijo
alface queijo tomate
```
```saida
Em comum: ['queijo']
```
