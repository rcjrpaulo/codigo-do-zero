---
titulo: "Funções: criando seus próprios comandos"
descricao: Crie suas próprias funções com def para dar nome a um bloco de código e usar quantas vezes quiser, sem repetir o mesmo trecho.
minutos: 30
status: completo
objetivos:
  - Definir uma função com def
  - Chamar a função quantas vezes precisar
  - Entender a diferença entre definir e chamar
  - Organizar o programa em funções pequenas
---

## O problema de copiar e colar

Até aqui você usou comandos que já vêm prontos no Python: `print()`, `input()`, `len()`. Cada um deles é uma **função**: um bloco de código que tem nome e que você usa escrevendo o nome com parênteses.

Nesta aula você vai criar as suas. Veja por que isso faz falta. Este programa monta o recibo de uma lanchonete:

```python
print("--------------------")
print("Lanchonete da Praça")
print("--------------------")
print("1 pastel      8.00")
print("1 caldo       6.00")
print("--------------------")
print("Total        14.00")
print("--------------------")
```

A linha de hifens foi escrita quatro vezes. Se o dono pedir para trocar os hifens por sinais de igual, você mexe em quatro lugares. E basta esquecer um para o recibo sair torto.

Com uma função, a linha de hifens é escrita **uma vez só** e ganha um nome.

## Criando uma função com def

```python
def mostrar_linha():
    print("--------------------")

mostrar_linha()
print("Lanchonete da Praça")
mostrar_linha()
```

Olhe as partes da primeira linha:

- `def` vem de *define*, "definir". É a palavra que avisa: "vou criar uma função".
- `mostrar_linha` é o nome que você escolheu. Vale a mesma regra dos nomes de variáveis: minúsculas, sem acento, palavras separadas por `_`.
- Os **parênteses** são obrigatórios, mesmo vazios.
- Os **dois-pontos** fecham a linha, como no `if` e no `for`.

As linhas recuadas embaixo formam o **corpo** da função: é o que roda quando ela for usada. O corpo pode ter quantas linhas você quiser, todas com o mesmo recuo.

> [!dica] Dê às funções nomes que comecem com um verbo: `mostrar_linha`, `calcular_total`, `ler_idade`. Assim o programa fica parecido com uma lista de tarefas.

## Definir não é executar

Aqui está a ideia mais importante da aula. Rode este exemplo:

```python
def dar_boas_vindas():
    print("Boas-vindas ao curso!")
    print("Vamos começar.")

print("Fim do programa.")
```

As duas frases de boas-vindas **não apareceram**. O `def` só ensina ao Python o que a função faz. É como anotar uma receita no caderno: anotar não é cozinhar.

Para o corpo rodar, é preciso **chamar** a função: escrever o nome dela seguido de parênteses.

```python
def dar_boas_vindas():
    print("Boas-vindas ao curso!")
    print("Vamos começar.")

dar_boas_vindas()
print("Fim do programa.")
```

Quando o Python encontra a chamada, ele pula para dentro da função, roda o corpo inteiro e depois **volta** para a linha seguinte à chamada.

## Chamar quantas vezes quiser

Uma função definida pode ser chamada várias vezes, em qualquer ponto do programa, inclusive dentro de um laço:

```python
def mostrar_aviso():
    print("Atenção: a loja fecha às 18h.")

for vez in range(3):
    mostrar_aviso()
```

O recibo do começo da aula fica assim:

```python
def mostrar_linha():
    print("--------------------")

mostrar_linha()
print("Lanchonete da Praça")
mostrar_linha()
print("1 pastel      8.00")
print("1 caldo       6.00")
mostrar_linha()
print("Total        14.00")
mostrar_linha()
```

Toque em **Editar**, troque os hifens da função por sinais de igual e rode. Uma mudança, em um lugar só, e o recibo inteiro acompanha.

## Primeiro define, depois chama

O Python lê o programa de cima para baixo. Se a chamada aparecer antes do `def`, ele ainda não conhece aquele nome:

```python erro=NameError
mostrar_linha()

def mostrar_linha():
    print("--------------------")
```

É o mesmo `NameError` de usar uma variável que ainda não foi criada. A solução também é a mesma: definir antes de usar. Por isso o costume é deixar as funções **no começo do arquivo** e o programa principal depois delas.

