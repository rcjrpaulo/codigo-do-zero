---
titulo: "if: a primeira decisão do programa"
descricao: Faça o programa decidir o que fazer. Aprenda a comparar valores com os operadores de comparação e a executar um bloco de código só quando a condição for verdadeira.
minutos: 30
status: completo
objetivos:
  - Comparar valores com ==, !=, <, >, <= e >=
  - Escrever um if com dois-pontos e recuo
  - Entender o que é um bloco de código
  - Diferenciar = de ==
---

## Programas que decidem

Até aqui, seus programas rodavam todas as linhas, sempre do mesmo jeito. Só que programa de verdade precisa **decidir**: o caixa eletrônico só libera o saque se houver saldo, o jogo só passa de fase se você fez pontos suficientes.

Toda decisão começa com uma pergunta de sim ou não. "A idade é pelo menos 18?" "A senha está certa?" No Python, essa pergunta se chama **comparação**.

## Comparações respondem True ou False

Uma comparação é uma conta cujo resultado não é um número: é `True` (verdadeiro) ou `False` (falso). São os dois valores do tipo `bool`, que você conheceu na aula de tipos.

```python
print(5 > 3)
print(5 < 3)
```

Estes são os seis **operadores de comparação**:

| Pergunta | Operador | Exemplo | Resultado |
|---|---|---|---|
| É igual a? | `==` | `5 == 5` | `True` |
| É diferente de? | `!=` | `5 != 5` | `False` |
| É maior que? | `>` | `7 > 5` | `True` |
| É menor que? | `<` | `7 < 5` | `False` |
| É maior ou igual a? | `>=` | `5 >= 5` | `True` |
| É menor ou igual a? | `<=` | `6 <= 5` | `False` |

Os de dois símbolos são escritos juntos, sem espaço no meio, e o sinal de igual vem sempre por último: `>=`, `<=`, `!=`.

Dá para comparar variáveis e contas também:

```python
idade = 18
print(idade >= 18)
print(idade > 18)
print(idade + 2 == 20)
```

Repare na diferença entre as duas primeiras linhas. Quem tem exatamente 18 passa em `>=` (maior **ou igual**), mas não passa em `>` (só maior).

## O comando if

Agora a parte principal. O `if` ("se", em inglês) executa um trecho do programa **só quando** a comparação dá `True`.

```python
idade = 20

if idade >= 18:
    print("Você é maior de idade.")
```

Leia assim: "se a idade for maior ou igual a 18, mostre a frase". Cada detalhe da escrita importa:

- A palavra `if`, em minúsculas.
- A **condição**: a comparação que vai ser testada.
- Os **dois-pontos** `:` no fim da linha.
- Na linha de baixo, o comando com **recuo**: 4 espaços no começo da linha.

Toque em **Editar**, troque o `20` por `15` e rode de novo. Não aparece nada: a condição deu `False`, e o Python pulou a linha recuada.

## O bloco e o que vem depois

As linhas recuadas embaixo do `if` formam um **bloco**. O bloco pode ter várias linhas, e todas elas dependem da condição. O bloco termina quando uma linha volta a ficar encostada na margem esquerda.

```python entradas=20
idade = int(input("Qual é a sua idade? "))

if idade >= 18:
    print("Você é maior de idade.")
    print("Já pode tirar a carteira de motorista.")

print("Fim do programa.")
```

Agora o mesmo programa com outra resposta no campo **Entradas**:

```python entradas=15
idade = int(input("Qual é a sua idade? "))

if idade >= 18:
    print("Você é maior de idade.")
    print("Já pode tirar a carteira de motorista.")

print("Fim do programa.")
```

As duas linhas recuadas só rodaram para quem tem 20 anos. Já a última linha está fora do bloco, encostada na margem, e por isso roda **sempre**.

> [!atencao] É o recuo que diz ao Python o que está dentro do `if`. Se você esquecer de recuar a segunda linha do bloco, o programa não dá erro: ela só passa a rodar sempre, mesmo quando não devia.

## Um igual guarda, dois iguais comparam

Este é o engano mais comum de quem começa:

- `=` (um sinal) **guarda** um valor na variável: `senha = "abacaxi"`.
- `==` (dois sinais) **pergunta** se dois valores são iguais: `senha == "abacaxi"`.

Dentro do `if` você está perguntando, então são sempre dois sinais. Com um só, o Python reclama:

```python erro=SyntaxError
senha = "abacaxi"

if senha = "abacaxi":
    print("Acesso liberado")
```

## Comparando textos

O `==` e o `!=` também funcionam com textos. Para o Python, dois textos só são iguais se forem **idênticos**: maiúsculas, minúsculas, acentos e espaços contam.

```python
print("python" == "python")
print("python" == "Python")
print("10" == 10)
```

A última linha merece atenção: o texto `"10"` não é igual ao número `10`. É por isso que você continua precisando de `int()` ou `float()` para comparar um número que veio do `input()`. Sem converter, o Python nem consegue dizer quem é maior:

```python erro=TypeError entradas=20
idade = input("Qual é a sua idade? ")

if idade >= 18:
    print("Você é maior de idade.")
```

## Dois erros de escrita do if

Faltaram os dois-pontos no fim da linha do `if`:

```python erro=SyntaxError
nota = 8

if nota >= 7
    print("Aprovado")
```

Faltou o recuo na linha de baixo. O Python espera pelo menos uma linha recuada depois dos dois-pontos:

```python erro=IndentationError
nota = 8

if nota >= 7:
print("Aprovado")
```

Os dois são fáceis de consertar: a mensagem aponta a linha, e você já sabe o que procurar.

## Resumo

- Uma comparação responde `True` ou `False`.
- Os operadores são `==`, `!=`, `>`, `<`, `>=` e `<=`.
- `if condição:` executa o bloco de baixo só quando a condição é verdadeira.
- A linha do `if` termina com dois-pontos, e o bloco fica recuado com 4 espaços.
- A primeira linha sem recuo já está fora do bloco e roda sempre.
- `=` guarda um valor. `==` compara dois valores.
- Textos só são iguais se forem idênticos, e `"10"` não é igual a `10`.

:::exercicio maior-de-idade
titulo: Maior de idade

Leia a idade de uma pessoa (um número inteiro). Se ela tiver 18 anos ou mais, mostre `Você é maior de idade.`. Depois, em qualquer caso, mostre `Consulta encerrada.`.

Para a entrada `20`, a saída é:

```saida
Você é maior de idade.
Consulta encerrada.
```

Para a entrada `15`, a saída é só:

```saida
Consulta encerrada.
```

:::inicial
```python
idade = int(input("Qual é a sua idade? "))

```
:::dica
"18 anos ou mais" inclui quem tem exatamente 18. O operador para "maior ou igual" é o `>=`.
:::dica
Escreva `if idade >= 18:` e, na linha de baixo, com 4 espaços de recuo, o `print()` da primeira frase.
:::dica
O `print("Consulta encerrada.")` fica depois do bloco, encostado na margem esquerda, para rodar sempre.
:::solucao
```python
idade = int(input("Qual é a sua idade? "))

if idade >= 18:
    print("Você é maior de idade.")

print("Consulta encerrada.")
```
O `int()` transforma em número o texto que o `input()` devolve, senão a comparação com 18 daria erro. O `if` testa `idade >= 18`: com `>=`, quem tem exatamente 18 anos também entra. O primeiro `print()` está recuado, então pertence ao bloco e só roda quando a condição é verdadeira. O último está encostado na margem, fora do bloco, e roda para qualquer idade.
:::teste Adulto de 20 anos
```entrada
20
```
```saida
Você é maior de idade.
Consulta encerrada.
```
:::teste Exatamente 18 anos
```entrada
18
```
```saida
Você é maior de idade.
Consulta encerrada.
```
:::teste Com 17 anos ainda não
```entrada
17
```
```saida
Consulta encerrada.
```
:::teste Criança de 6 anos
```entrada
6
```
```saida
Consulta encerrada.
```
:::fim

:::exercicio senha-do-cofre
titulo: A senha do cofre

A senha de um cofre é `girassol42`. Leia a senha digitada (um texto). Se ela for exatamente igual à senha do cofre, mostre `Cofre aberto!`. Depois, em qualquer caso, mostre `Tentativa registrada.`.

Para a entrada `girassol42`, a saída é:

```saida
Cofre aberto!
Tentativa registrada.
```

Para qualquer outra entrada, a saída é só:

```saida
Tentativa registrada.
```

:::inicial
```python
senha = input("Digite a senha: ")

```
:::dica
A senha é um texto, então não precisa de `int()`. Para perguntar se dois valores são iguais, use `==` (dois sinais de igual).
:::dica
O texto da comparação vai entre aspas: `if senha == "girassol42":`.
:::solucao
```python
senha = input("Digite a senha: ")

if senha == "girassol42":
    print("Cofre aberto!")

print("Tentativa registrada.")
```
Aqui a comparação é entre dois textos, então o valor do `input()` é usado direto, sem conversão. O `==` só dá `True` quando os textos são idênticos: `Girassol42`, com G maiúsculo, é outra senha. O segundo `print()` fica fora do bloco e por isso aparece nas duas situações.
:::teste Senha certa
```entrada
girassol42
```
```saida
Cofre aberto!
Tentativa registrada.
```
:::teste Maiúscula no lugar errado
```entrada
Girassol42
```
```saida
Tentativa registrada.
```
:::teste Senha errada
```entrada
1234
```
```saida
Tentativa registrada.
```
:::fim

:::exercicio conserte-o-if
titulo: Conserte o if

