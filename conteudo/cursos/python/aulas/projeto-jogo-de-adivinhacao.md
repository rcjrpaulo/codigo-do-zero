---
titulo: "Projeto: jogo de adivinhação"
descricao: Construa um jogo de adivinhação completo em Python, passo a passo, juntando sorteio, laços, condições, validação de entrada e funções.
minutos: 45
status: completo
objetivos:
  - Planejar um programa completo em etapas
  - Usar random, while e if juntos
  - Validar a entrada do jogador
  - Organizar o jogo em funções
---

## O que você vai construir

Chegou a hora de juntar as peças. Neste projeto você constrói um jogo completo: o computador sorteia um número de 1 a 100, e o jogador tenta adivinhar. A cada palpite, o jogo responde se o número secreto é maior ou menor. Uma partida fica assim:

```
Seu palpite (1 a 100): 50
O número secreto é maior.
Seu palpite (1 a 100): 75
O número secreto é menor.
Seu palpite (1 a 100): sessenta
Digite um número inteiro.
Seu palpite (1 a 100): 62
Acertou!
Tentativas usadas: 3
```

Você não vai escrever tudo de uma vez. Ninguém escreve. O projeto está dividido em **quatro etapas**, e cada etapa é um exercício com correção. No fim da quarta, o jogo está pronto.

## Antes do código, a lista do que o jogo faz

Programas maiores começam no papel. Escreva em português o que o programa precisa fazer. Essa lista se chama **requisitos**:

1. Sortear um número secreto de 1 a 100.
2. Ler o palpite do jogador.
3. Responder se o secreto é maior, menor, ou se o jogador acertou.
4. Repetir até o jogador acertar, contando as tentativas.
5. Limitar a 7 tentativas. Se acabarem, revelar o número.
6. Não quebrar se o jogador digitar algo que não é um número de 1 a 100.

Agora a ordem de construção. A regra é: **primeiro a versão mais simples que funciona, depois uma melhoria por vez**. Cada versão roda e pode ser testada.

| Etapa | O que entra | O que você usa |
|---|---|---|
| 1 | Comparar um palpite com o secreto | função, `if`, `return` |
| 2 | Sortear e repetir até acertar | `random`, `while`, contador |
| 3 | Limite de 7 tentativas | condição com `and` |
| 4 | Validação do palpite e jogo em funções | `try` e `except`, funções |

## O sorteio

A única peça que ainda não apareceu em um programa seu é o sorteio do número, com o `random.randint()` da aula de módulos:

```python
import random

secreto = random.randint(1, 100)
print(f"Espiando: o número secreto desta vez é {secreto}.")
```

Rode algumas vezes. No jogo de verdade, claro, o número não é mostrado.

## Como testar um jogo com sorteio

Um programa que muda a cada execução é difícil de testar. Dois truques resolvem.

**Enquanto você desenvolve**, troque o sorteio por um número fixo. Com o secreto conhecido, você sabe o que o jogo deveria responder a cada palpite:

```python estatico
secreto = 37  # provisório: depois volta para random.randint(1, 100)
```

**Na correção**, o site fixa a semente do sorteio antes de cada teste. Assim o `random.randint(1, 100)` do seu programa sorteia sempre o mesmo número naquele teste, e a saída esperada pode ser conferida. Para isso funcionar, o seu programa precisa chamar `random.randint(1, 100)` **uma única vez**, e não pode chamar `random.seed()`.

## Jogando aqui no site e no computador

Aqui no site, o programa não para para esperar você digitar: as respostas saem do campo **Entradas**, uma por linha. Para jogar, escreva vários palpites de uma vez e toque em **Rodar**. Se os palpites acabarem antes do fim do jogo, aparece um `EOFError`. Não é defeito do seu programa: só faltaram entradas.

No computador, com o Python instalado, o jogo funciona como um jogo: pergunta, espera, responde. Quando terminar o projeto, vale copiar o código e jogar lá. O guia [Como instalar o Python](/guias/como-instalar-o-python/) mostra o caminho.

## Depois de terminar

Quando o jogo estiver pronto, ele é seu. Algumas ideias para continuar, em ordem de dificuldade:

