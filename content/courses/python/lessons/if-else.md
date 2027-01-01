---
title: "if e else: um caminho ou outro"
description: Use if e else para o programa escolher entre dois caminhos, como aprovado ou reprovado, par ou ímpar, e aprenda a organizar os blocos com recuo.
minutes: 30
status: complete
objectives:
  - Escrever if com else
  - Entender que só um dos dois blocos roda
  - Usar o resto da divisão para saber se um número é par
  - Manter o recuo alinhado nos dois blocos
---

## Dois caminhos

Na aula passada, o `if` fazia uma coisa quando a condição era verdadeira e **nada** quando era falsa. Muitas vezes isso não basta: você quer uma resposta para cada situação. Se a idade for 18 ou mais, uma frase. Senão, outra.

Esse "senão" é o `else`.

```python inputs=20
idade = int(input("Qual é a sua idade? "))

if idade >= 18:
    print("Maior de idade")
else:
    print("Menor de idade")
```

O mesmo programa, agora com `15` no campo **Entradas**:

```python inputs=15
idade = int(input("Qual é a sua idade? "))

if idade >= 18:
    print("Maior de idade")
else:
    print("Menor de idade")
```

Leia assim: "se a idade for maior ou igual a 18, mostre a primeira frase. Senão, mostre a segunda".

## Como se escreve o else

O `else` tem três regras:

- Ele **não tem condição**. O `else` cuida de tudo o que não passou no `if`, então não há o que perguntar.
- Ele termina com **dois-pontos**, como o `if`.
- Ele fica **alinhado com o `if`**, encostado na margem. O que fica recuado é o bloco de baixo dele.

E o mais importante: dos dois blocos, **sempre roda um, e só um**. Nunca os dois, nunca nenhum.

> [!note] O `else` só existe junto de um `if`. Ele vem logo depois do bloco do `if`, sem nenhuma linha solta no meio.

## Par ou ímpar

Um uso clássico: descobrir se um número é par. Você já viu que o operador `%` calcula o resto da divisão, e que todo número par dividido por 2 deixa resto 0.

```python
print(8 % 2)
print(7 % 2)
```

Então basta comparar o resto com zero:

```python inputs=7
numero = int(input("Digite um número inteiro: "))

if numero % 2 == 0:
    print(f"{numero} é par")
else:
    print(f"{numero} é ímpar")
```

Toque em **Editar**, troque o `7` do campo **Entradas** por outros números e rode de novo. A mesma ideia serve para qualquer divisor: `numero % 5 == 0` pergunta se o número é múltiplo de 5.

## Blocos maiores e o que vem depois

Cada bloco pode ter várias linhas, todas com o mesmo recuo. E a primeira linha sem recuo depois do `else` já está fora dos dois blocos: ela roda sempre.

```python inputs=120
saldo = 100
saque = int(input("Valor do saque: "))

if saque <= saldo:
    saldo = saldo - saque
    print("Saque realizado.")
else:
    print("Saldo insuficiente.")
    print("Tente um valor menor.")

print(f"Saldo atual: R$ {saldo}")
```

Com um saque que cabe no saldo, o caminho é o outro:

```python inputs=40
saldo = 100
saque = int(input("Valor do saque: "))

if saque <= saldo:
    saldo = saldo - saque
    print("Saque realizado.")
else:
    print("Saldo insuficiente.")
    print("Tente um valor menor.")

print(f"Saldo atual: R$ {saldo}")
```

## Escolher um valor e mostrar depois

Os blocos não precisam ter `print()`. Uma forma muito usada é cada caminho **guardar um valor diferente** na mesma variável, e o programa seguir igual dali em diante.

```python inputs=10
idade = int(input("Idade: "))

if idade <= 12:
    preco = 15
else:
    preco = 30

print(f"Ingresso: R$ {preco:.2f}")
```

A frase do ingresso foi escrita uma vez só. Se um dia ela mudar, você mexe em um lugar em vez de dois.

## Erros comuns com else

Colocar uma condição no `else`. Ele não aceita:

```python error=SyntaxError
nota = 5

if nota >= 7:
    print("Aprovado")
else nota < 7:
    print("Reprovado")
```

Recuar o `else` junto com o bloco de cima. Ele precisa voltar para a margem, alinhado com o `if`:

```python error=SyntaxError
nota = 5

if nota >= 7:
    print("Aprovado")
    else:
    print("Reprovado")
```

Esquecer o recuo do bloco do `else`:

```python error=IndentationError
nota = 5

if nota >= 7:
    print("Aprovado")
else:
print("Reprovado")
```

## Resumo

- `if` com `else` escolhe entre dois caminhos: um para condição verdadeira, outro para falsa.
- Dos dois blocos, sempre roda um, e só um.
- O `else` não tem condição, termina com dois-pontos e fica alinhado com o `if`.
- `numero % 2 == 0` pergunta se o número é par.
- Os blocos podem guardar valores em variáveis em vez de mostrar texto.
- A primeira linha sem recuo depois do `else` roda sempre.

:::exercise aprovado-ou-reprovado
title: Aprovado ou reprovado

Em uma escola, a média para passar é 7. Leia a nota de um aluno (pode ter casas decimais) e mostre `Aprovado` se a nota for 7 ou mais. Senão, mostre `Reprovado`.

Para a entrada `8.5`, a saída é:

```output
Aprovado
```

Para a entrada `6.9`, a saída é:

```output
Reprovado
```

:::starter
```python
nota = float(input("Qual foi a nota? "))

```
:::hint
"7 ou mais" inclui a nota 7. Use o operador `>=`.
:::hint
A estrutura é `if nota >= 7:` com um `print()` recuado embaixo, depois `else:` encostado na margem, com o outro `print()` recuado embaixo.
:::solution
```python
nota = float(input("Qual foi a nota? "))

if nota >= 7:
    print("Aprovado")
else:
    print("Reprovado")
```
A nota pode ter casas decimais, por isso o `float()`. O `if` testa se ela é maior ou igual a 7, e o `>=` garante que a nota 7 exata também aprova. O `else` não precisa de condição: ele já cuida de tudo o que sobrou, ou seja, das notas menores que 7.
:::test Nota 8.5
```input
8.5
```
```output
Aprovado
```
:::test Exatamente 7
```input
7
```
```output
Aprovado
```
:::test Nota 6.9
```input
6.9
```
```output
Reprovado
```
:::test Nota zero
```input
0
```
```output
Reprovado
```
:::end

:::exercise casaco-ou-camiseta
title: Conserte o else

Este programa lê a temperatura e dá uma sugestão de roupa: abaixo de 20 graus, casaco. Com 20 graus ou mais, camiseta. No fim, ele sempre deseja bom passeio. A parte do `else` tem erros de escrita. Conserte.

Para a entrada `15`, a saída certa é:

```output
Leve um casaco.
Bom passeio!
```

Para a entrada `28`, a saída certa é:

```output
Pode ir de camiseta.
Bom passeio!
```

:::starter
```python
temperatura = float(input("Temperatura em graus: "))

if temperatura < 20:
    print("Leve um casaco.")
    else temperatura >= 20
    print("Pode ir de camiseta.")

print("Bom passeio!")
```
:::hint
O `else` tem três regras: fica alinhado com o `if`, não tem condição e termina com dois-pontos. Confira as três.
:::hint
A linha do `else` deve ficar assim, encostada na margem: `else:`. O `print()` de baixo dele continua recuado.
:::solution
```python
temperatura = float(input("Temperatura em graus: "))

if temperatura < 20:
    print("Leve um casaco.")
else:
    print("Pode ir de camiseta.")

print("Bom passeio!")
```
A linha do `else` tinha três problemas: estava recuada como se fizesse parte do bloco do `if`, tinha uma condição e não tinha dois-pontos. A condição `temperatura >= 20` nem é necessária, porque o `else` já pega tudo o que não é menor que 20, inclusive o 20 exato. O último `print()` está fora dos dois blocos e roda sempre.
:::test Dia frio de 15 graus
```input
15
```
```output
Leve um casaco.
Bom passeio!
```
:::test Exatamente 20 graus
```input
20
```
```output
Pode ir de camiseta.
Bom passeio!
```
:::test Quase 20 graus
```input
19.5
```
```output
Leve um casaco.
Bom passeio!
```
:::test Dia quente de 28 graus
```input
28
```
```output
Pode ir de camiseta.
Bom passeio!
```
:::end

:::exercise maior-de-dois
title: O maior de dois números

Leia dois números inteiros, um em cada linha, e mostre qual é o maior, no formato abaixo. Se os dois forem iguais, mostre esse valor.

Para as entradas `3` e `8`, a saída é:

```output
Maior: 8
```

