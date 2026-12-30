---
titulo: Função que verifica se um número é primo
descricao: Exercício resolvido de Python com def, return e while. Crie a função eh_primo, que recebe um número inteiro e devolve True ou False.
assunto: funcoes
nivel: dificil
---

Um número primo é um inteiro maior que 1 que só pode ser dividido, sem sobrar resto, por 1 e por ele mesmo: 2, 3, 5, 7, 11...

Crie uma função chamada `eh_primo`, que recebe um número inteiro e **devolve** (com `return`) o valor `True` se ele for primo ou `False` se não for.

- `eh_primo(7)` devolve `True`.
- `eh_primo(9)` devolve `False`, porque 9 pode ser dividido por 3.
- `eh_primo(1)` e `eh_primo(0)` devolvem `False`. Números negativos também.

Escreva só a função. Ela não deve usar `input()`, e a resposta precisa sair pelo `return`: o que a função mostrar com `print()` não é conferido. A correção chama a sua função com vários números e confere o valor devolvido.

:::inicial
```python
def eh_primo(numero):
    pass
```
:::dica
Comece pelos casos fáceis: se o número for menor que 2, a função já pode responder `return False` logo na primeira linha.
:::dica
Para os outros números, procure um divisor a partir do 2. O teste é `numero % divisor == 0`. No momento em que achar um divisor, devolva `False`: o `return` encerra a função na hora, não precisa de `break`.
:::dica
O `return True` fica **depois** do laço, fora dele. A função só pode dizer que o número é primo quando todos os candidatos já foram testados e nenhum dividiu.
:::solucao
```python
def eh_primo(numero):
    if numero < 2:
        return False  # 0, 1 e negativos não são primos

    divisor = 2
    while divisor * divisor <= numero:
        if numero % divisor == 0:
            return False  # achou um divisor: não é primo
        divisor = divisor + 1

    return True  # nenhum divisor encontrado
```
A função tem três saídas possíveis, e cada `return` cuida de uma situação.

**Primeiro `return`.** Os números menores que 2 não são primos por definição. Resolver esse caso logo no começo deixa o resto da função mais simples.

**Segundo `return`.** O laço testa os candidatos a divisor, começando no 2. O operador `%` calcula o resto da divisão: resto zero quer dizer divisão exata. Quando isso acontece, a função devolve `False` e termina ali mesmo. O `return` encerra a função inteira, mesmo estando dentro de um laço.

**Terceiro `return`.** Se o laço chegou ao fim sem encontrar divisor, o número é primo.

O erro mais comum é colocar o `return True` dentro do laço, em um `else` do `if`. Assim a função responde logo no primeiro teste: para 9, ela veria que o 2 não divide e devolveria `True`, sem nunca chegar ao 3. Um único divisor basta para dizer "não é primo", mas só o fim do laço permite dizer "é primo".

A condição do laço, `divisor * divisor <= numero`, é um atalho. Os divisores andam em pares: 36 é 2 × 18, 3 × 12, 4 × 9 e 6 × 6. Em cada par, um dos números é menor ou igual à raiz quadrada. Então, se nenhum divisor apareceu até ali, não vai aparecer depois. Para 97, a função testa só de 2 a 9.

Acompanhe com 25. O 2 não divide, o 3 não divide, o 4 não divide. Com divisor 5, a condição `5 * 5 <= 25` ainda vale, e o resto de 25 por 5 é 0: devolve `False`. Repare no `<=`: com `<`, o laço pararia antes de testar o 5, e a função diria que 25 é primo.

Com o 2 e o 3, a condição do laço já começa falsa (`2 * 2` é maior que os dois). O laço não roda, e a função devolve `True`.

Devolver o valor, em vez de mostrar com `print()`, é o que permite usar a função dentro de outras contas. Aqui ela serve de filtro em um laço:

```python
def eh_primo(numero):
    if numero < 2:
        return False
    divisor = 2
    while divisor * divisor <= numero:
        if numero % divisor == 0:
            return False
        divisor = divisor + 1
    return True

for numero in range(1, 30):
    if eh_primo(numero):
        print(numero, end=" ")
```
:::teste 7 é primo
```chamada
eh_primo(7)
```
```esperado
True
```
:::teste 2 é o menor primo
```chamada
eh_primo(2)
```
```esperado
True
```
:::teste 1 não é primo
```chamada
eh_primo(1)
```
```esperado
False
```
:::teste 25 só divide por 5
```chamada
eh_primo(25)
```
```esperado
False
```
:::teste 97 é primo e -7 não é
```chamada
[eh_primo(97), eh_primo(-7), eh_primo(0), eh_primo(91)]
```
```esperado
[True, False, False, False]
```