## Uma função pode chamar outra

Dentro do corpo de uma função cabe qualquer código, inclusive a chamada de outra função. É assim que funções pequenas viram peças de funções maiores:

```python
def mostrar_linha():
    print("====================")

def mostrar_cabecalho():
    mostrar_linha()
    print("RELATÓRIO DO DIA")
    mostrar_linha()

mostrar_cabecalho()
print("Vendas: 42")
print("Devoluções: 1")
mostrar_linha()
```

O programa principal, lá embaixo, ficou curto e fácil de ler. Quem quiser saber como é o cabeçalho olha a função. Quem não quiser, lê só o nome.

## Erros comuns

### Esquecer os parênteses na chamada

Este é traiçoeiro porque **não dá erro**. Sem os parênteses, o Python entende que você só está citando o nome da função, e não mandando rodar:

```python
def mostrar_linha():
    print("--------------------")

mostrar_linha
print("Cadê a linha?")
```

Se a sua função "não faz nada", confira se a chamada tem parênteses.

### Esquecer os dois-pontos ou os parênteses no def

```python erro=SyntaxError
def mostrar_linha()
    print("--------------------")

mostrar_linha()
```

### Esquecer o recuo do corpo

Sem recuo, o Python não sabe o que faz parte da função:

```python erro=IndentationError
def mostrar_linha():
print("--------------------")

mostrar_linha()
```

### Recuar o programa principal sem querer

Tudo o que fica recuado embaixo do `def` é corpo da função. Se o programa principal ficar recuado, ele vira parte da última função e não roda:

```python
def mostrar_linha():
    print("--------------------")

def mostrar_rodape():
    print("Volte sempre!")

    mostrar_linha()
    print("Padaria Pão Quente")
    mostrar_linha()

print("O nome da padaria não apareceu.")
```

As três linhas recuadas foram parar dentro de `mostrar_rodape`, que ninguém chamou. O programa principal precisa voltar para a margem.

## Resumo

- Uma função é um bloco de código com nome. Você cria com `def nome():` e recua o corpo.
- Definir não executa. O corpo só roda quando a função é **chamada**: `nome()`.
- A mesma função pode ser chamada quantas vezes você precisar.
- A definição precisa vir antes da primeira chamada. O costume é deixar as funções no começo do arquivo.
- Uma função pode chamar outra.
- Sem parênteses, a chamada não acontece, e o Python não avisa.

:::exercicio linha-separadora
titulo: Linha separadora

Crie uma função chamada `mostrar_linha`, sem nada dentro dos parênteses, que mostra uma linha com **20 hifens**. Depois use a função para o programa mostrar exatamente isto:

```saida
--------------------
Padaria Pão Quente
--------------------
```

O último teste confere se existe no seu código uma função com o nome `mostrar_linha`.

:::inicial
```python
# Defina a função mostrar_linha aqui


# Programa principal
print("Padaria Pão Quente")
```
:::dica
A definição tem duas linhas: `def mostrar_linha():` e, recuado embaixo, um `print()` com os 20 hifens. Para não contar errado, você pode escrever `print("-" * 20)`.
:::dica
No programa principal, chame `mostrar_linha()` uma vez antes e uma vez depois do `print()` do nome da padaria. As chamadas ficam encostadas na margem, com parênteses.
:::solucao
```python
def mostrar_linha():
    print("-" * 20)


# Programa principal
mostrar_linha()
print("Padaria Pão Quente")
mostrar_linha()
```
A função foi definida no começo, antes de ser usada. O corpo dela tem uma linha só: `"-" * 20` repete o hífen 20 vezes, o que evita erro de contagem. No programa principal, as duas chamadas ficam na margem e têm parênteses. Se um dia a linha precisar de 30 hifens, a mudança é feita em um único lugar.
:::teste Mostra o nome entre duas linhas
```saida
--------------------
Padaria Pão Quente
--------------------
```
:::teste A função mostrar_linha existe
```chamada
callable(mostrar_linha)
```
```esperado
True
```
:::fim

:::exercicio cabecalho-do-boletim
titulo: Cabeçalho do boletim