:::starter
```python
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))

```
:::hint
Compare os dois: se `a` for maior que `b`, o maior é `a`. Senão, é `b`.
:::hint
Em vez de escrever dois `print()`, crie uma variável `maior`. Dentro do `if`, guarde `a` nela. Dentro do `else`, guarde `b`. No fim, um único `print(f"Maior: {maior}")`.
:::hint
E quando os dois são iguais? A condição `a > b` dá `False`, o programa vai para o `else` e guarda `b`, que tem o mesmo valor. Não precisa de um caso especial.
:::solution
```python
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))

if a > b:
    maior = a
else:
    maior = b

print(f"Maior: {maior}")
```
Cada caminho guarda um dos números na variável `maior`, e o `print()` do fim, fora dos blocos, mostra o que foi guardado. Quando os números são iguais, `a > b` é falso e o `else` guarda `b`, que vale o mesmo que `a`: a resposta sai certa sem tratamento especial. Também funciona com números negativos, porque `-2` é maior que `-7`.
:::test O segundo é maior
```input
3
8
```
```output
Maior: 8
```
:::test O primeiro é maior
```input
10
4
```
```output
Maior: 10
```
:::test Dois números iguais
```input
5
5
```
```output
Maior: 5
```
:::test Números negativos
```input
-7
-2
```
```output
Maior: -2
```
:::end

:::exercise troco-ou-falta
title: Troco ou falta dinheiro?

Leia o preço de um produto e, na linha seguinte, o valor que o cliente entregou (os dois podem ter centavos). Se o dinheiro for suficiente, mostre o troco. Senão, mostre quanto falta. Sempre com duas casas decimais.

Para as entradas `37.5` e `50`, a saída é:

```output
Troco: R$ 12.50
```

Para as entradas `15.9` e `10`, a saída é:

```output
Faltam R$ 5.90
```

Quando o cliente entrega o valor exato, o dinheiro é suficiente e o troco é `R$ 0.00`.

:::starter
```python
preco = float(input("Preço do produto: "))
pago = float(input("Valor entregue: "))

```
:::hint
O dinheiro é suficiente quando o valor pago é maior **ou igual** ao preço.
:::hint
No bloco do `if`, o troco é `pago - preco`. No bloco do `else`, o que falta é a conta ao contrário: `preco - pago`.
:::hint
Para as duas casas decimais, use f-string com `:.2f`, por exemplo `print(f"Troco: R$ {troco:.2f}")`. Repare que a outra frase não tem dois-pontos: `Faltam R$ 5.90`.
:::solution
```python
preco = float(input("Preço do produto: "))
pago = float(input("Valor entregue: "))

if pago >= preco:
    troco = pago - preco
    print(f"Troco: R$ {troco:.2f}")
else:
    falta = preco - pago
    print(f"Faltam R$ {falta:.2f}")
```
A condição `pago >= preco` separa os dois casos, e o `>=` coloca o valor exato do lado do troco (que dá zero). Cada bloco tem duas linhas: uma faz a conta e a outra mostra. A subtração muda de ordem no `else` para o resultado sair positivo. O `:.2f` mostra sempre duas casas, como se escreve dinheiro.
:::test Sobra troco
```input
37.5
50
```
```output
Troco: R$ 12.50
```
:::test Valor exato
```input
20
20
```
```output
Troco: R$ 0.00
```
:::test Falta dinheiro
```input
15.9
10
```
```output
Faltam R$ 5.90
```
:::test Falta um centavo
```input
10
9.99
```
```output
Faltam R$ 0.01
```
:::end

:::quiz
? Em um if com else, quantos dos dois blocos rodam?
- Os dois, um depois do outro
+ Sempre um, e só um
- Às vezes nenhum
= Se a condição é verdadeira, roda o bloco do if. Se é falsa, roda o bloco do else. Não existe terceira possibilidade.

? Qual é a forma certa de escrever a linha do else?
- `else nota < 7:`
- `else`
+ `else:`
- `Else:`
= O else não tem condição, termina com dois-pontos e é escrito em minúsculas.

? O que a condição `numero % 2 == 0` pergunta?
- Se o número é igual a zero
- Se o número dividido por 2 dá zero
+ Se o número é par
= O operador `%` calcula o resto da divisão. Resto zero na divisão por 2 quer dizer que o número é par.

? Depois de um if com else existe um print sem recuo. Quando ele roda?
- Só quando a condição é verdadeira
- Só quando a condição é falsa
+ Sempre
= Sem recuo, a linha está fora dos dois blocos. O programa passa por ela qualquer que tenha sido o caminho.
:::end
