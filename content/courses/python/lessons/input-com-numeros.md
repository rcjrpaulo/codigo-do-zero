---
title: Lendo números com input()
description: Leia números digitados pelo usuário convertendo o input() com int() e float(), faça contas com eles e evite o erro mais comum de quem começa.
minutes: 25
status: complete
objectives:
  - Converter a entrada com int() e float()
  - Fazer contas com valores digitados
  - Reconhecer o erro de somar textos sem querer
  - Escolher entre int() e float()
---

## O problema: tudo chega como texto

Na aula passada você viu que o `input()` sempre devolve um `str`. Veja o que isso causa em um programa que deveria somar dois números:

```python inputs=2|3
a = input("Primeiro número: ")
b = input("Segundo número: ")
print("Soma:", a + b)
```

Saiu 23, e não 5. O programa leu os textos `"2"` e `"3"`, e o `+` entre textos junta um no outro. Não aparece mensagem de erro nenhuma: é um erro de lógica, do tipo que só se descobre conferindo o resultado.

Este é, de longe, o tropeço mais comum de quem começa a usar `input()`. A boa notícia é que você já conhece a solução: converter.

## Convertendo com int()

O caminho mais fácil de entender tem dois passos: ler o texto e, depois, converter.

```python inputs=2|3
texto_a = input("Primeiro número: ")
texto_b = input("Segundo número: ")
a = int(texto_a)
b = int(texto_b)
print("Soma:", a + b)
```

Agora `a` e `b` são números inteiros, e a soma dá 5.

### Tudo em uma linha

Na prática, quase todo mundo faz os dois passos de uma vez, colocando o `input()` **dentro** do `int()`:

```python inputs=2|3
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))
print("Soma:", a + b)
```

Leia de dentro para fora: o `input()` lê o texto, o `int()` transforma o texto em número e o `=` guarda o número na variável.

Repare que a linha termina com **dois** parênteses: um fecha o `input(` e o outro fecha o `int(`. Esquecer um deles é um erro clássico:

```python error=SyntaxError inputs=5
numero = int(input("Número: ")
print(numero + 1)
```

## float() para valores com casa decimal

Para ler preço, altura, peso ou nota, que podem ter casa decimal, use `float()` do mesmo jeito:

```python inputs=1.75
altura = float(input("Sua altura em metros: "))
print("O dobro da sua altura:", altura * 2)
```

Lembre que o separador é o **ponto**. Se a pessoa digitar `1,75`, com vírgula, a conversão falha:

```python error=ValueError inputs=1,75
altura = float(input("Sua altura em metros: "))
print(altura)
```

### int() ou float()?

- Use `int()` para o que se conta inteiro: idade, quantidade de itens, número de pessoas.
- Use `float()` para o que se mede ou para dinheiro: preço, peso, altura, nota.

Na dúvida, pense no que a pessoa pode digitar. `float()` aceita `7` e aceita `7.5`. Já o `int()` não aceita `7.5`:

```python error=ValueError inputs=7.5
nota = int(input("Nota: "))
print(nota)
```

## Quando a pessoa digita outra coisa

A conversão só funciona se o texto digitado parecer um número. Se a pessoa escrever a idade por extenso, o programa para com `ValueError`:

```python error=ValueError inputs=dez
idade = int(input("Idade: "))
print(idade + 1)
```

Por enquanto, seus programas vão confiar que a pessoa digita certo. Mais adiante no curso, no módulo sobre erros e exceções, você aprende a proteger o programa desse tipo de situação.

## Nem toda entrada precisa de conversão

Converta só o que vai entrar em conta. Nome, cidade e também telefone ou CEP continuam como texto: ninguém soma dois telefones.

Um mesmo programa costuma misturar os dois casos:

```python inputs=Lucas|4|50
nome = input("Nome de quem vai pagar: ")
pessoas = int(input("Quantas pessoas na mesa? "))
conta = float(input("Valor da conta: "))
print("Responsável:", nome)
print("Cada um paga:", conta / pessoas)
```

No campo Entradas há três linhas, uma para cada `input()`, na mesma ordem do código.

## Resumo

- `input()` devolve texto. `"2" + "3"` dá `23`.
- Para ler um número inteiro: `int(input("..."))`.
- Para ler um número com casa decimal: `float(input("..."))`.
- A linha termina com dois parênteses, um de cada comando.
- Se o texto digitado não parece um número (ou usa vírgula), a conversão dá `ValueError`.
- Converta só o que vai entrar em conta.

:::exercise soma-de-dois
title: Soma de dois números

Leia dois números inteiros e mostre a soma. Para as entradas 3 e 4, a saída é:

```output
Soma: 7
```

:::hint
São dois `input()`, um para cada número. Cada um precisa ser convertido com `int()` antes da conta.
:::hint
Leia assim: `a = int(input("Primeiro número: "))`. Faça o mesmo para `b` e termine com `print("Soma:", a + b)`.
:::solution
```python
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))
print("Soma:", a + b)
```
Cada `int(input(...))` lê um texto e já devolve o número inteiro. Sem o `int()`, o programa não daria erro, mas mostraria `Soma: 34`: os textos `"3"` e `"4"` grudados. Sempre que uma soma com valores digitados parecer "colada", desconfie de conversão faltando.
:::test Soma 3 e 4
```input
3
4
```
```output
Soma: 7
```
:::test Soma 10 e 25
```input
10
25
```
```output
Soma: 35
```
:::test Soma com número negativo
```input
-5
5
```
```output
Soma: 0
```
:::end

:::exercise daqui-a-dez-anos
title: Daqui a dez anos

