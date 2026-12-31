---
titulo: Contadores e acumuladores
descricao: "Aprenda dois padrões que aparecem em quase todo programa: contar quantas vezes algo acontece e acumular somas dentro de um laço."
minutos: 30
status: completo
objetivos:
  - Contar ocorrências com um contador
  - Somar valores com um acumulador
  - Calcular média, maior e menor dentro de um laço
  - Dar o valor inicial certo para cada variável
---

## O laço esquece, a variável lembra

Um laço faz a mesma coisa várias vezes, mas cada volta não sabe nada das voltas anteriores. Para responder perguntas como "quantos foram aprovados?" ou "quanto deu a compra toda?", o programa precisa de uma variável que **atravessa o laço inteiro guardando o resultado até ali**.

Existem dois jeitos clássicos de usar essa variável. Eles aparecem em quase todo programa:

- O **contador** responde "quantos?".
- O **acumulador** responde "quanto deu no total?".

## Contador: quantas vezes aconteceu

O contador começa em zero e ganha 1 cada vez que a coisa acontece. Quantos números de 1 a 20 são múltiplos de 3?

```python
contador = 0

for numero in range(1, 21):
    if numero % 3 == 0:
        contador = contador + 1

print(f"Múltiplos de 3: {contador}")
```

São três momentos, cada um em um lugar:

1. **Antes do laço**: o contador nasce valendo 0.
2. **Dentro do laço**: quando a condição é verdadeira, ele ganha 1.
3. **Depois do laço**: o resultado é mostrado, uma vez só.

## O atalho +=

A linha `contador = contador + 1` é tão comum que o Python tem um jeito mais curto de escrever:

```python
contador = 0
contador += 1
contador += 1
print(contador)
```

Leia `contador += 1` como "some 1 ao contador". As duas formas fazem exatamente a mesma coisa. O atalho existe para as outras contas também:

| Atalho | É o mesmo que |
|---|---|
| `x += 5` | `x = x + 5` |
| `x -= 5` | `x = x - 5` |
| `x *= 2` | `x = x * 2` |
| `x /= 2` | `x = x / 2` |

Daqui para a frente o curso usa o atalho.

## Acumulador: somando valores

O acumulador se parece com o contador, mas em vez de ganhar 1 ele ganha **um valor diferente a cada volta**. É como a soma parcial de uma calculadora.

Este programa soma o preço de 3 produtos:

```python entradas=12.5|4|30
total = 0

for i in range(3):
    preco = float(input("Preço do produto: "))
    total += preco

print(f"Total: R$ {total:.2f}")
```

Acompanhe o `total` volta por volta:

| Volta | Preço lido | `total` depois da volta |
|---|---|---|
| antes do laço | | 0 |
| 1 | 12.5 | 12.5 |
| 2 | 4 | 16.5 |
| 3 | 30 | 46.5 |

## Média: um acumulador dividido pela quantidade

A média é a soma dos valores dividida por quantos eles são. Você já tem as duas coisas: o acumulador dá a soma, e a quantidade foi lida no começo.

```python entradas=4|28|31|25|30
dias = int(input("Quantos dias? "))
soma = 0

for i in range(dias):
    temperatura = float(input("Temperatura do dia: "))
    soma += temperatura

media = soma / dias
print(f"Média: {media:.1f} graus")
```

A divisão fica **depois** do laço. Dentro dele, a soma ainda está incompleta.

> [!atencao] Se a quantidade for zero, a conta da média divide por zero e o programa para com `ZeroDivisionError`. Quando a quantidade puder ser zero, proteja a divisão com um `if`.

## Contador e acumulador juntos

Um mesmo laço pode ter várias dessas variáveis. Aqui, uma conta os dias de chuva e outra soma os milímetros:

