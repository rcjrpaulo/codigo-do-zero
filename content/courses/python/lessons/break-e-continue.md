---
title: break e continue
description: Controle seus laços com break, para sair antes da hora, e continue, para pular uma volta, e conheça o padrão while True.
minutes: 25
status: complete
objectives:
  - Sair de um laço com break
  - Pular para a próxima volta com continue
  - Usar o padrão while True com break
  - Saber quando esses comandos deixam o código mais claro
---

## Quando o laço precisa mudar de plano

Até aqui, um laço só terminava de um jeito: o `for` quando acabavam os números do `range()`, o `while` quando a condição ficava falsa. E toda volta rodava o bloco inteiro.

Às vezes isso não basta. Quem procura a chave em cinco gavetas não abre as outras depois de achar. E quem confere uma lista de presença pula o nome de quem avisou que ia faltar. Para essas situações existem dois comandos:

- `break` **encerra o laço** na hora.
- `continue` **pula o resto da volta** e vai para a próxima.

## break: sair antes da hora

*Break* quer dizer "quebrar". Quando o Python encontra um `break`, ele sai do laço imediatamente e continua na primeira linha depois dele.

Este programa dá no máximo 3 tentativas de senha. Se a pessoa acerta, não faz sentido perguntar de novo:

```python inputs=1234|4321|0000
for tentativa in range(1, 4):
    senha = input(f"Tentativa {tentativa}: ")
    if senha == "4321":
        print("Acesso liberado")
        break
    print("Senha incorreta")

print("Fim do programa")
```

A pessoa acertou na segunda tentativa. O `break` encerrou o `for`, a terceira volta nunca aconteceu e o programa seguiu para a linha `Fim do programa`.

O `break` quase sempre mora dentro de um `if`. Sozinho, solto no bloco, ele encerraria o laço logo na primeira volta.

> [!note] Repare na ordem dentro do bloco. O `print("Senha incorreta")` não precisou de `else`: se a senha estiver certa, o `break` sai do laço antes de chegar nessa linha.

## continue: pular uma volta

*Continue* quer dizer "continuar". Quando o Python encontra um `continue`, ele abandona o que falta do bloco **nesta volta** e sobe para começar a próxima. O laço não termina.

Em muitos prédios não existe o andar 13. Um painel de elevador que pula esse número:

```python
for andar in range(10, 16):
    if andar == 13:
        continue
    print(f"Andar {andar}")
```

Quando `andar` vale 13, o `continue` manda o laço direto para a próxima volta e o `print()` é pulado. Para os outros andares, tudo roda normalmente.

Os dois comandos, lado a lado:

| Comando | O que faz | O laço continua? |
|---|---|---|
| `break` | sai do laço na hora | não |
| `continue` | pula o resto da volta atual | sim, na próxima volta |

Veja a diferença trocando só uma palavra:

```python
print("Com break:")
for numero in range(1, 6):
    if numero == 3:
        break
    print(numero)

print("Com continue:")
for numero in range(1, 6):
    if numero == 3:
        continue
    print(numero)
```

### Cuidado com o continue no while

No `for`, o `continue` é tranquilo: o `range()` entrega o próximo número de qualquer jeito. No `while`, a atualização da variável de controle é uma linha do bloco, e o `continue` pode **pular essa linha**:

```python static
numero = 0

while numero < 5:
    if numero == 3:
        continue
    print(numero)
    numero += 1
```

Quando `numero` chega em 3, o `continue` volta para o começo sem somar 1. O número continua valendo 3, o `continue` roda de novo, e de novo: laço infinito. Em um `while`, faça a atualização **antes** do `continue`.

## O padrão while True

Lembra do programa que repetia uma pergunta até a resposta valer? Ele tinha o mesmo `input()` escrito duas vezes, um antes do laço e outro dentro. Com `break`, dá para escrever uma vez só:

