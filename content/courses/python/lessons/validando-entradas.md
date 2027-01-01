---
title: Validando o que o usuário digita
description: Junte laço e tratamento de erro para pedir um dado até ele ser válido, e crie funções que validam números, opções de menu e textos.
minutes: 30
status: complete
objectives:
  - Repetir uma pergunta até a resposta ser válida
  - Combinar while com try e except
  - Criar funções de validação reutilizáveis
  - Avisar o usuário com mensagens claras
---

## Avisar não basta: é preciso perguntar de novo

Na aula passada, o programa parou de quebrar quando a pessoa digitava algo errado. Mas ele só avisava e seguia em frente, sem o dado. Um programa de verdade faz o que um atendente faria: explica o problema e **pergunta de novo**, quantas vezes for preciso.

Para isso você junta duas coisas que já conhece: o laço `while True` com `break`, e o `try` com `except`.

```python inputs=dezoito|18 anos|18
while True:
    try:
        idade = int(input("Qual é a sua idade? "))
        break
    except ValueError:
        print("Não entendi. Digite só o número, por exemplo 18.")

print(f"Idade registrada: {idade}")
```

Acompanhe o caminho:

- O `while True` repete sem fim. Quem decide a saída é o `break`.
- Se o `int()` falha, o Python pula o `break`, roda o `except` e o laço dá mais uma volta.
- Se o `int()` funciona, a linha seguinte é o `break`, que encerra o laço.

Depois do laço, você tem certeza de que `idade` existe e é um número inteiro.

> [!note] Aqui no site, as respostas vêm do campo **Entradas**, uma por linha, na ordem. Neste exemplo há duas respostas erradas e uma certa. Se as entradas acabarem antes de aparecer uma válida, o site mostra um `EOFError`, que quer dizer "o programa pediu mais uma entrada e não havia". No computador isso não acontece: o programa fica esperando a pessoa digitar.

## Número certo, valor errado

Converter sem erro não significa que o valor serve. `150` é um número inteiro, mas não é uma nota de prova. Depois da conversão, confira a **faixa** com um `if`:

```python inputs=dez|15|-2|8.5
while True:
    try:
        nota = float(input("Nota (0 a 10): "))
    except ValueError:
        print("Digite a nota usando números.")
        continue

    if 0 <= nota <= 10:
        break
    print("A nota precisa estar entre 0 e 10.")

print(f"Nota registrada: {nota}")
```

São dois filtros, cada um com a sua mensagem. O `continue` volta para o começo do laço e pede outra vez. Quando a conversão dá certo, o `if` decide: dentro da faixa, `break`. Fora, o aviso aparece e o laço repete.

Mensagens diferentes para problemas diferentes ajudam muito. "Entrada inválida" não diz o que a pessoa fez de errado. "A nota precisa estar entre 0 e 10" diz.

## Transformando em função

Esse laço vai aparecer em todo programa que lê números. É um candidato perfeito para virar função. Dentro de uma função, o `return` faz o papel do `break`: devolve o valor e sai do laço e da função de uma vez.

```python inputs=abc|34|1,70|1.70
def ler_inteiro(pergunta):
    while True:
        try:
            return int(input(pergunta))
        except ValueError:
            print("Digite um número inteiro.")

def ler_decimal(pergunta):
    while True:
        try:
            return float(input(pergunta))
        except ValueError:
            print("Digite um número, usando ponto nas casas decimais.")

idade = ler_inteiro("Idade: ")
altura = ler_decimal("Altura em metros: ")
print(f"{idade} anos e {altura} m")
```

O programa principal ficou com duas linhas de leitura, e toda a insistência mora dentro das funções. O parâmetro `pergunta` permite usar a mesma função para qualquer dado.

A versão com faixa recebe também os limites:

```python inputs=0|45|12
def ler_inteiro_entre(pergunta, minimo, maximo):
    while True:
        try:
            numero = int(input(pergunta))
        except ValueError:
            print("Digite um número inteiro.")
            continue
        if minimo <= numero <= maximo:
            return numero
        print(f"O valor precisa estar entre {minimo} e {maximo}.")

mes = ler_inteiro_entre("Mês do aniversário (1 a 12): ", 1, 12)
print(f"Mês escolhido: {mes}")
```

## Validando opções de um menu

Quando as respostas possíveis são poucas, guarde todas em uma lista e use `not in`. Não é preciso converter: comparar os textos resolve, e aí nenhum erro de conversão pode acontecer.