```python entradas=0|12|0|8.5|20
dias_de_chuva = 0
total_mm = 0

for dia in range(1, 6):
    chuva = float(input(f"Chuva do dia {dia} em mm: "))
    total_mm += chuva
    if chuva > 0:
        dias_de_chuva += 1

print(f"Choveu em {dias_de_chuva} dias.")
print(f"Total: {total_mm} mm")
```

## Maior e menor

Outra pergunta comum: qual foi o maior valor? A ideia é a de um campeonato. Uma variável guarda o **campeão até agora**. Cada valor novo desafia o campeão e, se ganhar, toma o lugar dele.

```python entradas=4|18|25|21|30
quantidade = int(input("Quantos valores? "))

maior = int(input("Valor: "))

for i in range(quantidade - 1):
    valor = int(input("Valor: "))
    if valor > maior:
        maior = valor

print(f"Maior: {maior}")
```

Repare em dois detalhes:

- O primeiro valor é lido **antes** do laço e já começa como campeão. Com um valor só, ele é o maior.
- Como um valor já foi lido, o laço dá `quantidade - 1` voltas.

Para achar o **menor**, a única mudança é o sinal da comparação: `if valor < menor:`.

### Por que não começar o maior com zero?

Parece mais simples escrever `maior = 0` e ler todos os valores dentro do laço. Funciona até o dia em que todos os valores forem negativos:

```python entradas=-5|-2|-9
maior = 0

for i in range(3):
    temperatura = int(input("Temperatura: "))
    if temperatura > maior:
        maior = temperatura

print(f"Maior: {maior}")
```

A resposta saiu 0, uma temperatura que nem foi digitada. Nenhum valor conseguiu vencer o zero inventado. Começando pelo primeiro valor de verdade, isso nunca acontece.

## O valor inicial certo

O valor inicial depende do que a variável faz:

| A variável vai... | Começa com |
|---|---|
| contar | `0` |
| somar | `0` |
| multiplicar | `1` |
| guardar o maior ou o menor | o primeiro valor |

O `1` da multiplicação tem motivo: qualquer número vezes 0 dá 0, e o resultado ficaria preso no zero para sempre.

```python
resultado = 1

for numero in range(1, 6):
    resultado *= numero

print(resultado)
```

## Erros comuns

Criar a variável **dentro** do laço. Ela volta para zero a cada volta e perde tudo o que tinha guardado:

```python
for numero in range(1, 5):
    soma = 0
    soma += numero

print(soma)
```

A soma de 1 a 4 deveria dar 10, e saiu 4: só o último valor sobreviveu. A linha `soma = 0` precisa ficar antes do `for`.

Esquecer de criar a variável. O `+=` precisa de um valor que já exista para somar:

```python erro=NameError
for numero in range(1, 5):
    soma += numero

print(soma)
```

Trocar a ordem dos sinais e escrever `=+`. O Python entende `contador = +1`, ou seja, "guarde o número 1 positivo". Não dá erro e o contador nunca passa de 1:

```python
contador = 0

for i in range(5):
    contador =+ 1

print(contador)
```

Mostrar o resultado dentro do laço. Com recuo, o `print()` roda em todas as voltas e mostra cada soma parcial. Quase sempre o que você quer é o resultado final, com o `print()` fora do bloco.

## Resumo

- Um contador começa em 0 e ganha 1 a cada ocorrência: `contador += 1`.
- Um acumulador começa em 0 e recebe um valor a cada volta: `total += valor`.
- `x += 1` é o atalho de `x = x + 1`. Existem também `-=`, `*=` e `/=`.
- A variável é criada antes do laço, atualizada dentro e mostrada depois.
- Média é a soma dividida pela quantidade, calculada depois do laço.
- Para o maior ou o menor, comece pelo primeiro valor, e não por um número inventado.

:::exercicio cofrinho
titulo: O desafio do cofrinho

No desafio do cofrinho, você guarda 1 real no primeiro dia, 2 reais no segundo, 3 no terceiro, e assim por diante. Leia a quantidade de dias do desafio e mostre quanto dinheiro terá sido guardado no total.

