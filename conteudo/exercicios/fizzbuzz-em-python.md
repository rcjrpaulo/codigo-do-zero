---
titulo: FizzBuzz em Python
descricao: Exercício resolvido de Python com for, if, elif e resto da divisão. Conte de 1 até N trocando os múltiplos de 3 por Fizz e os de 5 por Buzz.
assunto: repeticoes
nivel: medio
---

O FizzBuzz é um desafio clássico de programação, muito usado em entrevistas de emprego para iniciantes. Ele nasceu de uma brincadeira de contar em voz alta trocando alguns números por palavras.

Faça um programa que leia um número inteiro N (1 ou maior) e conte de 1 até N, mostrando uma linha para cada número, com estas regras:

- se o número for múltiplo de 3 e de 5 ao mesmo tempo, mostre `FizzBuzz`;
- se for múltiplo só de 3, mostre `Fizz`;
- se for múltiplo só de 5, mostre `Buzz`;
- nos outros casos, mostre o próprio número.

Exemplo: para a entrada `15`, a saída é:

```saida
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```

:::inicial
```python
n = int(input("Contar até quanto? "))

```
:::dica
Um número é múltiplo de 3 quando o resto da divisão por 3 é zero: `numero % 3 == 0`. Para o 5 é a mesma ideia.
:::dica
Dentro de um `for numero in range(1, n + 1):`, use `if`, `elif`, `elif` e `else`, um para cada regra. Só um desses blocos roda em cada volta.
:::dica
A ordem dos testes decide tudo. Comece pelo caso mais exigente: `if numero % 3 == 0 and numero % 5 == 0:`. Se você testar o 3 primeiro, o 15 cai em `Fizz` e o programa nunca chega ao `FizzBuzz`.
:::solucao
```python
n = int(input("Contar até quanto? "))

for numero in range(1, n + 1):
    if numero % 3 == 0 and numero % 5 == 0:
        print("FizzBuzz")
    elif numero % 3 == 0:
        print("Fizz")
    elif numero % 5 == 0:
        print("Buzz")
    else:
        print(numero)
```
O `for` passa por todos os números de 1 até N. Para cada um, a escada de `if`, `elif` e `else` escolhe o que mostrar.

O Python testa as condições de cima para baixo e para na primeira que for verdadeira. As outras nem são olhadas. Por isso o caso "múltiplo de 3 e de 5" precisa vir primeiro: o 15 também é múltiplo de 3, e seria capturado pela regra do `Fizz` se ela estivesse no topo. Esse é o erro que derruba a maioria das pessoas neste desafio.

Acompanhe alguns números. O 4 falha nos três testes e cai no `else`, que mostra o próprio 4. O 9 falha no primeiro teste (não é múltiplo de 5) e passa no segundo: `Fizz`. O 10 só passa no terceiro: `Buzz`. O 15 passa logo no primeiro: `FizzBuzz`.

O primeiro teste também pode ser escrito como `numero % 15 == 0`, porque todo número que é múltiplo de 3 e de 5 é múltiplo de 15. A versão com `and` é mais comprida, mas repete as palavras do enunciado, e isso ajuda quem lê.

Existe outra forma de resolver, sem depender da ordem dos testes. Ela monta a resposta em pedaços: começa com um texto vazio e junta `Fizz` e `Buzz` quando for o caso.

```python
for numero in range(1, 16):
    texto = ""
    if numero % 3 == 0:
        texto = texto + "Fizz"
    if numero % 5 == 0:
        texto = texto + "Buzz"
    if texto == "":
        texto = str(numero)
    print(texto)
```

Repare que ali são dois `if` separados, e não `if` com `elif`. Assim o 15 passa pelos dois e ganha as duas palavras. Se nenhuma regra valer, o texto continua vazio e recebe o número.
:::teste Conta até 15
```entrada
15
```
```saida
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```
:::teste Conta até 5
```entrada
5
```
```saida
1
2
Fizz
4
Buzz
```
:::teste Conta até 1
```entrada
1
```
```saida
1
```
:::teste Conta até 30
```entrada
30
```
```saida
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
16
17
Fizz
19
Buzz
Fizz
22
23
Fizz
Buzz
26
Fizz
28
29
FizzBuzz
```
