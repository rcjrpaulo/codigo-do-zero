---
titulo: "while: repetindo enquanto for verdade"
descricao: Repita um bloco de código enquanto uma condição for verdadeira com o while, e aprenda a evitar o laço infinito.
minutos: 30
status: completo
objetivos:
  - Escrever um laço while com condição e recuo
  - Atualizar a variável de controle dentro do laço
  - Reconhecer e parar um laço infinito
  - Usar while para repetir uma pergunta até a resposta ser válida
---

## Por que repetir

Imagine um programa que mostra os números de 1 a 5. Com o que você já sabe, dá para fazer assim:

```python
print(1)
print(2)
print(3)
print(4)
print(5)
```

Funciona. Agora imagine de 1 a 1000. Ninguém merece escrever mil linhas iguais.

Repetir é o que o computador faz de melhor. Você escreve o comando **uma vez** e diz **até quando** ele deve ser repetido. Um trecho de código que se repete se chama **laço** (em inglês, *loop*).

## O comando while

*While* quer dizer "enquanto". O `while` repete um bloco **enquanto a condição for verdadeira**:

```python
numero = 1

while numero <= 5:
    print(numero)
    numero = numero + 1

print("Fim")
```

A escrita é igual à do `if`: a palavra `while`, uma condição, dois-pontos e, embaixo, um bloco com recuo. A diferença está no que acontece **depois** do bloco:

1. O Python testa a condição.
2. Se ela for verdadeira, roda o bloco inteiro e **volta para a linha do `while`**, para testar de novo.
3. Se ela for falsa, pula o bloco e segue para a primeira linha sem recuo.

Cada passada pelo bloco se chama **volta**. Acompanhe o exemplo de cima, volta por volta:

| Volta | `numero` no teste | `numero <= 5` | O que aparece | `numero` no fim da volta |
|---|---|---|---|---|
| 1 | 1 | verdadeiro | 1 | 2 |
| 2 | 2 | verdadeiro | 2 | 3 |
| 3 | 3 | verdadeiro | 3 | 4 |
| 4 | 4 | verdadeiro | 4 | 5 |
| 5 | 5 | verdadeiro | 5 | 6 |
| | 6 | falso | o laço termina | |

Quando `numero` chega em 6, a condição dá falso, o laço acaba e o programa mostra `Fim`.

> [!dica] Montar essa tabela no papel é a melhor forma de entender um laço que não faz o que você esperava. Quem programa há anos ainda faz isso.

## A variável de controle

No exemplo, quem decide se o laço continua é a variável `numero`. Ela é a **variável de controle**, e precisa de três cuidados:

1. **Criar antes do laço**, com o valor inicial: `numero = 1`.
2. **Testar na condição**: `numero <= 5`.
3. **Atualizar dentro do bloco**: `numero = numero + 1`.

Mudando esses três pontos, você monta outras contagens. De 2 em 2:

```python
numero = 0

while numero <= 10:
    print(numero)
    numero = numero + 2
```

De trás para a frente, diminuindo:

```python
numero = 3

while numero >= 1:
    print(numero)
    numero = numero - 1

print("Já!")
```

A variável de controle também pode entrar em contas e frases dentro do bloco:

```python
dia = 1

while dia <= 4:
    print(f"Dia {dia}: guardei {dia * 2} reais")
    dia = dia + 1
```

## Laço infinito

O que acontece se você esquecer a linha que atualiza a variável?

```python estatico
numero = 1

while numero <= 5:
    print(numero)
```

A variável `numero` vale 1 para sempre. A condição `1 <= 5` nunca fica falsa e o programa mostra `1` sem parar. Isso é um **laço infinito**.

Esse exemplo não tem botão de rodar de propósito. Se acontecer com um código seu, não se assuste:

- Enquanto o programa roda, aparece o botão **Parar**. Toque nele.
- Se você não tocar, o site interrompe o programa sozinho depois de alguns segundos e avisa.

Nada estraga. O laço infinito é o erro mais comum de quem aprende `while`, e a causa quase sempre é uma destas:

- Faltou atualizar a variável de controle dentro do bloco.
- A atualização existe, mas está **fora do bloco**, sem recuo.
- A atualização vai para o lado errado (soma quando deveria diminuir).

> [!atencao] Antes de rodar um `while`, faça a pergunta: "o que, dentro do bloco, faz a condição ficar falsa em algum momento?". Se você não achar a resposta, o laço é infinito.

## Quando a condição já começa falsa

O teste acontece **antes** de cada volta, inclusive da primeira. Se a condição já começa falsa, o bloco não roda nenhuma vez:

```python
numero = 10

while numero <= 5:
    print(numero)
    numero = numero + 1

print("Fim")
```

Só apareceu `Fim`. Não é erro: zero voltas também é uma resposta possível.

## Repetir uma pergunta até a resposta valer

Nem todo laço é uma contagem. O `while` é perfeito para quando **você não sabe quantas voltas serão**. Por exemplo: pedir um dado de novo enquanto a pessoa digitar um valor que não serve.

```python entradas=15|-3|8
nota = float(input("Nota de 0 a 10: "))

while nota < 0 or nota > 10:
    print("Nota inválida.")
    nota = float(input("Nota de 0 a 10: "))

print(f"Nota registrada: {nota}")
```

O campo **Entradas** tem três linhas: `15`, `-3` e `8`. As duas primeiras foram recusadas e a terceira passou. Repare no formato:

- Um `input()` **antes** do laço lê a primeira resposta.
- A condição diz quando a resposta é **ruim**.
- Dentro do bloco, outro `input()` lê uma resposta nova e guarda **na mesma variável**. É ele que dá à condição a chance de ficar falsa.

Aqui a variável de controle é `nota`, e quem a atualiza é a pessoa que digita.

> [!nota] Neste site as respostas ficam escritas antes, no campo **Entradas**, uma por linha. Se o laço pedir mais respostas do que há linhas, o programa para com `EOFError`. Em um `while` com `input()`, confira se alguma linha das entradas faz o laço terminar.

## Valor de parada

Outro uso muito comum: ler vários valores até a pessoa digitar um **valor combinado** que quer dizer "acabou". No caixa de uma feira, por exemplo, o preço `0` pode avisar que não há mais produtos:

```python entradas=4.5|12|3.5|0
total = 0
preco = float(input("Preço (0 para encerrar): "))

while preco != 0:
    total = total + preco
    preco = float(input("Preço (0 para encerrar): "))

print(f"Total da compra: R$ {total:.2f}")
```

A variável `total` começa em zero e, a cada volta, recebe o que já tinha mais o preço lido. O zero digitado no fim só serve para parar: quando ele chega, a condição `preco != 0` dá falso e ele nem entra na soma.

O valor de parada também pode ser um texto:

```python entradas=Bia|Caio|sair
nome = input("Nome (ou sair): ")

while nome != "sair":
    print(f"Olá, {nome}!")
    nome = input("Nome (ou sair): ")

print("Até logo!")
```

## Erros comuns com while

Esquecer os dois-pontos. Vale a mesma regra do `if`:

```python erro=SyntaxError
numero = 1

while numero <= 3
    print(numero)
    numero = numero + 1
```

Deixar a atualização fora do bloco. Sem recuo, a linha só rodaria depois que o laço terminasse, e ele nunca termina:

```python estatico
numero = 1

while numero <= 3:
    print(numero)
numero = numero + 1
```

Errar por um na condição. Este programa deveria contar até 5, mas para no 4, porque `<` não inclui o 5:

```python
numero = 1

while numero < 5:
    print(numero)
    numero = numero + 1
```

É um erro de lógica, sem mensagem. Quando a contagem tiver um número a mais ou a menos, olhe primeiro para o operador da condição (`<` ou `<=`) e para o valor inicial.

## Resumo

