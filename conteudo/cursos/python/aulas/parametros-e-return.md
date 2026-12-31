---
titulo: Parâmetros e return
descricao: Faça suas funções receberem valores com parâmetros e devolverem resultados com return, e entenda de vez a diferença entre return e print.
minutos: 35
status: completo
objetivos:
  - Criar funções com parâmetros
  - Devolver um resultado com return
  - Diferenciar return de print
  - Usar o resultado de uma função em outra conta
---

## Funções que recebem valores

As funções da aula passada faziam sempre a mesma coisa. Uma função fica muito mais útil quando recebe **informações** para trabalhar. Você já usa isso desde a primeira aula: em `print("Olá")`, o texto entre parênteses é a informação que o `print` recebe.

Nas suas funções, isso se faz com um **parâmetro**: um nome escrito dentro dos parênteses do `def`.

```python
def cumprimentar(nome):
    print(f"Olá, {nome}! Que bom ver você.")

cumprimentar("Ana")
cumprimentar("Seu Jorge")
```

O parâmetro `nome` funciona como uma variável que só existe dentro da função. A cada chamada, ele recebe o valor que veio entre parênteses.

Dois nomes para guardar:

- **Parâmetro** é o nome que aparece no `def`: `nome`.
- **Argumento** é o valor enviado na chamada: `"Ana"`.

O argumento pode ser um valor escrito direto, uma variável ou uma conta:

```python entradas=Marina
def cumprimentar(nome):
    print(f"Olá, {nome}! Que bom ver você.")

cliente = input("Seu nome: ")
cumprimentar(cliente)
```

Toque em **Editar**, troque o nome no campo **Entradas** e rode de novo.

## Mais de um parâmetro

Os parâmetros são separados por vírgula. Na chamada, os argumentos entram **na mesma ordem**: o primeiro argumento vai para o primeiro parâmetro, o segundo para o segundo.

```python
def mostrar_item(produto, quantidade, preco):
    total = quantidade * preco
    print(f"{quantidade} x {produto}: R$ {total:.2f}")

mostrar_item("pão de queijo", 6, 1.5)
mostrar_item("suco", 2, 7)
```

Trocar a ordem não dá erro de escrita, mas dá resultado errado. E mandar argumentos de menos (ou de mais) faz o Python reclamar:

```python erro=TypeError
def mostrar_item(produto, quantidade, preco):
    total = quantidade * preco
    print(f"{quantidade} x {produto}: R$ {total:.2f}")

mostrar_item("suco", 2)
```

A mensagem diz *missing 1 required positional argument: 'preco'*: "falta 1 argumento obrigatório: preco". Ela até informa o nome do parâmetro que ficou sem valor.

## Devolvendo um resultado com return

Até agora as funções **mostravam** coisas na tela. Mas pense no `len()`: ele não mostra nada. Ele **devolve** um número, e você decide o que fazer com ele: guardar, comparar, usar em uma conta.

Para a sua função devolver um valor, use `return`:

```python
def dobro(numero):
    return numero * 2

resultado = dobro(4)
print(resultado)
```

Quando o Python encontra `dobro(4)`, ele roda a função, e a chamada inteira é **trocada pelo valor devolvido**. É como se a linha fosse `resultado = 8`.

Por isso a chamada pode aparecer em qualquer lugar onde caberia um valor:

```python
def dobro(numero):
    return numero * 2

print(dobro(5) + 1)
print(f"O dobro de 7 é {dobro(7)}.")

if dobro(30) > 50:
    print("Passou de 50.")

print(dobro(dobro(3)))
```

Na última linha, o `dobro(3)` de dentro vira 6, e o de fora calcula `dobro(6)`.

## print mostra, return devolve

Esta é a confusão mais comum de quem está aprendendo funções, e vale olhar com calma. Compare as duas funções:

```python
def dobro_que_mostra(numero):
    print(numero * 2)

def dobro_que_devolve(numero):
    return numero * 2

a = dobro_que_mostra(4)
b = dobro_que_devolve(4)

print("a vale", a)
print("b vale", b)
```