Para a entrada `4`, a conta é 1 + 2 + 3 + 4, e a saída é:

```saida
Total guardado: R$ 10
```

:::inicial
```python
dias = int(input("Quantos dias de desafio? "))

```
:::dica
Você precisa de um acumulador, criado antes do laço, valendo 0.
:::dica
O laço passa pelos dias de 1 até `dias`: `for dia in range(1, dias + 1):`. O valor guardado no dia é o próprio número do dia.
:::dica
Dentro do bloco, uma linha só: `total += dia`. O `print()` fica depois do laço, sem recuo.
:::solucao
```python
dias = int(input("Quantos dias de desafio? "))

total = 0
for dia in range(1, dias + 1):
    total += dia

print(f"Total guardado: R$ {total}")
```
O acumulador `total` começa em 0. O `range(1, dias + 1)` entrega os números de 1 até a quantidade de dias, e cada um deles é somado ao total. O `print()` está fora do bloco, então mostra apenas o resultado final. Para 100 dias, o programa faz cem somas em um instante e chega a 5050 reais.
:::teste Quatro dias
```entrada
4
```
```saida
Total guardado: R$ 10
```
:::teste Cem dias
```entrada
100
```
```saida
Total guardado: R$ 5050
```
:::teste Um dia
```entrada
1
```
```saida
Total guardado: R$ 1
```
:::teste Trinta dias
```entrada
30
```
```saida
Total guardado: R$ 465
```
:::fim

:::exercicio media-das-notas
titulo: A média das notas

Leia quantas notas um aluno tem (pelo menos uma). Depois leia cada nota, uma por linha (podem ter casas decimais). Mostre a média com duas casas decimais.

Para as entradas `4`, `7`, `8`, `6` e `9`, a saída é:

```saida
Média: 7.50
```

:::inicial
```python
quantidade = int(input("Quantas notas? "))

```
:::dica
Crie um acumulador `soma = 0` antes do laço. O laço dá `quantidade` voltas: `for i in range(quantidade):`.
:::dica
Dentro do bloco, leia uma nota com `float(input(...))` e junte à soma com `+=`.
:::dica
Depois do laço, a média é `soma / quantidade`. Mostre com `:.2f`.
:::solucao
```python
quantidade = int(input("Quantas notas? "))

soma = 0
for i in range(quantidade):
    nota = float(input("Nota: "))
    soma += nota

media = soma / quantidade
print(f"Média: {media:.2f}")
```
O `input()` está dentro do laço, então roda uma vez por volta e lê uma nota de cada vez. A variável `nota` é trocada a cada volta, mas o valor dela já foi guardado em `soma` antes disso. A divisão só acontece depois do laço, quando a soma está completa. O `:.2f` mostra a média com duas casas.
:::teste Quatro notas
```entrada
4
7
8
6
9
```
```saida
Média: 7.50
```
:::teste Notas com casas decimais
```entrada
2
5.5
8.5
```
```saida
Média: 7.00
```
:::teste Uma nota só
```entrada
1
4.5
```
```saida
Média: 4.50
```
:::teste Média que não é exata
```entrada
3
7
8
8
```
```saida
Média: 7.67
```
:::fim

:::exercicio contar-pares
titulo: Quantos são pares?

Leia quantos números serão digitados. Depois leia cada número inteiro, um por linha, e mostre quantos deles são pares.

Para as entradas `5`, `4`, `7`, `10`, `3` e `8`, a saída é:

```saida
Pares: 3
```