- Perguntar no fim se o jogador quer jogar de novo.
- Oferecer níveis: fácil (1 a 50), normal (1 a 100) e difícil (1 a 1000).
- Avisar quando o palpite está muito perto ("está quente!"), com diferença de até 5.
- Guardar em um arquivo o recorde, ou seja, o menor número de tentativas.
- Inverter os papéis: você pensa em um número e o computador tenta adivinhar.

Uma curiosidade sobre o limite: 7 tentativas não foram escolhidas por acaso. Chutando sempre o número do meio do intervalo que sobrou (50, depois 25 ou 75, e assim por diante), cada resposta elimina metade das possibilidades, e 7 palpites bastam para qualquer número de 1 a 100.

## Resumo

- Um projeto começa pela lista de requisitos, em português.
- Construa em etapas: a versão mais simples que funciona, depois uma melhoria por vez.
- Para testar programas com sorteio, fixe o número secreto enquanto desenvolve.
- Uma função para cada tarefa: comparar, ler o palpite, jogar.
- No site, as entradas são escritas antes. No computador, o programa espera o jogador.

:::exercicio etapa-1-comparar
titulo: "Etapa 1: comparar o palpite"

Comece pelo coração do jogo. Crie a função `comparar`, que recebe o número secreto e o palpite, nessa ordem, e **devolve** um destes três textos:

- `"O número secreto é maior."` quando o palpite é menor que o secreto;
- `"O número secreto é menor."` quando o palpite é maior que o secreto;
- `"Acertou!"` quando os dois são iguais.

Exemplo: `comparar(37, 20)` devolve `"O número secreto é maior."`.

:::inicial
```python
def comparar(secreto, palpite):
    pass
```
:::dica
São três casos, então um `if`, um `elif` e um `else`. Compare `palpite` com `secreto`.
:::dica
Cuidado com a direção: se o palpite é **menor** que o secreto, a dica para o jogador é que o secreto é **maior**. Cada caso termina com um `return` com o texto exato, incluindo o ponto final ou a exclamação.
:::solucao
```python
def comparar(secreto, palpite):
    if palpite < secreto:
        return "O número secreto é maior."
    elif palpite > secreto:
        return "O número secreto é menor."
    else:
        return "Acertou!"
```
A função responde uma pergunta só e não usa `input()` nem `print()`: recebe os dois números e devolve o texto. Por isso ela é fácil de testar com qualquer par de valores, sem sorteio e sem digitação. A parte que mais confunde é a direção da dica: o texto fala do número secreto, e não do palpite. Se o palpite foi 20 e o secreto é 37, o secreto é maior.
:::teste Palpite baixo
```chamada
comparar(37, 20)
```
```esperado
"O número secreto é maior."
```
:::teste Palpite alto
```chamada
comparar(37, 90)
```
```esperado
"O número secreto é menor."
```
:::teste Palpite certo
```chamada
comparar(37, 37)
```
```esperado
"Acertou!"
```
:::teste Palpites vizinhos do secreto
```chamada
[comparar(100, 99), comparar(1, 2)]
```
```esperado
["O número secreto é maior.", "O número secreto é menor."]
```
:::fim

:::exercicio etapa-2-repetir-ate-acertar
titulo: "Etapa 2: repetir até acertar"

Agora o jogo ganha o sorteio e o laço. O código inicial já tem a função `comparar` pronta, o sorteio e um palpite só. Mude o programa para:

1. repetir a leitura do palpite até o jogador acertar;
2. mostrar a resposta de `comparar` depois de cada palpite;
3. contar os palpites e, no fim, mostrar `Tentativas usadas:` e a quantidade.

Em um teste em que o número sorteado é 82, com as entradas `50`, `90` e `82`, a saída é:

```saida
O número secreto é maior.
O número secreto é menor.
Acertou!
Tentativas usadas: 3
```

Mantenha o sorteio como está: `random.randint(1, 100)`, uma única vez.