A primeira função mostrou o 8 na tela, mas não entregou nada para quem chamou. A variável `a` ficou com `None`, um valor especial do Python que significa "nada". Toda função que termina sem `return` devolve `None`.

- `print()` escreve na tela, para a **pessoa** ler. O valor não pode ser reaproveitado pelo programa.
- `return` entrega o valor para o **programa**, que pode guardar e usar depois. Sozinho, ele não mostra nada.

Tentar fazer conta com o resultado de uma função que só mostra dá erro, porque não existe conta com `None`:

```python erro=TypeError
def dobro_que_mostra(numero):
    print(numero * 2)

total = dobro_que_mostra(4) + 1
```

> [!dica] Na dúvida, prefira `return`. Uma função que devolve o valor serve para tudo: quem chamou pode mostrar com `print(dobro(4))`, guardar ou continuar a conta. Uma função que só mostra serve para uma coisa só.

## O return encerra a função

No momento em que o `return` roda, a função **termina**. O que estiver escrito depois dele, dentro da função, não é executado:

```python
def preco_com_frete(preco):
    return preco + 12
    print("Esta linha nunca roda.")

print(preco_com_frete(50))
```

Isso é útil junto com `if`: cada caminho devolve a sua resposta e sai.

```python
def situacao(media):
    if media >= 7:
        return "Aprovado"
    if media >= 5:
        return "Recuperação"
    return "Reprovado"

print(situacao(8.5))
print(situacao(5))
print(situacao(3))
```

Se a média é 8.5, o primeiro `return` roda e a função acaba ali. Os outros testes nem são feitos. O último `return` só é alcançado quando nenhum dos anteriores rodou.

## Funções que respondem sim ou não

Uma comparação já tem valor `True` ou `False`, então pode ser devolvida direto:

```python
def eh_maior_de_idade(idade):
    return idade >= 18

print(eh_maior_de_idade(20))
print(eh_maior_de_idade(15))

if eh_maior_de_idade(17):
    print("Pode entrar.")
else:
    print("Só com responsável.")
```

O costume é começar o nome dessas funções com `eh_` (de "é") ou `tem_`: `eh_par`, `tem_saldo`. O `if` fica quase uma frase em português.

## Como o site corrige funções

Nos exercícios desta aula você escreve **só a função**. Depois de rodar o seu código, o site chama a função com alguns valores e confere o que ela **devolveu**. Na lista de testes aparece algo como: `dobro(4)` precisa valer `8`.

Duas consequências:

- O nome da função e a quantidade de parâmetros precisam ser exatamente os do enunciado.
- O que a função mostrar com `print()` não conta. Se ela não tiver `return`, o teste recebe `None`.

Para experimentar enquanto escreve, você pode chamar a função no fim do código com um `print(dobro(4))`. Isso não atrapalha a correção.

## Resumo

- Parâmetros são os nomes dentro dos parênteses do `def`. Argumentos são os valores enviados na chamada, na mesma ordem.
- `return` devolve um valor para quem chamou e encerra a função na hora.
- A chamada é trocada pelo valor devolvido, então pode entrar em contas, em `if` e em f-strings.
- `print()` mostra na tela. `return` entrega o valor ao programa. Não são a mesma coisa.
- Função sem `return` devolve `None`.
- Uma função pode devolver `True` ou `False` devolvendo direto uma comparação.

:::exercicio dobro
titulo: O dobro

Crie a função `dobro`, que recebe um número e **devolve** esse número multiplicado por 2.

- `dobro(4)` devolve `8`
- `dobro(2.5)` devolve `5.0`

Escreva só a função. A correção chama a função e confere o valor devolvido.