- Um laço repete um bloco de código. O `while` repete **enquanto** a condição for verdadeira.
- A condição é testada antes de cada volta. Se já começa falsa, o bloco não roda.
- A variável de controle é criada antes do laço, testada na condição e atualizada dentro do bloco.
- Sem a atualização, a condição nunca fica falsa: laço infinito. Use o botão **Parar**.
- Para repetir uma pergunta: um `input()` antes do laço e outro dentro do bloco, na mesma variável.
- Um valor de parada (como `0` ou `sair`) avisa que os dados acabaram.

:::exercicio contar-ate-n
titulo: Contar de 1 até o número

Leia um número inteiro e mostre todos os números de 1 até ele, um por linha, usando `while`.

Para a entrada `4`, a saída é:

```saida
1
2
3
4
```

:::inicial
```python
limite = int(input("Contar até quanto? "))

```
:::dica
Você precisa de uma variável de controle que começa em 1. A condição compara essa variável com `limite`.
:::dica
O número digitado também aparece, então a condição usa `<=`: `while numero <= limite:`.
:::dica
Dentro do bloco são duas linhas: `print(numero)` e a atualização `numero = numero + 1`. As duas com recuo.
:::solucao
```python
limite = int(input("Contar até quanto? "))

numero = 1
while numero <= limite:
    print(numero)
    numero = numero + 1
```
A variável `numero` começa em 1, antes do laço. A cada volta o programa mostra o valor e soma 1. Quando `numero` passa do limite, a condição `numero <= limite` dá falso e o laço termina. O `<=` garante que o próprio limite aparece. Se a pessoa digitar `1`, o bloco roda uma vez só.
:::teste Até 4
```entrada
4
```
```saida
1
2
3
4
```
:::teste Até 10
```entrada
10
```
```saida
1
2
3
4
5
6
7
8
9
10
```
:::teste Até 1
```entrada
1
```
```saida
1
```
:::fim

:::exercicio contagem-regressiva
titulo: Contagem regressiva

Um foguete vai decolar. Leia de qual número a contagem começa e mostre a contagem regressiva até 1, um número por linha. No fim, mostre `Fogo!`.

Para a entrada `5`, a saída é:

```saida
5
4
3
2
1
Fogo!
```

:::inicial
```python
numero = int(input("Começar em: "))

```
:::dica
Desta vez a variável de controle **diminui**. O laço continua enquanto ela for maior ou igual a 1.
:::dica
Dentro do bloco: `print(numero)` e depois `numero = numero - 1`.
:::dica
O `Fogo!` aparece uma vez só, depois da contagem. Então o `print("Fogo!")` fica **fora** do bloco, sem recuo.
:::solucao
```python
numero = int(input("Começar em: "))

while numero >= 1:
    print(numero)
    numero = numero - 1

print("Fogo!")
```
A própria variável lida serve de controle: ela começa no valor digitado e perde 1 a cada volta. Quando chega em 0, a condição `numero >= 1` dá falso e o laço acaba. O `print("Fogo!")` está encostado na margem, fora do bloco, por isso roda uma única vez, no fim. Com recuo, ele apareceria depois de cada número.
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
Fogo!
```
:::teste Começando em 3
```entrada
3
```
```saida
3
2
1
Fogo!
```
:::teste Começando em 1
```entrada
1
```
```saida
1
Fogo!
```
:::fim

:::exercicio somar-ate-zero
titulo: Somar até aparecer o zero

Leia números inteiros, um por linha, até aparecer o número `0`. Quando o zero chegar, mostre a soma de todos os números lidos.

Para as entradas `5`, `10`, `3` e `0`, a saída é:

```saida
Soma: 18
```

Se o zero for a primeira entrada, a soma é `0`.

:::inicial
```python
soma = 0
numero = int(input("Número (0 para parar): "))

```
:::dica
O laço continua enquanto o número lido for diferente de zero: `while numero != 0:`.
:::dica
Dentro do bloco, primeiro junte o número à soma: `soma = soma + numero`. Depois leia o próximo número, guardando na mesma variável `numero`.
:::dica
O `print(f"Soma: {soma}")` fica fora do bloco, depois do laço.
:::solucao
```python
soma = 0
numero = int(input("Número (0 para parar): "))