Este programa de um jogo lê os pontos do jogador. Ele deveria mostrar `Pontuação máxima!` só quando os pontos forem exatamente 100 e, depois, mostrar sempre os pontos. Só que a parte do `if` tem três erros de escrita. Conserte.

Para a entrada `100`, a saída certa é:

```saida
Pontuação máxima!
Pontos: 100
```

Para a entrada `80`, a saída certa é:

```saida
Pontos: 80
```

:::inicial
```python
pontos = int(input("Quantos pontos você fez? "))

if pontos = 100
print("Pontuação máxima!")

print("Pontos:", pontos)
```
:::dica
Rode o programa e leia a mensagem: o primeiro erro está na linha do `if`. Para comparar, quantos sinais de igual são necessários?
:::dica
A linha do `if` precisa terminar com um símbolo que avisa que o bloco vai começar.
:::dica
Depois de consertar a linha do `if` (`==` e dois-pontos), falta o recuo de 4 espaços no `print("Pontuação máxima!")`. O último `print()` continua sem recuo.
:::solucao
```python
pontos = int(input("Quantos pontos você fez? "))

if pontos == 100:
    print("Pontuação máxima!")

print("Pontos:", pontos)
```
Eram três erros. Com um sinal só, `=` tenta guardar um valor em vez de comparar, e o certo para perguntar é `==`. Faltavam os dois-pontos no fim da linha do `if`. E o `print()` de baixo estava sem recuo, o que causaria um `IndentationError`. O último `print()` já estava certo: sem recuo, ele fica fora do bloco e mostra os pontos sempre.
:::teste Fez 100 pontos
```entrada
100
```
```saida
Pontuação máxima!
Pontos: 100
```
:::teste Fez 80 pontos
```entrada
80
```
```saida
Pontos: 80
```
:::teste Fez 101 pontos
```entrada
101
```
```saida
Pontos: 101
```
:::fim

:::exercicio desconto-no-caixa
titulo: Desconto no caixa

Uma loja dá 10% de desconto para compras de 200 reais ou mais. Leia o valor da compra (pode ter centavos) e mostre o total a pagar com duas casas decimais.

Para a entrada `200`, a saída é:

```saida
Total a pagar: R$ 180.00
```

Para a entrada `150.5`, não há desconto, e a saída é:

```saida
Total a pagar: R$ 150.50
```

:::inicial
```python
valor = float(input("Valor da compra: "))

```
:::dica
Você não precisa de dois `print()` diferentes. O `if` pode **mudar o valor da variável**, e um único `print()` no fim mostra o resultado.
:::dica
Tirar 10% é o mesmo que ficar com 90% do valor: `valor = valor * 0.9`. Essa linha fica dentro do `if valor >= 200:`.
:::dica
A última linha, fora do bloco, é `print(f"Total a pagar: R$ {valor:.2f}")`.
:::solucao
```python
valor = float(input("Valor da compra: "))

if valor >= 200:
    valor = valor * 0.9

print(f"Total a pagar: R$ {valor:.2f}")
```
O `float()` aceita valores com centavos. O bloco do `if` não mostra nada: ele troca o valor guardado na variável pelo valor com desconto, e só faz isso quando a compra é de 200 reais ou mais (com `>=`, o valor exato de 200 também ganha desconto). O `print()` do fim roda sempre e mostra o que estiver na variável naquele momento: o valor original ou o valor com desconto. O `:.2f` garante as duas casas decimais.
:::teste Exatamente 200 reais
```entrada
200
```
```saida
Total a pagar: R$ 180.00
```
:::teste Um centavo a menos, sem desconto
```entrada
199.99
```
```saida
Total a pagar: R$ 199.99
```
:::teste Compra de 150.50
```entrada
150.5
```
```saida
Total a pagar: R$ 150.50
```
:::teste Compra de 350 reais
```entrada
350
```
```saida
Total a pagar: R$ 315.00
```
:::fim

:::quiz
? Qual é o resultado de `10 >= 10`?
+ `True`
- `False`
- `10`
- Dá erro
= O operador `>=` quer dizer maior ou igual. Como 10 é igual a 10, a comparação é verdadeira.

? Qual destas linhas começa um if escrito corretamente?
- `if idade = 18:`
- `if idade == 18`
+ `if idade == 18:`
- `If idade == 18:`
= Para comparar são dois sinais de igual, a linha termina com dois-pontos e a palavra if é toda minúscula.

? A variável `nota` vale 5. Um if testa `nota >= 7`, com um print recuado embaixo dele e outro print sem recuo depois. O que aparece na tela?
- Os dois prints
- Nenhum dos dois
+ Só o print sem recuo
- Só o print recuado
= A condição é falsa, então o bloco recuado é pulado. A linha sem recuo está fora do bloco e roda sempre.

? Qual é o resultado de `"Sim" == "sim"`?
- `True`
+ `False`
- Dá erro, porque não se compara texto
= Textos só são iguais quando são idênticos. A letra maiúscula já faz os dois serem diferentes.
:::fim