```python inputs=15|-3|8
while True:
    nota = float(input("Nota de 0 a 10: "))
    if 0 <= nota <= 10:
        break
    print("Nota inválida.")

print(f"Nota registrada: {nota}")
```

A condição do laço é o valor `True`, que é sempre verdadeiro. É um laço infinito **de propósito**. A saída fica por conta do `break`, no meio do bloco: lê, testa e, se a resposta servir, sai.

Esse formato combina com a forma como a gente pensa: "fique perguntando; quando a resposta for boa, pare".

Ele também serve para ler dados até um valor de parada:

```python inputs=arroz|feijão|café|fim
itens = 0

while True:
    item = input("Item (ou fim): ")
    if item == "fim":
        break
    itens += 1
    print(f"Anotado: {item}")

print(f"Itens na lista: {itens}")
```

O teste do `fim` vem logo depois do `input()`. Assim a palavra `fim` sai do laço antes de ser contada como item.

> [!warning] Todo `while True` precisa de um `break` que o programa consiga alcançar. Sem ele, o laço é infinito de verdade. Confira sempre: qual resposta faz o `break` rodar?

## Sem exagero

`break` e `continue` deixam o código mais claro quando a decisão de sair ou de pular acontece **no meio** da volta. Mas um laço cheio de saídas espalhadas fica difícil de acompanhar: para saber quando ele termina, é preciso caçar todos os `break`.

Uma regra prática:

- Se a condição de parada cabe naturalmente na linha do `while`, deixe lá. `while tentativas < 3:` conta a história inteira em uma linha.
- Se o laço precisa ler algo antes de saber se para, `while True` com **um** `break` costuma ficar melhor.
- Um `continue` no começo do bloco, para descartar o que não interessa, deixa o resto do bloco livre para cuidar do caso normal.

## Erros comuns

Usar `break` fora de um laço. Ele só existe dentro de `for` ou `while`. Para escolher caminhos, o `if` sozinho já resolve:

```python error=SyntaxError
idade = 20

if idade >= 18:
    print("Maior de idade")
    break
```

Deixar o `break` fora do `if`, com um nível a menos de recuo. Ele passa a rodar em toda volta, e o laço termina na primeira:

```python
for numero in range(1, 6):
    if numero == 4:
        print("Achei o 4!")
    break

print("O laço deu só uma volta e nem chegou no 4.")
```

Escrever código depois do `break` ou do `continue`, no mesmo bloco. Essas linhas nunca rodam, porque o laço já saiu ou já pulou:

```python
for numero in range(1, 4):
    if numero == 2:
        continue
        print("Esta linha nunca aparece")
    print(numero)
```

## Resumo

- `break` encerra o laço na hora. O programa segue na primeira linha depois do laço.
- `continue` pula o resto da volta atual e começa a próxima.
- Os dois ficam quase sempre dentro de um `if`.
- `while True:` repete para sempre, e a saída é um `break` no meio do bloco. Bom para ler, testar e só então decidir.
- No `while`, um `continue` antes da atualização da variável de controle causa laço infinito.
- Use com moderação: muitas saídas espalhadas deixam o laço difícil de ler.

:::exercise proximo-multiplo-de-7
title: O próximo múltiplo de 7

Leia um número inteiro maior ou igual a zero e mostre o primeiro múltiplo de 7 que vem **depois** dele. Se o próprio número lido for múltiplo de 7, a resposta é o seguinte.

Para a entrada `10`, a saída é:

```output
Próximo múltiplo de 7: 14
```

