---
titulo: "for e range: repetindo um número certo de vezes"
descricao: Use for com range() para repetir um bloco um número certo de vezes e para gerar sequências de números com início, fim e passo.
minutos: 30
status: completo
objetivos:
  - Repetir com for e range()
  - Usar range com início, fim e passo
  - Entender por que o fim do range não entra
  - Escolher entre for e while
---

## Um laço que conta sozinho

Na aula passada, para repetir algo três vezes com `while`, você cuidou de três coisas: criar a variável de controle, testar a condição e atualizar a variável. Se esquecesse a última, o laço não parava mais.

Quando você **já sabe quantas voltas quer**, existe um laço que cuida disso tudo sozinho: o `for`.

```python
for i in range(3):
    print("Gol!")
```

Leia assim: "para cada número do `range(3)`, rode o bloco". O `range(3)` entrega três números, então o bloco roda três vezes. Não existe linha de atualização para esquecer, e o laço sempre termina.

A escrita tem quatro partes:

- A palavra `for`.
- Uma **variável** (aqui, `i`), que você escolhe o nome.
- A palavra `in` e a sequência de números: `range(3)`.
- Os **dois-pontos** e, embaixo, o bloco com recuo.

## O que o range() entrega

A variável do `for` não é enfeite. A cada volta, ela recebe o **próximo número** do `range()`:

```python
for i in range(5):
    print(i)
```

Duas surpresas para quem está começando:

- A contagem começa no **0**, e não no 1.
- O 5 **não aparece**. O `range(5)` entrega 0, 1, 2, 3 e 4.

São cinco números, e por isso cinco voltas. Guarde assim: `range(n)` dá `n` voltas, contando de 0 até `n - 1`.

> [!nota] O nome `i` é só um costume para variável de laço. Pode ser qualquer nome válido: `numero`, `volta`, `dia`. Quando o valor tiver um significado, use um nome que diga qual é.

## range() com início e fim

Para começar em outro número, passe dois valores: o **início** e o **fim**.

```python
for numero in range(1, 6):
    print(numero)
```

O início **entra** e o fim **não entra**. Para contar de 1 a 5, o fim é 6: um a mais que o último número que você quer ver.

Parece estranho, mas tem uma vantagem: a quantidade de voltas é sempre o fim menos o início. De `range(1, 6)` saem `6 - 1 = 5` números.

Quando o último número está em uma variável, some 1 a ela:

```python
parcelas = 4

for parcela in range(1, parcelas + 1):
    print(f"Parcela {parcela} de {parcelas}")
```

## range() com passo

Um terceiro valor diz de quanto em quanto a contagem anda. É o **passo**:

```python
for numero in range(0, 21, 5):
    print(numero)
```

A contagem começou no 0 e andou de 5 em 5. O fim continua de fora: para o 20 aparecer, o fim precisa ser maior que 20.

### Passo negativo: contando para trás

Com passo negativo, a contagem diminui. O início passa a ser o número maior:

```python
for numero in range(5, 0, -1):
    print(numero)

print("Já!")
```

A regra do fim é a mesma: ele não entra. A contagem parou no 1 porque o fim era 0.

As três formas, lado a lado:

| Você escreve | Números entregues |
|---|---|
| `range(4)` | 0, 1, 2, 3 |
| `range(1, 5)` | 1, 2, 3, 4 |
| `range(2, 11, 2)` | 2, 4, 6, 8, 10 |
| `range(10, 0, -2)` | 10, 8, 6, 4, 2 |

## Usando o número dentro do bloco

A variável do laço pode entrar em contas, frases e condições, como qualquer variável. Este programa monta a tabela de preços de uma padaria, de 1 a 5 pães:

```python
preco = 0.75

for quantidade in range(1, 6):
    total = quantidade * preco
    print(f"Quantidade {quantidade}: R$ {total:.2f}")
```

E um `if` dentro do `for` decide o que fazer em cada volta. O bloco do `if` ganha um nível a mais de recuo:

```python
for numero in range(1, 7):
    if numero % 2 == 0:
        print(f"{numero} é par")
    else:
        print(f"{numero} é ímpar")
```

## for ou while?

Os dois repetem. A escolha depende de uma pergunta: **você sabe quantas voltas serão antes de o laço começar?**

- **Sabe** (10 vezes, de 1 a 50, uma vez para cada parcela): use `for`. É mais curto e não corre o risco de virar laço infinito.
- **Não sabe** (até a senha estar certa, até digitarem zero): use `while`. Quem decide a hora de parar é algo que acontece durante as voltas.

A mesma contagem, dos dois jeitos:

```python
numero = 1
while numero <= 3:
    print(numero)
    numero = numero + 1

for numero in range(1, 4):
    print(numero)
```

O `for` fez em duas linhas o que o `while` fez em quatro.

## Erros comuns com for e range

Esquecer que o fim não entra. Este programa deveria mostrar de 1 a 10, mas para no 9:

```python
for numero in range(1, 10):
    print(numero, end=" ")
```

Esquecer o `range()` e colocar o número direto. O `for` precisa de uma sequência para percorrer, e um número sozinho não é uma sequência:

```python erro=TypeError
for i in 3:
    print("Gol!")
```

Contar para trás sem passo negativo. O `range(5, 0)` tenta ir do 5 ao 0 **subindo**, não encontra nenhum número e o bloco não roda nenhuma vez:

```python
for numero in range(5, 0):
    print(numero)

print("Nada apareceu acima desta linha.")
```

Esquecer os dois-pontos ou o `in`:

```python erro=SyntaxError
for i range(3):
    print("Gol!")
```

> [!atencao] O `range()` só aceita números inteiros. `range(2.5)` dá `TypeError`.

## Resumo

- `for variavel in range(n):` repete o bloco `n` vezes. A variável recebe 0, 1, 2... até `n - 1`.
- `range(inicio, fim)` começa no início e para **antes** do fim.
- `range(inicio, fim, passo)` anda de passo em passo. Com passo negativo, conta para trás.
- Para ir de 1 até `n`, escreva `range(1, n + 1)`.
- Use `for` quando souber quantas voltas quer. Use `while` quando a parada depender do que acontece no caminho.

:::exercicio senhas-de-atendimento
titulo: Senhas de atendimento

Uma padaria distribui senhas numeradas. Leia quantas senhas serão impressas e mostre cada uma em uma linha, começando da 1.

Para a entrada `3`, a saída é:

```saida
Senha 1
Senha 2
Senha 3
```

:::inicial
```python
quantidade = int(input("Quantas senhas? "))

```
:::dica
As senhas começam em 1, e não em 0. Use o `range()` com início e fim.
:::dica
O fim do `range()` não entra. Para a última senha aparecer, o fim é `quantidade + 1`.
:::dica
O laço fica assim: `for numero in range(1, quantidade + 1):`, com um `print(f"Senha {numero}")` recuado embaixo.
:::solucao
```python
quantidade = int(input("Quantas senhas? "))

for numero in range(1, quantidade + 1):
    print(f"Senha {numero}")
```
O `range(1, quantidade + 1)` entrega os números de 1 até a quantidade digitada. O `+ 1` existe porque o fim do `range()` fica de fora. A cada volta, a variável `numero` recebe o próximo valor e entra na f-string. Outra forma seria usar `range(quantidade)` e mostrar `numero + 1`, mas começar o `range()` no 1 deixa a intenção mais clara.
:::teste Três senhas
```entrada
3
```
```saida
Senha 1
Senha 2
Senha 3
```
:::teste Uma senha
```entrada
1
```
```saida
Senha 1
```
:::teste Seis senhas
```entrada
6
```
```saida
Senha 1
Senha 2
Senha 3
Senha 4
Senha 5
Senha 6
```
:::fim

:::exercicio tabuada
titulo: Tabuada de um número

Leia um número inteiro e mostre a tabuada dele, do 1 ao 10, neste formato.

Para a entrada `7`, a saída é:

```saida
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

:::inicial
```python
numero = int(input("Tabuada de qual número? "))

```
:::dica
São 10 linhas, e o que muda de uma para a outra é o multiplicador: 1, 2, 3... até 10. Ele é a variável do `for`.
:::dica
Para ir de 1 a 10, o laço é `for vezes in range(1, 11):`.
:::dica
Cada linha é uma f-string com três chaves: `f"{numero} x {vezes} = {numero * vezes}"`.
:::solucao
```python
numero = int(input("Tabuada de qual número? "))

for vezes in range(1, 11):
    print(f"{numero} x {vezes} = {numero * vezes}")