Crie duas funções:

- `mostrar_linha`, que mostra uma linha com **30 sinais de igual**;
- `mostrar_cabecalho`, que chama `mostrar_linha`, mostra o texto `BOLETIM ESCOLAR` e chama `mostrar_linha` de novo.

O programa principal já está escrito e usa as duas. A saída precisa ser:

```saida
==============================
BOLETIM ESCOLAR
==============================
Aluna: Marina
Média: 8.5
==============================
```

:::inicial
```python
# Defina aqui as funções mostrar_linha e mostrar_cabecalho


# Programa principal (não precisa mudar)
mostrar_cabecalho()
print("Aluna: Marina")
print("Média: 8.5")
mostrar_linha()
```
:::dica
Comece por `mostrar_linha`: um `def` com um `print("=" * 30)` recuado embaixo.
:::dica
O corpo de `mostrar_cabecalho` tem três linhas recuadas: uma chamada `mostrar_linha()`, um `print("BOLETIM ESCOLAR")` e outra chamada `mostrar_linha()`.
:::dica
As duas definições ficam acima do programa principal. Entre uma função e outra, volte para a margem.
:::solucao
```python
def mostrar_linha():
    print("=" * 30)


def mostrar_cabecalho():
    mostrar_linha()
    print("BOLETIM ESCOLAR")
    mostrar_linha()


# Programa principal (não precisa mudar)
mostrar_cabecalho()
print("Aluna: Marina")
print("Média: 8.5")
mostrar_linha()
```
`mostrar_cabecalho` não repete o `print()` dos sinais de igual: ela chama `mostrar_linha`, que já sabe fazer isso. Quando o programa principal chama `mostrar_cabecalho()`, o Python entra nela, que por sua vez entra em `mostrar_linha` duas vezes, e só depois volta para o `print()` do nome da aluna. A mesma `mostrar_linha` é reaproveitada no fim do boletim.
:::teste Boletim completo
```saida
==============================
BOLETIM ESCOLAR
==============================
Aluna: Marina
Média: 8.5
==============================
```
:::teste A função mostrar_linha existe
```chamada
callable(mostrar_linha)
```
```esperado
True
```
:::teste A função mostrar_cabecalho existe
```chamada
callable(mostrar_cabecalho)
```
```esperado
True
```
:::fim

:::exercicio treino-sem-repeticao
titulo: Treino sem repetição

O programa abaixo mostra um treino de três séries, e as mesmas três linhas foram copiadas e coladas em cada série. Reescreva assim:

1. Crie a função `mostrar_serie`, que mostra as três linhas que se repetem.
2. Leia a quantidade de séries (um número inteiro).
3. Para cada série, mostre `Série` e o número dela, e chame a função.

Para a entrada `2`, a saída é:

```saida
Série 1
10 agachamentos
10 flexões
Descanse 30 segundos
Série 2
10 agachamentos
10 flexões
Descanse 30 segundos
```

:::inicial
```python
print("Série 1")
print("10 agachamentos")
print("10 flexões")
print("Descanse 30 segundos")
print("Série 2")
print("10 agachamentos")
print("10 flexões")
print("Descanse 30 segundos")
print("Série 3")
print("10 agachamentos")
print("10 flexões")
print("Descanse 30 segundos")
```
:::dica
As linhas dos agachamentos, das flexões e do descanso vão para dentro de `def mostrar_serie():`, recuadas. A linha `Série 1` fica de fora, porque o número muda a cada vez.
:::dica
Leia a quantidade com `int(input(...))` e use um `for numero in range(1, quantidade + 1):`. Lembre que o fim do `range` não entra, por isso o `+ 1`.
:::dica
Dentro do laço são duas linhas: `print(f"Série {numero}")` e a chamada `mostrar_serie()`.
:::solucao
```python
def mostrar_serie():
    print("10 agachamentos")
    print("10 flexões")
    print("Descanse 30 segundos")


quantidade = int(input("Quantas séries? "))

for numero in range(1, quantidade + 1):
    print(f"Série {numero}")
    mostrar_serie()
```
As doze linhas viraram oito, e agora o programa serve para qualquer quantidade de séries. O que era igual em todas as séries foi para a função. O que mudava (o número da série) ficou no laço. Se o treino passar a ter 15 flexões, você troca um número em um lugar só. Essa é a pergunta para se fazer sempre que aparecer código copiado: o que se repete igual, e o que muda?
:::teste Duas séries
```entrada
2
```
```saida
Série 1
10 agachamentos
10 flexões
Descanse 30 segundos
Série 2
10 agachamentos
10 flexões
Descanse 30 segundos
```
:::teste Uma série
```entrada
1
```
```saida
Série 1
10 agachamentos
10 flexões
Descanse 30 segundos
```
:::teste A função mostrar_serie existe
```entrada
1
```
```chamada
callable(mostrar_serie)
```
```esperado
True
```
:::fim