:::inicial
```python
def dobro(numero):
    pass
```
:::dica
O `pass` é só um tapa-buraco para a função não ficar vazia. Apague e escreva o corpo de verdade.
:::dica
O corpo tem uma linha: `return numero * 2`. Se você usar `print()` no lugar do `return`, a função mostra o valor, mas devolve `None`.
:::solucao
```python
def dobro(numero):
    return numero * 2
```
O parâmetro `numero` recebe o valor enviado na chamada, e o `return` devolve a conta pronta. Não há `print()` nem `input()`: a função recebe o dado pelo parâmetro e entrega a resposta pelo `return`. Assim ela pode ser usada em qualquer programa, com números inteiros, decimais ou negativos.
:::teste Dobro de 4
```chamada
dobro(4)
```
```esperado
8
```
:::teste Dobro de 2.5
```chamada
dobro(2.5)
```
```esperado
5.0
```
:::teste Dobro de zero e de número negativo
```chamada
[dobro(0), dobro(-7)]
```
```esperado
[0, -14]
```
:::fim

:::exercicio media-de-tres
titulo: Média de três notas

Crie a função `media`, que recebe três notas e devolve a média delas (a soma dividida por 3).

- `media(7, 8, 9)` devolve `8.0`
- `media(10, 5, 6)` devolve `7.0`

:::inicial
```python
def media(a, b, c):
    pass
```
:::dica
Some os três parâmetros e divida por 3. Cuidado com a ordem das contas: a divisão acontece antes da soma, a não ser que você use parênteses.
:::dica
`return (a + b + c) / 3`. Sem os parênteses, `a + b + c / 3` dividiria só o `c`.
:::solucao
```python
def media(a, b, c):
    return (a + b + c) / 3
```
Os parênteses fazem a soma acontecer antes da divisão. Sem eles, o Python dividiria só `c` por 3 e depois somaria o resto: `media(7, 8, 9)` daria 18.0 em vez de 8.0. Com o valor devolvido, quem chama decide o que fazer: mostrar com duas casas, comparar com 7, guardar em uma lista.
:::teste Notas 7, 8 e 9
```chamada
media(7, 8, 9)
```
```esperado
8.0
```
:::teste Notas 10, 5 e 6
```chamada
media(10, 5, 6)
```
```esperado
7.0
```
:::teste Notas com casas decimais
```chamada
media(6.5, 7.5, 2.5)
```
```esperado
5.5
```
:::teste Três zeros
```chamada
media(0, 0, 0)
```
```esperado
0.0
```
:::fim

:::exercicio eh-par
titulo: É par?

Crie a função `eh_par`, que recebe um número inteiro e devolve `True` se ele for par ou `False` se for ímpar.

- `eh_par(10)` devolve `True`
- `eh_par(7)` devolve `False`

A resposta precisa ser o valor `True` ou `False` de verdade, sem aspas. O texto `"True"` não serve.

:::inicial
```python
def eh_par(numero):
    pass
```
:::dica
Um número é par quando o resto da divisão por 2 é zero: `numero % 2 == 0`.
:::dica
Essa comparação já vale `True` ou `False`. Você pode devolver direto: `return numero % 2 == 0`. Um `if` com `return True` e um `else` com `return False` também funciona, só é mais comprido.
:::solucao
```python
def eh_par(numero):
    return numero % 2 == 0
```
A comparação `numero % 2 == 0` produz `True` ou `False`, e o `return` devolve esse valor. Não é preciso `if`. Com a função pronta, um programa pode escrever `if eh_par(idade):`, que se lê quase como português. O zero é par (resto 0), e números negativos também funcionam.
:::teste 10 é par
```chamada
eh_par(10)
```
```esperado
True
```
:::teste 7 é ímpar
```chamada
eh_par(7)
```
```esperado
False
```
:::teste Zero é par
```chamada
eh_par(0)
```
```esperado
True
```
:::teste Negativos e números grandes
```chamada
[eh_par(-3), eh_par(-8), eh_par(1001)]
```
```esperado
[False, True, False]
```
:::fim

:::exercicio conserte-a-conversao
titulo: Conserte a conversão de temperatura