while numero != 0:
    soma = soma + numero
    numero = int(input("Número (0 para parar): "))

print(f"Soma: {soma}")
```
O primeiro número é lido antes do laço. Enquanto ele não for zero, o programa soma e lê o próximo. A ordem dentro do bloco importa: primeiro somar o número que já foi testado, depois ler outro. O novo número só entra na soma se passar pelo teste do `while` na volta seguinte. Se o zero vier logo de cara, o bloco não roda e a soma continua valendo 0.
:::teste Três números e o zero
```entrada
5
10
3
0
```
```saida
Soma: 18
```
:::teste Zero logo de cara
```entrada
0
```
```saida
Soma: 0
```
:::teste Com número negativo
```entrada
-4
10
0
```
```saida
Soma: 6
```
:::teste Um número só
```entrada
7
0
```
```saida
Soma: 7
```
:::fim

:::exercicio senha-ate-acertar
titulo: Senha até acertar

A senha de um sistema é `girassol`. Leia a senha digitada. Enquanto ela estiver errada, mostre `Senha incorreta` e leia de novo. Quando estiver certa, mostre `Acesso liberado`.

Para as entradas `rosa`, `margarida` e `girassol`, a saída é:

```saida
Senha incorreta
Senha incorreta
Acesso liberado
```

:::inicial
```python
senha = input("Senha: ")

```
:::dica
A condição do laço diz quando a resposta é **ruim**: `while senha != "girassol":`.
:::dica
Dentro do bloco, mostre `Senha incorreta` e leia a senha de novo, guardando na mesma variável `senha`.
:::dica
Depois do laço, fora do bloco, o programa só chega se a senha estiver certa. É ali que entra o `print("Acesso liberado")`.
:::solucao
```python
senha = input("Senha: ")

while senha != "girassol":
    print("Senha incorreta")
    senha = input("Senha: ")

print("Acesso liberado")
```
O laço repete enquanto a senha for diferente de `girassol`. Cada volta avisa do erro e lê uma nova tentativa na mesma variável, e é essa nova leitura que pode tornar a condição falsa. Não é preciso um `if` para mostrar `Acesso liberado`: o programa só sai do laço quando a senha está certa. Como textos só são iguais quando são idênticos, `Girassol` com maiúscula também é recusada.
:::teste Acerta na terceira tentativa
```entrada
rosa
margarida
girassol
```
```saida
Senha incorreta
Senha incorreta
Acesso liberado
```
:::teste Acerta de primeira
```entrada
girassol
```
```saida
Acesso liberado
```
:::teste Maiúscula não vale
```entrada
Girassol
girassol
```
```saida
Senha incorreta
Acesso liberado
```
:::fim

:::quiz
? Quando o Python testa a condição de um while?
- Só uma vez, no começo
+ Antes de cada volta, inclusive da primeira
- Só depois que o bloco roda
= O teste vem antes de cada volta. Por isso, se a condição já começa falsa, o bloco não roda nenhuma vez.

? Com `x = 1`, o laço `while x < 4:` mostra `x` e depois soma 1 em `x`. O que aparece?
- 1, 2, 3 e 4
+ 1, 2 e 3
- 2, 3 e 4
= O operador `<` não inclui o 4. Quando `x` chega em 4, a condição dá falso e o laço termina sem mostrar esse valor.

? Qual é a causa mais comum de um laço infinito?
- Usar input() dentro do laço
- Escrever o bloco com recuo
+ Esquecer de atualizar a variável de controle dentro do bloco
= Se nada dentro do bloco muda o que a condição testa, ela continua verdadeira para sempre.

? Em um programa que repete a pergunta até a resposta ser válida, onde ficam os input()?
- Só antes do laço
- Só dentro do laço
+ Um antes do laço e outro dentro do bloco
= O primeiro input() lê a resposta que a condição vai testar. O de dentro lê uma nova resposta a cada volta, na mesma variável.
:::fim