:::exercicio caixa-eletronico-fora-de-ordem
titulo: Conserte o caixa eletrônico

Este programa deveria mostrar as opções de um caixa eletrônico duas vezes, mas tem dois problemas: um faz o programa parar com erro, o outro faz as opções não aparecerem na segunda vez. Conserte os dois.

A saída certa é:

```saida
Caixa eletrônico
1 - Saldo
2 - Saque
3 - Sair
Opção inválida. Veja de novo:
1 - Saldo
2 - Saque
3 - Sair
```

:::inicial
```python
print("Caixa eletrônico")
mostrar_opcoes()

def mostrar_opcoes():
    print("1 - Saldo")
    print("2 - Saque")
    print("3 - Sair")

print("Opção inválida. Veja de novo:")
mostrar_opcoes
```
:::dica
Rode o programa e leia a mensagem: `NameError` na linha 2. O Python lê de cima para baixo. Na linha 2 ele já conhece `mostrar_opcoes`?
:::dica
Leve o `def` inteiro (as quatro linhas) para o começo do programa, antes do primeiro `print()`.
:::dica
Depois disso o erro some, mas as opções aparecem só uma vez. Compare as duas chamadas: em uma delas faltam os parênteses.
:::solucao
```python
def mostrar_opcoes():
    print("1 - Saldo")
    print("2 - Saque")
    print("3 - Sair")

print("Caixa eletrônico")
mostrar_opcoes()

print("Opção inválida. Veja de novo:")
mostrar_opcoes()
```
O primeiro problema era a ordem: a função era chamada na linha 2 e só definida depois, e por isso o `NameError`. Com o `def` no começo, o Python já conhece o nome quando chega à chamada. O segundo problema não dava mensagem nenhuma: a última linha tinha `mostrar_opcoes` sem parênteses, e isso só cita o nome da função, sem rodar o corpo. Erros que não dão mensagem são os mais difíceis de achar. Aqui, a pista era a saída incompleta.
:::teste Mostra as opções duas vezes
```saida
Caixa eletrônico
1 - Saldo
2 - Saque
3 - Sair
Opção inválida. Veja de novo:
1 - Saldo
2 - Saque
3 - Sair
```
:::fim

:::quiz
? O que acontece quando o Python passa por um `def`?
- O corpo da função roda na hora
+ A função é criada e guardada, mas o corpo ainda não roda
- O programa para e espera uma entrada
= O def só define. O corpo roda quando a função é chamada, com o nome seguido de parênteses.

? Como se chama a função criada com `def avisar():`?
- `def avisar()`
- `avisar`
+ `avisar()`
- `chamar avisar`
= A chamada é o nome da função com parênteses. Sem os parênteses, nada roda e o Python não reclama.

? Um programa chama `mostrar_menu()` na linha 1 e só define a função na linha 3. O que acontece?
- Funciona, porque o Python procura a função no arquivo inteiro
+ Dá `NameError`, porque na linha 1 a função ainda não existe
- O menu aparece duas vezes
= O Python lê de cima para baixo. A definição precisa ter passado antes da primeira chamada.

? Qual é a maior vantagem de colocar um trecho repetido dentro de uma função?
- O programa passa a rodar sem precisar de recuo
- O Python deixa de mostrar erros naquele trecho
+ O trecho fica escrito em um lugar só, fácil de usar de novo e de mudar
= Uma função dá nome ao trecho. Para repetir, basta chamar. Para mudar, basta mexer em um lugar.
:::fim