```python inputs=5|sair|2
opcoes = ["1", "2", "3"]

opcao = input("Escolha 1, 2 ou 3: ")
while opcao not in opcoes:
    print("Opção inválida.")
    opcao = input("Escolha 1, 2 ou 3: ")

print(f"Você escolheu a opção {opcao}.")
```

Aqui o laço tem outra forma: a pergunta é feita uma vez antes do `while` e de novo dentro dele. Leia a condição como "enquanto a opção não estiver na lista".

## Validando textos

Textos não dão erro de conversão, mas também precisam de conferência. Dois cuidados simples resolvem muita coisa: tirar os espaços das pontas com `strip()` e recusar resposta vazia.

```python inputs=   |  Carolina  
nome = input("Seu nome: ").strip()
while nome == "":
    print("O nome não pode ficar em branco.")
    nome = input("Seu nome: ").strip()

print(f"Olá, {nome}!")
```

A primeira resposta tinha só espaços. Depois do `strip()` ela virou um texto vazio e foi recusada.

Regras de formato viram funções que devolvem `True` ou `False`:

```python
def cep_valido(cep):
    """Aceita CEP com 8 dígitos, sem traço."""
    return len(cep) == 8 and cep.isdigit()

print(cep_valido("01310100"))
print(cep_valido("01310-100"))
print(cep_valido("1234"))
```

## Avisando de um erro com raise

Até aqui você **capturou** erros que o Python levantou. Você também pode **levantar** um erro, com `raise`, quando a sua função recebe um valor que ela não tem como usar:

```python
def calcular_media(notas):
    if len(notas) == 0:
        raise ValueError("a lista de notas está vazia")
    return sum(notas) / len(notas)

try:
    print(calcular_media([8, 6]))
    print(calcular_media([]))
except ValueError as erro:
    print(f"Não deu para calcular: {erro}")
```

O `raise` interrompe a função na hora, como um erro qualquer, e a mensagem entre parênteses é a que você escreveu. Quem chamou pode tratar com `try` e `except`. Use quando continuar não faz sentido: melhor um erro claro do que um resultado errado seguindo adiante.

## Resumo

- Para insistir até a resposta servir: `while True`, com a leitura dentro de um `try` e um `break` quando der certo.
- Depois de converter, confira a faixa de valores com `if`. Dê uma mensagem para cada tipo de problema.
- Dentro de uma função, o `return` sai do laço e devolve o valor: `ler_inteiro(pergunta)`.
- Para opções fixas, use `while opcao not in opcoes:`.
- Em textos, use `strip()` e recuse resposta vazia. Regras de formato viram funções que devolvem `True` ou `False`.
- `raise ValueError("mensagem")` levanta um erro quando a função recebe um valor que não serve.

:::exercise ler-inteiro
title: A função ler_inteiro

Crie a função `ler_inteiro`, que recebe o texto da pergunta, lê uma resposta com `input()` e devolve o número inteiro digitado. Enquanto a resposta não for um número inteiro, a função mostra o aviso abaixo e pergunta de novo.

```output
Digite um número inteiro.
```

Escreva só a função. A correção chama `ler_inteiro("Idade: ")` com algumas entradas e confere o valor devolvido e os avisos mostrados. Por exemplo, com as entradas `abc`, `2.5` e `25`, a função mostra o aviso duas vezes e devolve `25`.

:::starter
```python
def ler_inteiro(pergunta):
    return int(input(pergunta))
```
:::hint
O corpo da função é um `while True:`. Dentro dele, um `try:` com a linha `return int(input(pergunta))`.
:::hint
No `except ValueError:`, mostre o aviso com `print()`. Não precisa de `break` nem de `continue`: depois do `except`, o laço dá outra volta sozinho.
:::solution
```python
def ler_inteiro(pergunta):
    while True:
        try:
            return int(input(pergunta))
        except ValueError:
            print("Digite um número inteiro.")
```
Quando a conversão funciona, o `return` devolve o número e encerra a função, e com ela o laço. Quando falha, o `return` nem chega a acontecer: o `except` mostra o aviso e o `while True` repete a pergunta. Um valor como `2.5` também é recusado, porque `int()` não converte texto com ponto. Guarde esta função: ela serve para qualquer programa que precise ler um número inteiro.
:::test Duas respostas erradas antes da certa
```input
abc
2.5
25
```
```call
ler_inteiro("Idade: ")
```
```expected
25
```
```output
Digite um número inteiro.
Digite um número inteiro.
```
:::test Resposta certa de primeira
```input
7
```
```call
ler_inteiro("Quantidade: ")
```
```expected
7
```
:::test Resposta vazia e depois um número negativo
```input

-3
```
```call
ler_inteiro("Temperatura: ")
```
```expected
-3
```
```output
Digite um número inteiro.
```
:::end