:::inicial
```python
import random


def comparar(secreto, palpite):
    if palpite < secreto:
        return "O número secreto é maior."
    elif palpite > secreto:
        return "O número secreto é menor."
    else:
        return "Acertou!"


secreto = random.randint(1, 100)
tentativas = 0

# Por enquanto o jogo lê um palpite só. Transforme em um laço.
palpite = int(input("Seu palpite (1 a 100): "))
print(comparar(secreto, palpite))
```
:::dica
Crie uma variável `acertou = False` antes do laço e use `while not acertou:`. As duas linhas do palpite vão para dentro do laço, recuadas.
:::dica
Dentro do laço, depois de ler o palpite, some 1 em `tentativas`. No fim da volta, `if palpite == secreto:` troca `acertou` para `True`, e o laço termina.
:::dica
O `print(f"Tentativas usadas: {tentativas}")` fica depois do laço, na margem.
:::solucao
```python
import random


def comparar(secreto, palpite):
    if palpite < secreto:
        return "O número secreto é maior."
    elif palpite > secreto:
        return "O número secreto é menor."
    else:
        return "Acertou!"


secreto = random.randint(1, 100)
tentativas = 0
acertou = False

while not acertou:
    palpite = int(input("Seu palpite (1 a 100): "))
    tentativas = tentativas + 1
    print(comparar(secreto, palpite))
    if palpite == secreto:
        acertou = True

print(f"Tentativas usadas: {tentativas}")
```
O sorteio fica **fora** do laço: o número é escolhido uma vez e vale pela partida inteira. Se ficasse dentro, o secreto mudaria a cada palpite, e o jogo seria impossível. A variável `acertou` funciona como uma bandeira: começa abaixada, e o laço continua enquanto ela não sobe. O contador `tentativas` cresce a cada palpite lido, inclusive o certo. Um laço `while True` com `break` no acerto também resolveria. A bandeira foi escolhida porque vai facilitar a próxima etapa.
:::teste Número 82, acerto no terceiro palpite
semente: 42
```entrada
50
90
82
```
```saida
O número secreto é maior.
O número secreto é menor.
Acertou!
Tentativas usadas: 3
```
:::teste Número 42, acerto de primeira
semente: 7
```entrada
42
```
```saida
Acertou!
Tentativas usadas: 1
```
:::teste Número 74, cinco palpites
semente: 10
```entrada
10
80
70
75
74
```
```saida
O número secreto é maior.
O número secreto é menor.
O número secreto é maior.
O número secreto é menor.
Acertou!
Tentativas usadas: 5
```
:::fim

:::exercicio etapa-3-limite-de-tentativas
titulo: "Etapa 3: limite de tentativas"

Um jogo sem risco perde a graça. Agora o jogador tem no máximo **7 tentativas**. O código inicial é a solução da etapa anterior, com a constante `LIMITE` já criada. Mude o programa para:

1. o laço parar quando o jogador acertar **ou** quando as tentativas chegarem ao limite;
2. no fim, mostrar `Tentativas usadas:` e a quantidade se ele acertou, ou `Fim de jogo. O número era` e o número secreto se as tentativas acabaram.

Em um teste em que o número sorteado é 80 e o jogador erra os 7 palpites, as últimas linhas da saída são:

```saida
O número secreto é maior.
Fim de jogo. O número era 80.
```

Acertar no sétimo palpite ainda conta como vitória.