:::starter
```python
numero = int(input("Número: "))

```
:::hint
Teste os candidatos um por um, começando por `numero + 1`. Um candidato é múltiplo de 7 quando `candidato % 7 == 0`.
:::hint
Use `while True:`. Dentro do bloco: se o candidato for múltiplo de 7, `break`. Senão, some 1 ao candidato.
:::hint
Depois do laço, a variável `candidato` guarda a resposta. Mostre com `print(f"Próximo múltiplo de 7: {candidato}")`.
:::solution
```python
numero = int(input("Número: "))

candidato = numero + 1
while True:
    if candidato % 7 == 0:
        break
    candidato += 1

print(f"Próximo múltiplo de 7: {candidato}")
```
A busca começa em `numero + 1`, porque a resposta tem de vir depois do número lido. A cada volta o programa testa o candidato: se o resto da divisão por 7 for zero, o `break` encerra a procura. Senão, o candidato aumenta em 1. O laço com certeza termina, porque a cada 7 números seguidos um é múltiplo de 7. Depois do `break`, a variável continua guardando o valor encontrado.

Também dá para resolver sem `break`, com a condição no `while`: `while candidato % 7 != 0:`.
:::test Depois do 10
```input
10
```
```output
Próximo múltiplo de 7: 14
```
:::test O 14 já é múltiplo
```input
14
```
```output
Próximo múltiplo de 7: 21
```
:::test Depois do zero
```input
0
```
```output
Próximo múltiplo de 7: 7
```
:::test Depois do 48
```input
48
```
```output
Próximo múltiplo de 7: 49
```
:::end

:::exercise somar-positivos
title: Somar só os positivos

Leia números inteiros, um por linha, até aparecer o `0`. Some apenas os números **positivos**: os negativos devem ser pulados. No fim, mostre a soma.

Para as entradas `5`, `-3`, `10`, `-8`, `2` e `0`, a saída é:

```output
Soma: 17
```

:::starter
```python
soma = 0

```
:::hint
Use `while True:` e leia o número logo na primeira linha do bloco.
:::hint
São dois testes, nesta ordem: se o número for `0`, `break`. Se for negativo, `continue`.
:::hint
A linha `soma += numero` vem por último no bloco. Ela só é alcançada pelos números que não saíram no `break` nem foram pulados no `continue`.
:::solution
```python
soma = 0

while True:
    numero = int(input("Número (0 para parar): "))
    if numero == 0:
        break
    if numero < 0:
        continue
    soma += numero

print(f"Soma: {soma}")
```
Cada número lido passa por dois filtros. O zero encerra o laço com `break`. Um número negativo aciona o `continue`, que volta para o começo do bloco e lê o próximo, sem passar pela soma. Só os positivos chegam à última linha. Como o `input()` é a primeira linha do bloco, o `continue` não causa laço infinito: toda volta lê um número novo.
:::test Positivos e negativos misturados
```input
5
-3
10
-8
2
0
```
```output
Soma: 17
```
:::test Só negativos
```input
-1
-20
0
```
```output
Soma: 0
```
:::test Zero logo de cara
```input
0
```
```output
Soma: 0
```
:::test Só positivos
```input
7
8
0
```
```output
Soma: 15
```
:::end

:::exercise menu-do-caixa
title: O menu do caixa

Um caixa eletrônico de brinquedo começa com saldo de 100 reais e repete um menu até a pessoa escolher sair. Leia as opções, uma por linha:

| Opção | O que o programa faz |
|---|---|
| `1` | mostra o saldo, no formato `Saldo: R$ 100` |
| `2` | soma 50 ao saldo e mostra `Depósito de R$ 50 feito` |
| `3` | mostra `Até logo!` e encerra |
| outra | mostra `Opção inválida` |

Para as entradas `1`, `2`, `1` e `3`, a saída é:

```output
Saldo: R$ 100
Depósito de R$ 50 feito
Saldo: R$ 150
Até logo!
```