:::exercise nota-entre-0-e-10
title: Nota entre 0 e 10

Peça uma nota até a pessoa digitar um número de 0 a 10 (pode ter casas decimais). Para cada resposta que não serve, mostre o aviso certo:

- se não for número: `Digite a nota usando números.`
- se for número, mas fora da faixa: `A nota precisa estar entre 0 e 10.`

Quando a nota for válida, mostre `Nota registrada:` e a nota com uma casa decimal.

Para as entradas `oito`, `11` e `8.5`, a saída é:

```output
Digite a nota usando números.
A nota precisa estar entre 0 e 10.
Nota registrada: 8.5
```

:::starter
```python
nota = float(input("Nota: "))
print(f"Nota registrada: {nota:.1f}")
```
:::hint
Use `while True:`. Dentro dele, um `try` com a leitura e a conversão, e um `except ValueError:` com o primeiro aviso seguido de `continue`.
:::hint
Depois do `try`/`except`, ainda dentro do laço, teste a faixa: `if 0 <= nota <= 10:` com um `break`. Se não entrar no `if`, mostre o segundo aviso.
:::hint
O `print()` da nota registrada fica depois do laço, na margem, com `{nota:.1f}`.
:::solution
```python
while True:
    try:
        nota = float(input("Nota: "))
    except ValueError:
        print("Digite a nota usando números.")
        continue

    if 0 <= nota <= 10:
        break
    print("A nota precisa estar entre 0 e 10.")

print(f"Nota registrada: {nota:.1f}")
```
Cada volta do laço passa por dois filtros. O primeiro é a conversão: se falhar, o aviso aparece e o `continue` recomeça a volta. O segundo é a faixa: `0 <= nota <= 10` inclui o 0 e o 10. Só quando a nota passa pelos dois o `break` encerra o laço. Depois dele, o programa pode confiar que `nota` é um número válido.
:::test Texto, valor alto e nota válida
```input
oito
11
8.5
```
```output
Digite a nota usando números.
A nota precisa estar entre 0 e 10.
Nota registrada: 8.5
```
:::test Nota válida de primeira
```input
7
```
```output
Nota registrada: 7.0
```
:::test Nota negativa e depois zero
```input
-1
0
```
```output
A nota precisa estar entre 0 e 10.
Nota registrada: 0.0
```
:::test Dez é aceito, dez e meio não
```input
10.5
10
```
```output
A nota precisa estar entre 0 e 10.
Nota registrada: 10.0
```
:::end

:::exercise menu-do-banco
title: Menu que só aceita opções válidas

O menu de um aplicativo de banco tem três opções: `1` (Ver saldo), `2` (Depositar) e `3` (Sair). Leia a opção e, enquanto ela não for uma das três, mostre `Opção inválida.` e leia de novo. No fim, mostre o nome da opção escolhida.

Para as entradas `7`, `dois` e `2`, a saída é:

```output
Opção inválida.
Opção inválida.
Você escolheu: Depositar
```

O dicionário `nomes`, no código inicial, liga cada opção ao seu nome.

:::starter
```python
nomes = {"1": "Ver saldo", "2": "Depositar", "3": "Sair"}

opcao = input("Opção: ")
print(f"Você escolheu: {nomes[opcao]}")
```
:::hint
Não converta a opção para número. Compare os textos: assim `dois` é só mais uma opção inválida, sem erro de conversão.
:::hint
Entre a leitura e o `print()`, coloque um `while opcao not in nomes:`. Dentro dele, mostre o aviso e leia a opção de novo. Lembre que `in` com dicionário procura nas chaves.
:::solution
```python
nomes = {"1": "Ver saldo", "2": "Depositar", "3": "Sair"}

opcao = input("Opção: ")
while opcao not in nomes:
    print("Opção inválida.")
    opcao = input("Opção: ")

print(f"Você escolheu: {nomes[opcao]}")
```
O operador `in`, com um dicionário, procura nas chaves, que aqui são os textos `"1"`, `"2"` e `"3"`. Enquanto a opção digitada não for uma delas, o laço avisa e pergunta outra vez. Quando o laço termina, `nomes[opcao]` é seguro: a chave existe com certeza, e o `KeyError` que o código inicial dava com a entrada `7` não acontece mais. Para acrescentar uma opção ao menu, basta mais um par no dicionário.
:::test Duas inválidas e depois a opção 2
```input
7
dois
2
```
```output
Opção inválida.
Opção inválida.
Você escolheu: Depositar
```
:::test Opção 1 de primeira
```input
1
```
```output
Você escolheu: Ver saldo
```
:::test Zero, vazio e depois sair
```input
0

3
```
```output
Opção inválida.
Opção inválida.
Você escolheu: Sair
```
:::end