:::inicial
```python
import random

LIMITE = 7


def comparar(secreto, palpite):
    if palpite < secreto:
        return "O número secreto é maior."
    elif palpite > secreto:
        return "O número secreto é menor."
    else:
        return "Acertou!"


secreto = random.randint(1, 100)
tentativas = 0
acertou = False

while not acertou:
    palpite = int(input("Seu palpite (1 a 100): "))
    tentativas = tentativas + 1
    print(comparar(secreto, palpite))
    if palpite == secreto:
        acertou = True

print(f"Tentativas usadas: {tentativas}")
```
:::dica
O laço agora depende de duas coisas ao mesmo tempo: o jogador ainda não acertou **e** ainda há tentativas. Junte as duas com `and`: `while not acertou and tentativas < LIMITE:`.
:::dica
Depois do laço, o programa não sabe por qual motivo ele terminou. A bandeira `acertou` responde: use `if acertou:` para a mensagem de vitória e `else:` para a de fim de jogo.
:::dica
A mensagem de derrota é `print(f"Fim de jogo. O número era {secreto}.")`, com ponto final depois do número.
:::solucao
```python
import random

LIMITE = 7


def comparar(secreto, palpite):
    if palpite < secreto:
        return "O número secreto é maior."
    elif palpite > secreto:
        return "O número secreto é menor."
    else:
        return "Acertou!"


secreto = random.randint(1, 100)
tentativas = 0
acertou = False

while not acertou and tentativas < LIMITE:
    palpite = int(input("Seu palpite (1 a 100): "))
    tentativas = tentativas + 1
    print(comparar(secreto, palpite))
    if palpite == secreto:
        acertou = True

if acertou:
    print(f"Tentativas usadas: {tentativas}")
else:
    print(f"Fim de jogo. O número era {secreto}.")
```
A condição do laço ganhou uma segunda parte. Com `and`, o laço só continua se as duas coisas forem verdadeiras: basta o jogador acertar ou as tentativas chegarem a 7 para ele parar. Como existem duas saídas possíveis, o `if acertou:` depois do laço decide a mensagem. Repare no caso do acerto na sétima tentativa: `tentativas` vale 7, mas `acertou` é `True`, e por isso o teste final olha a bandeira, e não o contador. O número 7 aparece uma vez só, na constante `LIMITE`, e mudar a dificuldade do jogo é trocar esse valor.
:::teste Número 18, vitória em 4 tentativas
semente: 1
```entrada
50
25
12
18
```
```saida
O número secreto é menor.
O número secreto é menor.
O número secreto é maior.
Acertou!
Tentativas usadas: 4
```
:::teste Número 80, as 7 tentativas acabam
semente: 5
```entrada
10
20
30
40
50
60
70
```
```saida
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
Fim de jogo. O número era 80.
```
:::teste Número 52, vitória na última tentativa
semente: 99
```entrada
10
20
30
40
50
60
52
```
```saida
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
O número secreto é menor.
Acertou!
Tentativas usadas: 7
```
:::fim

:::exercicio etapa-4-jogo-completo
titulo: "Etapa 4: palpite validado e jogo em funções"

Falta o acabamento. Hoje o jogo quebra se o jogador digitar `abc`, e aceita palpites absurdos, como 500. Além disso, o programa principal está solto. Faça duas mudanças:

**1. Complete a função `ler_palpite`.** Ela não recebe nada e devolve um número inteiro de 1 a 100. Enquanto a resposta não servir, ela avisa e pergunta de novo:

- se não for um número inteiro: `Digite um número inteiro.`
- se for um inteiro fora da faixa: `O palpite precisa estar entre 1 e 100.`

Respostas recusadas **não contam** como tentativa.

**2. Leve o jogo para dentro da função `jogar`**, sem parâmetros, usando `ler_palpite()` no lugar do `int(input(...))`. O programa principal fica com uma linha só: `jogar()`.

Em um teste em que o número sorteado é 61, com as entradas `abc`, `500`, `50` e `61`, a saída é:

```saida
Digite um número inteiro.
O palpite precisa estar entre 1 e 100.
O número secreto é maior.
Acertou!
Tentativas usadas: 2
```