:::starter
```python
saldo = 100

```
:::hint
O menu repete sem número certo de voltas: `while True:`, com o `input()` da opção na primeira linha do bloco.
:::hint
Dentro do laço, uma sequência `if`, `elif`, `elif`, `else` trata as quatro situações. Compare a opção como texto: `opcao == "1"`.
:::hint
Só a opção `3` tem `break`, logo depois do `print("Até logo!")`. As outras deixam o laço dar mais uma volta.
:::solution
```python
saldo = 100

while True:
    opcao = input("Opção (1, 2 ou 3): ")
    if opcao == "1":
        print(f"Saldo: R$ {saldo}")
    elif opcao == "2":
        saldo += 50
        print("Depósito de R$ 50 feito")
    elif opcao == "3":
        print("Até logo!")
        break
    else:
        print("Opção inválida")
```
O `while True` mantém o menu funcionando, e a sequência de `if` e `elif` decide o que fazer em cada volta. A variável `saldo` foi criada antes do laço, então o depósito de uma volta continua valendo nas seguintes. O único `break` está na opção 3: é o único caminho de saída. A opção é comparada como texto porque não entra em nenhuma conta, e assim uma resposta como `abc` cai no `else` em vez de quebrar o programa.
:::test Saldo, depósito, saldo e sair
```input
1
2
1
3
```
```output
Saldo: R$ 100
Depósito de R$ 50 feito
Saldo: R$ 150
Até logo!
```
:::test Sair direto
```input
3
```
```output
Até logo!
```
:::test Opção inválida no caminho
```input
9
abc
1
3
```
```output
Opção inválida
Opção inválida
Saldo: R$ 100
Até logo!
```
:::test Dois depósitos
```input
2
2
1
3
```
```output
Depósito de R$ 50 feito
Depósito de R$ 50 feito
Saldo: R$ 200
Até logo!
```
:::end

:::exercise palavras-ate-fim
title: Quantas palavras até o fim?

Leia palavras, uma por linha, até aparecer a palavra `fim`. Depois mostre quantas palavras foram lidas, sem contar o `fim`.

Para as entradas `sol`, `mar`, `areia` e `fim`, a saída é:

```output
Palavras: 3
```

:::starter
```python
contador = 0

```
:::hint
Use `while True:` e leia a palavra na primeira linha do bloco.
:::hint
Teste o `fim` **antes** de contar: `if palavra == "fim":` com `break`. Assim o `fim` não entra na conta.
:::hint
Depois do `if`, ainda dentro do laço, `contador += 1`. O `print()` vai depois do laço.
:::solution
```python
contador = 0

while True:
    palavra = input("Palavra (ou fim): ")
    if palavra == "fim":
        break
    contador += 1

print(f"Palavras: {contador}")
```
A ordem das linhas dentro do bloco é o segredo. Primeiro o programa lê, depois testa se é a palavra de parada e só então conta. Quando chega o `fim`, o `break` sai do laço antes da linha `contador += 1`. Se o `fim` for a primeira entrada, o contador nem chega a mudar e a saída é `Palavras: 0`.
:::test Três palavras
```input
sol
mar
areia
fim
```
```output
Palavras: 3
```
:::test Só o fim
```input
fim
```
```output
Palavras: 0
```
:::test Palavra repetida conta de novo
```input
gol
gol
gol
gol
fim
```
```output
Palavras: 4
```
:::end

:::quiz
? O que o break faz?
- Pula para a próxima volta do laço
+ Encerra o laço na hora
- Encerra o programa inteiro
= O break sai do laço e o programa continua na primeira linha depois dele. O que vem depois do laço ainda roda.

? Um `for numero in range(1, 6):` tem, no bloco, `if numero == 3: continue` e depois `print(numero)`. O que aparece?
- 1 e 2
+ 1, 2, 4 e 5
- 3
= O continue pula só a volta do 3. O laço segue normalmente com o 4 e o 5.

? Como um laço `while True:` termina?
- Ele termina sozinho depois de algumas voltas
- Quando True vira False
+ Quando o programa passa por um break
= A condição True nunca fica falsa. A única saída é um break dentro do bloco.

? Em um while, por que um continue colocado antes da linha `numero += 1` é perigoso?
+ Porque a atualização é pulada e o laço pode ficar infinito
- Porque o continue apaga a variável
- Porque o continue só funciona no for
= O continue volta para o teste da condição sem rodar o resto do bloco. Se a atualização ficou para trás, a condição nunca muda.
:::end
