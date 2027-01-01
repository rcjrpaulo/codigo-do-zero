---
title: Função fatorial em Python
description: Exercício resolvido de Python com def, for e return. Crie a função fatorial, que recebe um número inteiro e devolve o fatorial dele, com o zero incluído.
topic: funcoes
level: medium
---

O fatorial de um número é o resultado de multiplicar todos os inteiros de 1 até ele. O fatorial de 5 é 1 × 2 × 3 × 4 × 5, que dá 120. Por definição, o fatorial de 0 é 1.

Crie uma função chamada `fatorial`, que recebe um número inteiro (zero ou maior) e **devolve** (com `return`) o fatorial dele.

- `fatorial(5)` devolve `120`.
- `fatorial(0)` devolve `1`.

Escreva só a função. Ela não deve usar `input()`, e a resposta precisa sair pelo `return`: o que a função mostrar com `print()` não é conferido. A correção chama a sua função com vários números e confere o valor devolvido.

:::starter
```python
def fatorial(numero):
    pass
```
:::hint
Dentro da função, o cálculo é um acumulador de multiplicação: uma variável que começa em 1 e é multiplicada por cada inteiro de 1 até `numero`.
:::hint
Use `for fator in range(1, numero + 1):` e, dentro do laço, `resultado = resultado * fator`.
:::hint
Depois do laço, com o recuo da função e não o do `for`, escreva `return resultado`. Não use `print()` no lugar do `return`: a função precisa entregar o valor para quem chamou.
:::solution
```python
def fatorial(numero):
    resultado = 1  # multiplicar por 1 não muda nada

    for fator in range(1, numero + 1):
        resultado = resultado * fator

    return resultado
```
A função recebe um número pelo parâmetro `numero`, faz a conta com um laço e entrega a resposta com `return`.

A variável `resultado` começa em 1 porque esse é o ponto de partida neutro de uma multiplicação. Se começasse em 0, tudo daria zero. O `for` passa pelos inteiros de 1 até `numero`, e cada um entra na multiplicação. Para `fatorial(5)`, o resultado passa por 1, 2, 6, 24 e 120.

Para `fatorial(0)`, o `range(1, 1)` não entrega nenhum número, e o laço não roda. A função devolve o valor inicial, 1, que é o fatorial de zero. O caso especial se resolve sem nenhum `if`.

Dois erros são muito comuns em funções como esta:

- **Usar `print(resultado)` no lugar do `return`.** O número aparece na tela, e parece que funcionou. Mas uma função sem `return` devolve `None`, e uma conta como `fatorial(5) + 1` dá erro. O `print()` mostra para a pessoa. O `return` entrega para o programa.
- **Colocar o `return` dentro do laço**, com recuo a mais. O `return` encerra a função na hora, e ela sairia já na primeira volta, sempre com o valor 1.

A variável `resultado` é criada dentro da função e só existe ali. Cada chamada cria um `resultado` novo, valendo 1, e por isso uma chamada não atrapalha a outra.

O fatorial também pode ser escrito de um jeito que lembra a definição da matemática: o fatorial de 5 é 5 vezes o fatorial de 4. Uma função que chama ela mesma é uma função **recursiva**:

```python
def fatorial(numero):
    if numero <= 1:
        return 1
    return numero * fatorial(numero - 1)

print(fatorial(5))
print(fatorial(0))
```

O `if` do começo é o que faz as chamadas pararem: sem ele, a função chamaria a si mesma sem fim, até o Python interromper com erro. A versão com laço é mais simples de acompanhar e funciona para números bem maiores.

Em programas de verdade, use a função pronta `math.factorial()`, do módulo `math`.
:::test Fatorial de 5
```call
fatorial(5)
```
```expected
120
```
:::test Fatorial de 0 é 1
```call
fatorial(0)
```
```expected
1
```
:::test Fatorial de 1
```call
fatorial(1)
```
```expected
1
```
:::test Fatorial de 10
```call
fatorial(10)
```
```expected
3628800
```
:::test A função pode ser usada em uma conta
```call
fatorial(4) + fatorial(3)
```
```expected
30
```
