---
titulo: "try e except: tratando erros"
descricao: Evite que o programa quebre na frente do usuário. Use try e except para tratar erros como ValueError e ZeroDivisionError e dar uma resposta amigável.
minutos: 30
status: completo
objetivos:
  - Entender o que é uma exceção
  - Tratar erros com try e except
  - Capturar tipos específicos de erro
  - Usar else e finally
---

## Quando o erro não é culpa do código

Este programa está certo. Mesmo assim, ele quebra se a pessoa digitar a idade por extenso:

```python erro=ValueError entradas=vinte
idade = int(input("Qual é a sua idade? "))
print(f"No ano que vem você terá {idade + 1} anos.")
```

Você já conhece esse `ValueError`: o `int()` não consegue transformar `vinte` em número. O programa para na hora e mostra uma mensagem técnica, em inglês, para alguém que só errou a digitação.

Um erro que acontece **enquanto o programa roda** se chama **exceção**. Algumas exceções vêm de defeitos no código, e essas você conserta. Outras vêm de situações que o código não controla: o que a pessoa digita, um arquivo que não existe, uma divisão em que o divisor chegou zerado. Para essas, o Python deixa você **combinar antes** o que fazer.

## try e except

```python entradas=vinte
try:
    idade = int(input("Qual é a sua idade? "))
    print(f"No ano que vem você terá {idade + 1} anos.")
except ValueError:
    print("Não entendi. Digite a idade usando só números.")

print("Obrigado por usar o programa.")
```

Leia assim: "**tente** rodar este bloco. **Se der** `ValueError`, faça isto no lugar".

- `try:` abre o bloco que pode dar problema.
- `except ValueError:` abre o bloco que só roda se aquele erro acontecer dentro do `try`.
- Os dois terminam com dois-pontos e ficam alinhados. Os blocos de baixo são recuados, como no `if` e no `else`.

Quando tudo dá certo, o bloco do `except` é ignorado:

```python entradas=20
try:
    idade = int(input("Qual é a sua idade? "))
    print(f"No ano que vem você terá {idade + 1} anos.")
except ValueError:
    print("Não entendi. Digite a idade usando só números.")

print("Obrigado por usar o programa.")
```

## O caminho que o programa faz

Vale entender a ordem exata. Quando uma linha do `try` dá erro:

1. O Python **abandona o resto** do bloco `try`. As linhas de baixo, dentro dele, não rodam.
2. Ele pula para o `except` do tipo certo e roda aquele bloco.
3. O programa **continua** normalmente depois do `try`/`except`. Ele não para.

```python
try:
    print("Antes da conta")
    resultado = 10 / 0
    print("Esta linha é pulada")
except ZeroDivisionError:
    print("Não dá para dividir por zero")

print("O programa seguiu em frente")
```

## Um except para cada tipo de erro

Um mesmo `try` pode ter vários `except`, um para cada tipo de erro, cada um com a sua resposta. O Python usa o primeiro que combinar com o erro que aconteceu.

```python entradas=50|0
try:
    total = float(input("Valor da conta: "))
    pessoas = int(input("Número de pessoas: "))
    print(f"Cada um paga R$ {total / pessoas:.2f}")
except ValueError:
    print("Digite apenas números.")
except ZeroDivisionError:
    print("O número de pessoas não pode ser zero.")
```

Toque em **Editar** e teste três situações no campo **Entradas**: `50` e `0`, depois `50` e `abc`, depois `50` e `4`.

## Por que não usar o except vazio

Dá para escrever `except:` sem dizer o tipo. Ele captura **qualquer** erro, e por isso mesmo é uma armadilha. Veja este programa, em que a pessoa digitou certo:

```python entradas=5
try:
    quantidade = int(input("Quantidade: "))
    total = quantidade * preco
    print(f"Total: {total}")
except:
    print("Digite um número inteiro.")
```

A pessoa digitou `5` e levou uma bronca injusta. O problema verdadeiro é um defeito do código: a variável `preco` nunca foi criada. O `except` vazio engoliu o `NameError` e mostrou uma mensagem que não tem nada a ver.