:::inicial
```python
import random

LIMITE = 7


def comparar(secreto, palpite):
    if palpite < secreto:
        return "O número secreto é maior."
    elif palpite > secreto:
        return "O número secreto é menor."
    else:
        return "Acertou!"


def ler_palpite():
    # Complete: repita a pergunta até a resposta ser um inteiro de 1 a 100
    return int(input("Seu palpite (1 a 100): "))


# Leve o código abaixo para dentro de uma função chamada jogar
secreto = random.randint(1, 100)
tentativas = 0
acertou = False

while not acertou and tentativas < LIMITE:
    palpite = int(input("Seu palpite (1 a 100): "))
    tentativas = tentativas + 1
    print(comparar(secreto, palpite))
    if palpite == secreto:
        acertou = True

if acertou:
    print(f"Tentativas usadas: {tentativas}")
else:
    print(f"Fim de jogo. O número era {secreto}.")
```
:::dica
`ler_palpite` é o laço da aula de validação: `while True:`, um `try` com a conversão, um `except ValueError:` com o primeiro aviso e `continue`. Depois, se o número estiver na faixa (`1 <= palpite <= 100`), `return palpite`. Senão, o segundo aviso.
:::dica
Para criar `jogar`, escreva `def jogar():` e recue todo o bloco do jogo, do sorteio até o último `print()`. Dentro do laço, troque a leitura por `palpite = ler_palpite()`.
:::dica
Depois das funções, na margem, a última linha do arquivo é a chamada `jogar()`. Sem ela, as funções são definidas e nada acontece.
:::solucao
```python
import random

LIMITE = 7


def comparar(secreto, palpite):
    if palpite < secreto:
        return "O número secreto é maior."
    elif palpite > secreto:
        return "O número secreto é menor."
    else:
        return "Acertou!"


def ler_palpite():
    while True:
        try:
            palpite = int(input("Seu palpite (1 a 100): "))
        except ValueError:
            print("Digite um número inteiro.")
            continue
        if 1 <= palpite <= 100:
            return palpite
        print("O palpite precisa estar entre 1 e 100.")


def jogar():
    secreto = random.randint(1, 100)
    tentativas = 0
    acertou = False

    while not acertou and tentativas < LIMITE:
        palpite = ler_palpite()
        tentativas = tentativas + 1
        print(comparar(secreto, palpite))
        if palpite == secreto:
            acertou = True

    if acertou:
        print(f"Tentativas usadas: {tentativas}")
    else:
        print(f"Fim de jogo. O número era {secreto}.")


jogar()
```
Este é o jogo completo, e cada função tem uma tarefa. `comparar` decide a resposta. `ler_palpite` insiste até receber um número válido, e só então devolve: como o contador de tentativas fica em `jogar`, depois da leitura, as respostas recusadas não gastam tentativa. `jogar` conduz a partida e não se preocupa com digitação errada, porque confia no que `ler_palpite` devolve. As variáveis `secreto`, `tentativas` e `acertou` agora são locais de `jogar`, e cada chamada começa uma partida nova, do zero. Isso deixa pronta a primeira ideia de melhoria: um laço no programa principal que chama `jogar()` enquanto o jogador quiser continuar.
:::teste Número 61, com duas respostas recusadas
semente: 2024
```entrada
abc
500
50
61
```
```saida
Digite um número inteiro.
O palpite precisa estar entre 1 e 100.
O número secreto é maior.
Acertou!
Tentativas usadas: 2
```
:::teste Número 80, derrota com respostas recusadas no meio
semente: 5
```entrada
0
10
20
30
x
40
50
60
70
```
```saida
O palpite precisa estar entre 1 e 100.
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
Digite um número inteiro.
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
O número secreto é maior.
Fim de jogo. O número era 80.
```
:::teste Número 82, acerto de primeira
semente: 42
```entrada
82
```
```saida
Acertou!
Tentativas usadas: 1
```
:::teste As funções ler_palpite e jogar existem
semente: 42
```entrada
82
```
```chamada
[callable(ler_palpite), callable(jogar)]
```
```esperado
[True, True]
```
:::fim

:::quiz
? Por que o sorteio do número secreto fica fora do laço dos palpites?
- Porque o `random` não funciona dentro de laços
+ Porque dentro do laço o número mudaria a cada palpite
- Porque assim o programa roda mais rápido
= O número é sorteado uma vez por partida. Dentro do laço, cada volta faria um sorteio novo.

? No jogo, quando o laço `while not acertou and tentativas < LIMITE:` para?
- Só quando o jogador acerta
- Só quando as tentativas acabam
+ Quando o jogador acerta ou quando as tentativas acabam, o que vier primeiro
= Com and, o laço continua apenas enquanto as duas condições são verdadeiras. Basta uma ficar falsa para ele parar.

? Por que uma resposta como `abc` não gasta tentativa na versão final?
+ Porque `ler_palpite` só devolve quando a resposta é válida, e o contador fica depois dela
- Porque o `except` diminui o contador
- Porque o Python ignora textos no `input()`
= A função de leitura repete a pergunta por conta própria. O jogo só conta o palpite que ela devolve.

? Qual é uma boa forma de testar um programa com sorteio enquanto você desenvolve?
- Rodar muitas vezes até dar sorte
+ Trocar o sorteio por um número fixo, provisoriamente
- Apagar o laço
= Com o número conhecido, você sabe o que o programa deveria responder e consegue conferir cada caso.
:::fim
