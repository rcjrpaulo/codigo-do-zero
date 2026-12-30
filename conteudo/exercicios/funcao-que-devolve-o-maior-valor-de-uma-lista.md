---
titulo: Função que devolve o maior valor de uma lista
descricao: Exercício resolvido de Python com def, for e return. Crie a função maior_valor, que recebe uma lista de números e devolve o maior, ou None se ela estiver vazia.
assunto: funcoes
nivel: medio
---

Crie uma função chamada `maior_valor`, que recebe uma lista de números e **devolve** (com `return`) o maior número dela. Para treinar, resolva sem usar a função `max()`.

Se a lista estiver vazia, não existe maior valor, e a função devolve `None`.

- `maior_valor([3, 9, 2])` devolve `9`.
- `maior_valor([-5, -2, -8])` devolve `-2`.
- `maior_valor([])` devolve `None`.

Escreva só a função. Ela não deve usar `input()`, e a resposta precisa sair pelo `return`: o que a função mostrar com `print()` não é conferido. A correção chama a sua função com várias listas e confere o valor devolvido.

:::inicial
```python
def maior_valor(numeros):
    pass
```
:::dica
Resolva primeiro o caso da lista vazia. `len(numeros) == 0` diz se ela não tem itens. Nesse caso, a função já pode responder com `return None`.
:::dica
Para as outras listas, guarde o primeiro item em uma variável: `maior = numeros[0]`. Não comece com zero, porque a lista pode ter só números negativos.
:::dica
Percorra a lista com `for numero in numeros:`. Se `numero > maior`, atualize `maior`. Depois do laço, fora dele, `return maior`.
:::solucao
```python
def maior_valor(numeros):
    if len(numeros) == 0:
        return None  # lista vazia: não existe maior valor

    maior = numeros[0]  # o primeiro item é o campeão provisório

    for numero in numeros:
        if numero > maior:
            maior = numero

    return maior
```
A função resolve o problema em duas etapas: primeiro trata o caso que não tem resposta, depois procura o maior.

**A lista vazia.** O `if` do começo funciona como um porteiro. Se a lista não tem itens, a função devolve `None` e termina ali. O `return` encerra a função na hora, e as linhas de baixo nem são lidas. Sem essa proteção, a linha `numeros[0]` tentaria pegar um item que não existe, e o Python pararia com `IndexError`.

**A busca.** A variável `maior` começa com o primeiro item da lista, o campeão provisório. O `for` apresenta cada número ao campeão. Quando aparece um número maior, ele assume o posto. No fim do laço, quem ficou em `maior` venceu todos os outros.

Acompanhe com `[3, 9, 2]`. O campeão começa em 3. O 9 é maior e assume. O 2 não é maior que 9. A função devolve 9.

O erro clássico é começar com `maior = 0`. Para `[-5, -2, -8]`, nenhum número é maior que zero, e a função devolveria 0, um valor que nem está na lista. Começar com `numeros[0]` funciona para qualquer lista, porque o ponto de partida é sempre um valor real dela.

Outro erro é colocar o `return maior` dentro do laço, com recuo a mais. A função sairia na primeira volta e devolveria sempre o primeiro item.

O `None` é o valor que o Python usa para dizer "sem resposta". Quem chama a função pode conferir com `if resultado is None:` antes de usar o valor. Devolver 0 para a lista vazia seria pior: não daria para diferenciar de uma lista em que o maior número é mesmo o zero.

A função também não altera a lista recebida. Ela só lê os itens, e a lista de quem chamou continua igual.

Fora do treino, a função `max()` faz a busca. Ela dá erro com lista vazia, a não ser que você diga o que devolver nesse caso, com `default`:

```python
def maior_valor(numeros):
    return max(numeros, default=None)

print(maior_valor([3, 9, 2]))
print(maior_valor([-5, -2, -8]))
print(maior_valor([]))
```
:::teste Lista com três números
```chamada
maior_valor([3, 9, 2])
```
```esperado
9
```
:::teste Só números negativos
```chamada
maior_valor([-5, -2, -8])
```
```esperado
-2
```
:::teste Lista com um número só
```chamada
maior_valor([7])
```
```esperado
7
```
:::teste Lista vazia devolve None
```chamada
maior_valor([])
```
```esperado
None
```
:::teste Números com casas decimais e o maior no fim
```chamada
maior_valor([2.5, 1, 2.75])
```
```esperado
2.75
```