Com o tipo certo no `except`, o defeito aparece, e você consegue consertar:

```python erro=NameError entradas=5
try:
    quantidade = int(input("Quantidade: "))
    total = quantidade * preco
    print(f"Total: {total}")
except ValueError:
    print("Digite um número inteiro.")
```

> [!atencao] Capture só os erros que você **espera** e sabe como responder. Os outros devem aparecer, porque são avisos de que há algo para consertar.

## Guardando a mensagem do erro

Com `as`, a exceção é guardada em uma variável, e você pode mostrar a mensagem original. Ela vem em inglês e serve mais para quem programa do que para quem usa:

```python
try:
    numero = int("12a")
except ValueError as erro:
    print("Não foi possível converter.")
    print(f"Detalhe técnico: {erro}")
```

## else e finally

O `try` aceita mais dois blocos, os dois opcionais:

- `else:` roda só quando o `try` terminou **sem erro**.
- `finally:` roda **sempre**, com erro ou sem erro. Serve para o que precisa acontecer de qualquer jeito.

```python entradas=8
try:
    nota = float(input("Nota: "))
except ValueError:
    print("Isso não é uma nota.")
else:
    print(f"Nota registrada: {nota}")
finally:
    print("Fim do registro.")
```

O `else` ajuda a deixar dentro do `try` só a linha que pode falhar. O resto, que depende de ter dado certo, vai para o `else`.

## try dentro de funções

Uma função pode tratar o erro e devolver um valor combinado para dizer "não deu". O `None` é muito usado para isso:

```python
def converter_idade(texto):
    try:
        return int(texto)
    except ValueError:
        return None

print(converter_idade("42"))
print(converter_idade("quarenta e dois"))
```

Quem chama testa o resultado com `if idade is None:` e decide o que fazer. O `is None` é o jeito recomendado de perguntar se um valor é `None`.

## Erros comuns

### Colocar o programa inteiro dentro do try

Quanto mais linhas dentro do `try`, mais difícil saber qual delas falhou e maior a chance de esconder um defeito. Proteja só o trecho que pode dar o erro esperado.

### Usar depois uma variável que não chegou a ser criada

Se o erro acontece antes de a variável receber valor, ela não existe. O programa continua depois do `except` e quebra mais adiante:

```python erro=NameError entradas=abc
try:
    numero = int(input("Número: "))
except ValueError:
    print("Entrada inválida.")

print(f"O dobro é {numero * 2}")
```

O conserto é colocar a linha que usa o número dentro do `try` (ou no `else`), ou pedir o número de novo até ele ser válido. Essa segunda saída é o assunto da próxima aula.

### Errar o nome do tipo

O nome precisa ser exato, com as maiúsculas: `ValueError`, `ZeroDivisionError`, `IndexError`, `KeyError`. O nome do erro é sempre a primeira palavra da última linha da mensagem. Na dúvida, provoque o erro de propósito e leia. As páginas de [erros do Python](/erros-do-python/) explicam cada um.

## Resumo

- Exceção é um erro que acontece enquanto o programa roda.
- `try:` protege um bloco. `except TipoDoErro:` diz o que fazer se aquele erro acontecer ali.
- Quando dá erro, o resto do `try` é pulado, o `except` roda e o programa continua.
- Use um `except` para cada tipo de erro esperado. Evite o `except:` vazio, que esconde defeitos.
- `except ValueError as erro` guarda a mensagem original.
- `else` roda quando não houve erro. `finally` roda sempre.

:::exercicio dobro-ou-aviso
titulo: O dobro ou um aviso

Leia um valor digitado. Se ele for um número inteiro, mostre o dobro. Se não for, mostre um aviso, sem deixar o programa quebrar.

Para a entrada `21`, a saída é:

```saida
O dobro é 42
```

Para a entrada `abc`, a saída é:

```saida
Isso não é um número inteiro.
```