```
O número digitado fica o mesmo em todas as voltas. Quem muda é `vezes`, que o `range(1, 11)` leva de 1 até 10 (o 11 fica de fora). Dentro da f-string, as duas primeiras chaves mostram os valores e a terceira faz a conta. Um laço de duas linhas substitui dez `print()` e ainda serve para qualquer número.
:::teste Tabuada do 7
```entrada
7
```
```saida
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```
:::teste Tabuada do 2
```entrada
2
```
```saida
2 x 1 = 2
2 x 2 = 4
2 x 3 = 6
2 x 4 = 8
2 x 5 = 10
2 x 6 = 12
2 x 7 = 14
2 x 8 = 16
2 x 9 = 18
2 x 10 = 20
```
:::teste Tabuada do 12
```entrada
12
```
```saida
12 x 1 = 12
12 x 2 = 24
12 x 3 = 36
12 x 4 = 48
12 x 5 = 60
12 x 6 = 72
12 x 7 = 84
12 x 8 = 96
12 x 9 = 108
12 x 10 = 120
```
:::fim

:::exercicio pares-com-passo
titulo: Só os pares, usando o passo

Leia um número inteiro e mostre todos os números pares de 2 até esse número, um por linha. Se o número lido for par, ele também aparece. Resolva com o **passo** do `range()`, sem usar `if`.

Para a entrada `9`, a saída é:

```saida
2
4
6
8
```

:::inicial
```python
limite = int(input("Mostrar os pares até: "))

```
:::dica
Os pares começam em 2 e andam de 2 em 2. São o início e o passo do `range()`.
:::dica
O fim não entra. Para o próprio limite poder aparecer, o fim é `limite + 1`.
:::dica
O laço completo: `for numero in range(2, limite + 1, 2):`.
:::solucao
```python
limite = int(input("Mostrar os pares até: "))

for numero in range(2, limite + 1, 2):
    print(numero)
```
Começando no 2 e andando de 2 em 2, a contagem só passa por números pares, e nenhum `if` é necessário. O fim `limite + 1` deixa o limite entrar quando ele é par. Quando é ímpar, como 9, a contagem para sozinha no 8, porque o próximo valor (10) já passaria do fim.
:::teste Até 9
```entrada
9
```
```saida
2
4
6
8
```
:::teste Até 12
```entrada
12
```
```saida
2
4
6
8
10
12
```
:::teste Até 2
```entrada
2
```
```saida
2
```
:::fim

:::exercicio contagem-da-virada
titulo: A contagem da virada

Falta pouco para a meia-noite do dia 31 de dezembro. Leia de qual número a contagem começa e mostre a contagem regressiva até 1, usando `for` com `range()`. No fim, mostre `Feliz Ano Novo!`.

Para a entrada `5`, a saída é:

```saida
5
4
3
2
1
Feliz Ano Novo!
```

:::inicial
```python
inicio = int(input("Começar a contagem em: "))

```
:::dica
Para contar para trás, o `range()` precisa de três valores, e o passo é `-1`.
:::dica
O fim não entra. Para a contagem parar no 1, o fim é `0`.
:::dica
O laço é `for numero in range(inicio, 0, -1):`. O `print("Feliz Ano Novo!")` vai depois dele, sem recuo.
:::solucao
```python
inicio = int(input("Começar a contagem em: "))

for numero in range(inicio, 0, -1):
    print(numero)

print("Feliz Ano Novo!")
```
O `range(inicio, 0, -1)` começa no número digitado e diminui de 1 em 1. Como o fim (0) fica de fora, o último número mostrado é o 1. Sem o passo `-1`, o `range()` tentaria subir do início até o 0, não acharia nenhum número e a contagem não apareceria. A frase final está fora do bloco e por isso sai uma vez só.
:::teste Começando em 5
```entrada
5
```
```saida
5
4
3
2
1
Feliz Ano Novo!
```
:::teste Começando em 10
```entrada
10
```
```saida
10
9
8
7
6
5
4
3
2
1
Feliz Ano Novo!
```
:::teste Começando em 1
```entrada
1
```
```saida
1
Feliz Ano Novo!
```
:::fim

:::quiz
? Quais números o `range(4)` entrega?
- 1, 2, 3, 4
+ 0, 1, 2, 3
- 0, 1, 2, 3, 4
= O range começa no 0 e para antes do número informado. São quatro números: 0, 1, 2 e 3.

? Qual range mostra os números de 1 a 10?
- `range(10)`
- `range(1, 10)`
+ `range(1, 11)`
= O fim do range não entra. Para o 10 aparecer, o fim precisa ser 11.

? O que o `range(10, 0, -2)` entrega?
+ 10, 8, 6, 4, 2
- 10, 8, 6, 4, 2, 0
- Nada, porque o início é maior que o fim
= Com passo negativo a contagem desce de 2 em 2. O fim (0) não entra, então o último número é o 2.

? Em qual situação o while é a melhor escolha?
- Mostrar a tabuada do 1 ao 10
- Repetir uma mensagem 5 vezes
+ Pedir a senha de novo até a pessoa acertar
= Não dá para saber antes quantas tentativas a pessoa vai precisar. Quando o número de voltas é conhecido, o for é mais simples.
:::fim