O programa deveria ler a idade da pessoa e mostrar quantos anos ela terá daqui a 10 anos, mas dá erro. Conserte.

Para a entrada 15, a saída certa é:

```output
Daqui a 10 anos você terá 25 anos.
```

:::starter
```python
idade = input("Qual é a sua idade? ")
print("Daqui a 10 anos você terá", idade + 10, "anos.")
```
:::hint
Leia a mensagem: é um `TypeError` na conta `idade + 10`. Qual é o tipo do valor que o `input()` devolve?
:::hint
Converta na hora de ler: `idade = int(input("Qual é a sua idade? "))`. Confira se a linha termina com dois parênteses.
:::solution
```python
idade = int(input("Qual é a sua idade? "))
print("Daqui a 10 anos você terá", idade + 10, "anos.")
```
O `input()` devolvia o texto `"15"`, e somar texto com o número 10 dá `TypeError`. Com o `int()` em volta, `idade` já nasce como número e a conta funciona. Idade é uma quantidade inteira, por isso `int()` e não `float()`: com `float()`, a saída seria `25.0 anos`.
:::test Quem tem 15 terá 25
```input
15
```
```output
Daqui a 10 anos você terá 25 anos.
```
:::test Quem tem 30 terá 40
```input
30
```
```output
Daqui a 10 anos você terá 40 anos.
```
:::test Quem tem 7 terá 17
```input
7
```
```output
Daqui a 10 anos você terá 17 anos.
```
:::end

:::exercise total-da-compra
title: Total da compra

Leia o preço de um produto (pode ter casa decimal) e, depois, a quantidade comprada (um número inteiro). Mostre o total a pagar.

Para as entradas 2.5 e 4, a saída é:

```output
Total: 10.0
```

:::starter
```python
preco = input("Preço do produto: ")
quantidade = input("Quantidade: ")

# Calcule e mostre o total
```
:::hint
O código inicial lê os dois valores como texto. Preço pode ter casa decimal: qual conversão aceita `2.5`? E a quantidade, que é sempre inteira?
:::hint
Use `float(input(...))` para o preço e `int(input(...))` para a quantidade. O total é `preco * quantidade`.
:::solution
```python
preco = float(input("Preço do produto: "))
quantidade = int(input("Quantidade: "))

total = preco * quantidade
print("Total:", total)
```
Cada entrada foi convertida para o tipo que combina com ela: `float()` para o preço, porque dinheiro tem centavos, e `int()` para a quantidade. Como há um `float` na conta, o total é sempre `float`, e por isso aparece `36.0` mesmo quando o preço digitado é 12. Usar `int()` no preço funcionaria para 12, mas daria `ValueError` para 2.5.
:::test Preço 2.5, quantidade 4
```input
2.5
4
```
```output
Total: 10.0
```
:::test Preço inteiro também vira float
```input
12
3
```
```output
Total: 36.0
```
:::test Preço 0.5, quantidade 7
```input
0.5
7
```
```output
Total: 3.5
```
:::end

:::exercise celsius-para-fahrenheit
title: De Celsius para Fahrenheit

Alguns países medem a temperatura em graus Fahrenheit. Para converter, multiplique a temperatura em Celsius por 9, divida por 5 e some 32.

Leia uma temperatura em graus Celsius (pode ter casa decimal) e mostre o valor em Fahrenheit. Para a entrada 25, a saída é:

```output
Fahrenheit: 77.0
```

:::hint
Temperatura pode ter casa decimal, então leia com `float(input(...))`.
:::hint
A conta é `celsius * 9 / 5 + 32`. A multiplicação e a divisão são feitas antes da soma, então não precisa de parênteses.
:::solution
```python
celsius = float(input("Temperatura em Celsius: "))
fahrenheit = celsius * 9 / 5 + 32
print("Fahrenheit:", fahrenheit)
```
O programa segue três etapas que você vai repetir em quase tudo daqui para a frente: ler e converter a entrada, fazer a conta e mostrar o resultado. A fórmula foi escrita na ordem do enunciado, e a precedência cuida do resto: `celsius * 9 / 5` é calculado primeiro e só depois entra o `+ 32`. Guardar o resultado em `fahrenheit` antes do `print()` deixa cada linha com uma tarefa só.
:::test 25 graus Celsius
```input
25
```
```output
Fahrenheit: 77.0
```
:::test Zero grau Celsius
```input
0
```
```output
Fahrenheit: 32.0
```
:::test Temperatura com casa decimal
```input
37.5
```
```output
Fahrenheit: 99.5
```
:::test Temperatura negativa
```input
-10
```
```output
Fahrenheit: 14.0
```
:::end

:::quiz
? A pessoa digita 2 e depois 3. O que o programa mostra com `a = input()`, `b = input()` e `print(a + b)`?
- 5
+ 23
- Um erro
= Sem conversão, a e b são textos, e o sinal de mais junta um no outro.

? Qual linha lê um número inteiro corretamente?
- `idade = input(int("Idade: "))`
+ `idade = int(input("Idade: "))`
- `idade = int("Idade: ")`
= O input() fica dentro do int(): primeiro lê o texto, depois converte.

? Para ler o preço de um produto, que pode ter centavos, qual conversão usar?
- `int()`
+ `float()`
- `str()`
= float() aceita números com casa decimal. int() daria ValueError para 4.5.

? A pessoa digita 3,5 (com vírgula) em resposta a `float(input("Nota: "))`. O que acontece?
- A nota vira 3.5
- A nota vira 35
+ O programa para com ValueError
= O Python só entende o ponto como separador decimal. Com vírgula, o texto não parece um número.
:::end