:::exercise email-simples
title: Um filtro simples de e-mail

Crie a função `email_valido`, que recebe um texto e devolve `True` se ele passa nestas quatro regras, ou `False` se falha em alguma:

1. não tem espaços;
2. tem exatamente um `@`;
3. tem pelo menos um caractere antes do `@`;
4. tem um ponto na parte que vem depois do `@`.

Exemplos:

- `email_valido("ana@exemplo.com")` devolve `True`
- `email_valido("ana.exemplo.com")` devolve `False` (sem `@`)
- `email_valido("ana@exemplo")` devolve `False` (sem ponto depois do `@`)

Lembretes: `texto.count("@")` conta quantas vezes o `@` aparece, e `texto.split("@")` separa o texto em uma lista, cortando onde há `@`.

:::starter
```python
def email_valido(email):
    pass
```
:::hint
Resolva uma regra por vez, devolvendo `False` assim que uma falhar. As duas primeiras: `if " " in email:` e `if email.count("@") != 1:`.
:::hint
Depois de garantir que existe um único `@`, `email.split("@")` devolve uma lista com duas partes: o que vem antes e o que vem depois. Você pode guardar as duas de uma vez: `usuario, dominio = email.split("@")`.
:::hint
Faltam duas regras: `usuario` não pode ser um texto vazio, e `"." in dominio` precisa ser verdadeiro. Se nenhuma regra falhou, o último `return` é `True`.
:::solution
```python
def email_valido(email):
    if " " in email:
        return False
    if email.count("@") != 1:
        return False

    usuario, dominio = email.split("@")
    if usuario == "":
        return False
    return "." in dominio
```
Cada regra virou um teste que devolve `False` e encerra a função assim que encontra um problema. A ordem importa: o `split("@")` só é desempacotado em duas variáveis depois de a função garantir que existe exatamente um `@`. Com dois ou nenhum, a lista teria outro tamanho e o desempacotamento daria erro. A última linha devolve direto o resultado de `"." in dominio`. Este filtro pega os erros de digitação mais comuns, mas não garante que o endereço existe: validar e-mail de verdade é bem mais complicado, e os sites costumam confirmar enviando uma mensagem.
:::test E-mail no formato certo
```call
email_valido("ana@exemplo.com")
```
```expected
True
```
:::test Sem arroba
```call
email_valido("ana.exemplo.com")
```
```expected
False
```
:::test Sem ponto depois do arroba
```call
email_valido("ana.lima@exemplo")
```
```expected
False
```
:::test Nada antes do arroba, espaço e dois arrobas
```call
[email_valido("@exemplo.com"), email_valido("ana lima@exemplo.com"), email_valido("ana@casa@exemplo.com")]
```
```expected
[False, False, False]
```
:::test Outro e-mail válido
```call
email_valido("joao.silva@escola.exemplo.br")
```
```expected
True
```
:::end

:::quiz
? No laço `while True` com `try`, o que faz o programa sair do laço?
- O `except`
+ O `break` (ou o `return`, dentro de uma função), que só roda quando a conversão dá certo
- O laço para sozinho depois de três voltas
= Se a conversão falha, o break é pulado e o laço repete. Se dá certo, o break encerra o laço.

? A pessoa digitou `150` como nota de 0 a 10. O `float()` dá erro?
- Sim, dá `ValueError`
+ Não. A conversão funciona, e é preciso conferir a faixa com um `if`
- Sim, dá `TypeError`
= 150 é um número válido para o Python. Saber se ele serve para o seu programa é uma regra sua, testada com if.

? Por que comparar a opção de um menu como texto (`"1"`, `"2"`) em vez de converter para número?
- Porque textos ocupam menos memória
+ Porque assim uma resposta como `abc` é só uma opção inválida, sem erro de conversão
- Porque o `in` não funciona com números
= Sem int(), não existe ValueError para tratar. Qualquer resposta fora da lista cai no mesmo aviso.

? O que `raise ValueError("idade negativa")` faz?
- Mostra o texto na tela e continua o programa
- Captura um erro que aconteceu antes
+ Levanta um erro com essa mensagem e interrompe a função
= O raise cria o erro. Quem chamou a função pode capturá-lo com try e except.
:::end