:::inicial
```python
quantidade = int(input("Quantos números? "))

```
:::dica
É um contador: começa em 0 antes do laço e ganha 1 só quando o número lido é par.
:::dica
Um número é par quando `numero % 2 == 0`. Esse `if` fica dentro do `for`, depois do `input()`.
:::dica
A linha `pares += 1` fica dentro do `if`, com dois níveis de recuo.
:::solucao
```python
quantidade = int(input("Quantos números? "))

pares = 0
for i in range(quantidade):
    numero = int(input("Número: "))
    if numero % 2 == 0:
        pares += 1

print(f"Pares: {pares}")
```
A cada volta o programa lê um número e pergunta se o resto da divisão por 2 é zero. Só nesse caso o contador ganha 1. Os números ímpares passam pelo laço sem mudar nada. O zero conta como par, porque `0 % 2` dá 0. Se nenhum número for par, o contador termina com o valor inicial e a saída é `Pares: 0`.
:::teste Cinco números, três pares
```entrada
5
4
7
10
3
8
```
```saida
Pares: 3
```
:::teste Nenhum par
```entrada
3
1
9
15
```
```saida
Pares: 0
```
:::teste Todos pares, com zero
```entrada
4
0
2
6
100
```
```saida
Pares: 4
```
:::fim

:::exercicio maior-numero
titulo: O maior número digitado

Leia quantos números serão digitados (pelo menos um). Depois leia cada número inteiro, um por linha, e mostre o maior deles.

Para as entradas `4`, `12`, `45`, `7` e `30`, a saída é:

```saida
Maior: 45
```

O programa precisa funcionar também quando todos os números são negativos.

:::inicial
```python
quantidade = int(input("Quantos números? "))

```
:::dica
Não comece o maior com 0. Leia o primeiro número antes do laço e guarde em `maior`.
:::dica
Como um número já foi lido, o laço dá `quantidade - 1` voltas.
:::dica
Dentro do laço, leia o número e compare: `if numero > maior:`. Quando for verdade, o novo campeão é ele: `maior = numero`.
:::solucao
```python
quantidade = int(input("Quantos números? "))

maior = int(input("Número: "))

for i in range(quantidade - 1):
    numero = int(input("Número: "))
    if numero > maior:
        maior = numero

print(f"Maior: {maior}")
```
O primeiro número já entra como o maior até ali. Cada número seguinte é comparado com o campeão atual e só toma o lugar se for maior. Por começar com um valor que foi mesmo digitado, o programa acerta até com números negativos. Quando a quantidade é 1, o `range(0)` não entrega nenhum número, o laço não roda e o único valor lido é a resposta.
:::teste Quatro números
```entrada
4
12
45
7
30
```
```saida
Maior: 45
```
:::teste Todos negativos
```entrada
3
-8
-3
-15
```
```saida
Maior: -3
```
:::teste Um número só
```entrada
1
9
```
```saida
Maior: 9
```
:::teste O maior é o último
```entrada
5
1
2
3
4
50
```
```saida
Maior: 50
```
:::fim

:::quiz
? Onde deve ficar a linha `soma = 0` de um acumulador?
+ Antes do laço
- Dentro do laço, na primeira linha do bloco
- Depois do laço
= Criada antes do laço, a variável guarda o resultado de todas as voltas. Dentro do bloco, ela voltaria para zero a cada volta.

? O que a linha `pontos += 10` faz?
- Guarda o valor 10 em pontos
+ Soma 10 ao valor que pontos já tinha
- Compara pontos com 10
= O atalho += é o mesmo que escrever `pontos = pontos + 10`.

? Com que valor deve começar uma variável que vai guardar o resultado de várias multiplicações?
- 0
+ 1
- Tanto faz
= Qualquer número vezes zero dá zero, então começar com 0 zeraria tudo. O 1 não muda o resultado da multiplicação.

? Por que começar a variável `maior` com 0 pode dar resposta errada?
- Porque 0 não é um número válido em Python
- Porque o laço deixa de rodar
+ Porque, se todos os valores forem negativos, nenhum deles vence o 0
= O zero inventado ficaria como resposta sem nunca ter sido digitado. Comece com o primeiro valor de verdade.
:::fim