A função abaixo converte uma temperatura de graus Celsius para Fahrenheit. A conta está certa, mas o programa quebra na última linha, quando tenta usar o resultado. Conserte a função para ela **devolver** o valor.

- `celsius_para_fahrenheit(0)` devolve `32.0`
- `celsius_para_fahrenheit(100)` devolve `212.0`

Depois do conserto, o programa mostra:

```saida
Hoje faz 86.0 graus Fahrenheit.
Amanhã vai fazer 87.0.
```

:::inicial
```python
def celsius_para_fahrenheit(celsius):
    fahrenheit = celsius * 9 / 5 + 32
    print(fahrenheit)


hoje = celsius_para_fahrenheit(30)
print(f"Hoje faz {hoje} graus Fahrenheit.")
print(f"Amanhã vai fazer {hoje + 1}.")
```
:::dica
Rode e leia a saída com atenção. A primeira frase diz que hoje faz `None` graus. De onde veio esse `None`?
:::dica
A função mostra o resultado com `print()`, mas não devolve nada. Por isso a variável `hoje` recebe `None`, e `None + 1` dá `TypeError`.
:::dica
Troque `print(fahrenheit)` por `return fahrenheit`. O resto do programa não muda.
:::solucao
```python
def celsius_para_fahrenheit(celsius):
    fahrenheit = celsius * 9 / 5 + 32
    return fahrenheit


hoje = celsius_para_fahrenheit(30)
print(f"Hoje faz {hoje} graus Fahrenheit.")
print(f"Amanhã vai fazer {hoje + 1}.")
```
Com `print()`, a função escrevia 86.0 na tela e terminava sem devolver nada, e a variável `hoje` ficava com `None`. A f-string até aceita mostrar `None`, por isso a primeira frase saía estranha em vez de dar erro. A conta `hoje + 1` é que não tem como funcionar. Com `return`, a chamada `celsius_para_fahrenheit(30)` passa a valer 86.0, e o programa principal decide o que mostrar. Repare que o 86.0 solto, que aparecia no começo da saída, sumiu: a função não mostra mais nada por conta própria.
:::teste O programa mostra as duas frases
```saida
Hoje faz 86.0 graus Fahrenheit.
Amanhã vai fazer 87.0.
```
:::teste Zero grau Celsius
```chamada
celsius_para_fahrenheit(0)
```
```esperado
32.0
```
:::teste Água fervendo
```chamada
celsius_para_fahrenheit(100)
```
```esperado
212.0
```
:::teste Temperatura negativa
```chamada
celsius_para_fahrenheit(-40)
```
```esperado
-40.0
```
:::fim

:::quiz
? Em `def calcular_frete(peso):`, o que é `peso`?
+ Um parâmetro: o nome que recebe o valor enviado na chamada
- Um argumento: o valor enviado na chamada
- Uma função dentro de outra
= Parâmetro é o nome no def. Argumento é o valor que você escreve na chamada, como em `calcular_frete(3)`.

? Uma função termina sem passar por nenhum `return`. O que a chamada devolve?
- O número 0
- Um texto vazio
+ `None`
- Dá erro
= Toda função que acaba sem return devolve None, o valor que representa "nada".

? Qual é a diferença entre `print()` e `return` dentro de uma função?
- Não há diferença, os dois entregam o valor para quem chamou
+ `print()` mostra na tela e `return` entrega o valor para quem chamou
- `return` mostra na tela e `print()` guarda o valor
= O print é para a pessoa ler. O return é para o programa continuar usando o valor.

? O que este código mostra? A função é `def triplo(n): return n * 3` e a linha seguinte é `print(triplo(2) + 1)`.
- 6
+ 7
- 9
- Um TypeError
= A chamada `triplo(2)` é trocada por 6, e depois a conta 6 + 1 dá 7.

? Dentro de uma função, o que acontece com as linhas escritas depois de um `return` que rodou?
- Rodam normalmente
- Rodam só na próxima chamada
+ Não rodam, porque o return encerra a função
= O return devolve o valor e sai da função na mesma hora.
:::fim