:::inicial
```python
numero = int(input("Digite um número inteiro: "))
print(f"O dobro é {numero * 2}")
```
:::dica
As duas linhas vão para dentro de um `try:`, recuadas. A conversão com `int()` é a que pode falhar.
:::dica
Depois do bloco, alinhado com o `try`, escreva `except ValueError:` e, recuado embaixo, o `print()` do aviso.
:::solucao
```python
try:
    numero = int(input("Digite um número inteiro: "))
    print(f"O dobro é {numero * 2}")
except ValueError:
    print("Isso não é um número inteiro.")
```
A linha do `print()` do dobro fica dentro do `try` porque ela depende de `numero` existir. Se o `int()` falhar, o Python pula essa linha e vai direto para o `except`. Um valor como `3.5` também cai no aviso: para o `int()`, um texto com ponto não é um número inteiro. O `except` diz `ValueError` porque esse é o único erro que esperamos aqui.
:::teste Número 21
```entrada
21
```
```saida
O dobro é 42
```
:::teste Texto no lugar do número
```entrada
abc
```
```saida
Isso não é um número inteiro.
```
:::teste Número com casa decimal
```entrada
3.5
```
```saida
Isso não é um número inteiro.
```
:::teste Número negativo
```entrada
-4
```
```saida
O dobro é -8
```
:::fim

:::exercicio divisao-segura
titulo: Divisão segura

Leia dois números inteiros, um em cada linha, e mostre o resultado da divisão do primeiro pelo segundo, com duas casas decimais. Trate os dois problemas possíveis, cada um com a sua mensagem.

Para as entradas `10` e `4`:

```saida
Resultado: 2.50
```

Para as entradas `10` e `0`:

```saida
Não é possível dividir por zero.
```

Para as entradas `dez` e `2`:

```saida
Digite apenas números inteiros.
```

:::inicial
```python
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))
print(f"Resultado: {a / b:.2f}")
```
:::dica
Coloque as três linhas dentro de um `try:`. São dois erros possíveis, de tipos diferentes: um na conversão, outro na conta.
:::dica
Um mesmo `try` aceita dois `except`, um embaixo do outro: `except ValueError:` com uma mensagem e `except ZeroDivisionError:` com a outra.
:::solucao
```python
try:
    a = int(input("Primeiro número: "))
    b = int(input("Segundo número: "))
    print(f"Resultado: {a / b:.2f}")
except ValueError:
    print("Digite apenas números inteiros.")
except ZeroDivisionError:
    print("Não é possível dividir por zero.")
```
Cada `except` responde a um tipo de erro. Se um dos `int()` falhar, o Python levanta `ValueError`. Se as duas conversões derem certo e o divisor for zero, a conta `a / b` levanta `ZeroDivisionError`. Só um dos blocos roda, o do erro que aconteceu. Com mensagens separadas, a pessoa sabe exatamente o que corrigir.
:::teste Divisão comum
```entrada
10
4
```
```saida
Resultado: 2.50
```
:::teste Divisão por zero
```entrada
10
0
```
```saida
Não é possível dividir por zero.
```
:::teste Primeiro valor não é número
```entrada
dez
2
```
```saida
Digite apenas números inteiros.
```
:::teste Segundo valor não é número
```entrada
7
x
```
```saida
Digite apenas números inteiros.
```
:::teste Resultado negativo
```entrada
-9
2
```
```saida
Resultado: -4.50
```
:::fim

:::exercicio converter-ou-none
titulo: Converter sem quebrar

Crie a função `converter`, que recebe um texto e devolve o número correspondente como `float`. Se o texto não puder ser convertido, a função devolve `None`, sem dar erro.

- `converter("3.5")` devolve `3.5`
- `converter("10")` devolve `10.0`
- `converter("abc")` devolve `None`
- `converter("1,5")` devolve `None`, porque o Python escreve decimais com ponto, não com vírgula

:::inicial
```python
def converter(texto):
    return float(texto)
```
:::dica
Dentro da função, coloque o `return float(texto)` em um `try:`.
:::dica
No `except ValueError:`, devolva `None` com `return None`.
:::solucao
```python
def converter(texto):
    try:
        return float(texto)
    except ValueError:
        return None
```
Se a conversão funciona, o primeiro `return` devolve o número e a função acaba. Se o `float()` falha, o `ValueError` é capturado e a função devolve `None`, o valor combinado para "não deu". Quem chama pode testar com `if valor is None:`. O caso de `"1,5"` merece atenção em programas feitos para o Brasil: a vírgula decimal não é aceita, e é comum trocar a vírgula por ponto com `texto.replace(",", ".")` antes de converter.
:::teste Número com casa decimal
```chamada
converter("3.5")
```
```esperado
3.5
```
:::teste Número inteiro vira float
```chamada
converter("10")
```
```esperado
10.0
```
:::teste Texto que não é número
```chamada
converter("abc")
```
```esperado
None
```
:::teste Vírgula e texto vazio
```chamada
[converter("1,5"), converter("")]
```
```esperado
[None, None]
```
:::fim

:::exercicio fruta-da-posicao
titulo: A fruta da posição

O programa tem uma lista de frutas e pergunta a posição que a pessoa quer ver (lembre: a primeira posição é a 0). Trate os dois erros possíveis.

Para a entrada `2`:

```saida
Fruta: uva
```

Para a entrada `9`, uma posição que não existe:

```saida
Essa posição não existe na lista.
```

Para a entrada `dois`:

```saida
Digite a posição usando números.
```

:::inicial
```python
frutas = ["banana", "maçã", "uva", "manga"]

posicao = int(input("Posição: "))
print(f"Fruta: {frutas[posicao]}")
```
:::dica
Rode o código inicial com a entrada `9` e veja o nome do erro na última linha da mensagem: `IndexError`. É esse o tipo que vai no `except`.
:::dica
As duas últimas linhas vão para dentro de um `try:`. Depois vêm dois `except`: `ValueError` para a conversão e `IndexError` para a posição que não existe.
:::solucao
```python
frutas = ["banana", "maçã", "uva", "manga"]

try:
    posicao = int(input("Posição: "))
    print(f"Fruta: {frutas[posicao]}")
except ValueError:
    print("Digite a posição usando números.")
except IndexError:
    print("Essa posição não existe na lista.")
```
A lista fica fora do `try`, porque criar a lista não pode falhar. O `int()` levanta `ValueError` quando recebe um texto como `dois`, e `frutas[posicao]` levanta `IndexError` quando a posição passa do fim da lista. Um detalhe: posições negativas, como `-1`, são válidas no Python e contam a partir do fim, então `-1` mostra `manga` sem erro nenhum.
:::teste Posição 2
```entrada
2
```
```saida
Fruta: uva
```
:::teste Primeira posição
```entrada
0
```
```saida
Fruta: banana
```
:::teste Posição que não existe
```entrada
9
```
```saida
Essa posição não existe na lista.
```
:::teste Posição escrita por extenso
```entrada
dois
```
```saida
Digite a posição usando números.
```
:::fim

:::quiz
? Uma linha no meio do bloco `try` dá erro. O que acontece com as linhas seguintes, dentro do mesmo `try`?
- Rodam normalmente
+ São puladas, e o Python vai para o `except`
- Rodam depois do `except`
= No momento do erro, o resto do try é abandonado. O programa segue pelo except e depois continua.

? Por que `except:` sem o tipo do erro é uma má ideia?
- Porque dá erro de escrita
- Porque deixa o programa mais lento
+ Porque captura qualquer erro, inclusive defeitos do código que deveriam aparecer
= O except vazio esconde erros que você não esperava, como um nome de variável digitado errado.

? Quando roda o bloco `finally`?
- Só quando acontece um erro
- Só quando não acontece erro
+ Sempre, com erro ou sem erro
= O finally é para o que precisa acontecer de qualquer jeito. Quem roda só sem erro é o else.

? Qual erro o `except` precisa capturar em `int("doze")`?
- `TypeError`
+ `ValueError`
- `NameError`
- `ZeroDivisionError`
= O valor tem o tipo certo (é um texto), mas o conteúdo não serve para virar número: isso é ValueError.
:::fim
