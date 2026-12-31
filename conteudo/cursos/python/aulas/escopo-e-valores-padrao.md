---
titulo: Escopo e valores padrão
descricao: Entenda onde cada variável existe (escopo local e global), dê valores padrão aos parâmetros e chame funções usando o nome dos argumentos.
minutos: 30
status: completo
objetivos:
  - Entender variável local e global
  - Dar valor padrão a um parâmetro
  - Chamar funções com argumentos nomeados
  - Evitar depender de variáveis globais
---

## O que é criado na função fica na função

Uma variável criada dentro de uma função só existe **enquanto a função está rodando**. Quando a função termina, a variável some. Tentar usá-la do lado de fora dá erro:

```python erro=NameError
def calcular_total():
    total = 3 * 12.5
    print(f"Dentro da função: {total}")

calcular_total()
print(total)
```

A função rodou e mostrou o total. Mas a última linha, fora da função, não conhece nenhum `total`.

O lugar onde uma variável existe se chama **escopo**. Há dois que interessam agora:

- **Local**: variáveis criadas dentro de uma função, incluindo os parâmetros. Só valem lá dentro.
- **Global**: variáveis criadas fora de qualquer função, encostadas na margem. Valem no programa todo.

Parece uma limitação, mas é uma proteção. Cada função pode usar nomes como `total`, `i` ou `nome` sem medo de bagunçar outra parte do programa. E é por isso que existe o `return`: ele é a porta de saída dos valores.

```python
def calcular_total():
    total = 3 * 12.5
    return total

valor = calcular_total()
print(valor)
```

## A função enxerga as variáveis de fora

O caminho contrário funciona: de dentro da função dá para **ler** uma variável global.

```python
taxa_de_entrega = 8

def total_com_entrega(pedido):
    return pedido + taxa_de_entrega

print(total_com_entrega(40))
```

Funciona, mas tem um custo: para entender a função, você precisa procurar no resto do programa de onde vem `taxa_de_entrega`. Quanto mais uma função depende de coisas de fora, mais difícil fica testar e reaproveitar.

## Mudar uma variável de fora não funciona como parece

Agora o caso que confunde. Quando você **atribui** um valor a um nome dentro da função, o Python cria uma variável local nova, mesmo que já exista uma global com o mesmo nome. As duas são independentes:

```python
pontos = 10

def zerar_pontos():
    pontos = 0
    print(f"Dentro da função: {pontos}")

zerar_pontos()
print(f"Fora da função: {pontos}")
```

A função criou o **seu próprio** `pontos`, que valeu 0 e sumiu. O `pontos` global continuou valendo 10.

E se a função tentar usar o valor antigo para calcular o novo, o programa quebra:

```python erro=UnboundLocalError
pontos = 10

def ganhar_pontos(quantidade):
    pontos = pontos + quantidade

ganhar_pontos(5)
print(pontos)
```

O nome do erro é `UnboundLocalError`, e a mensagem diz *cannot access local variable 'pontos' where it is not associated with a value*: "não dá para usar a variável local 'pontos' porque ela ainda não tem valor". Como existe uma atribuição a `pontos` dentro da função, o Python decide que `pontos` é local. Só que a conta do lado direito precisa do valor antes de ele existir.

## O jeito certo: recebe e devolve

Em vez de mexer na variável de fora, a função **recebe** o valor atual por parâmetro e **devolve** o valor novo. Quem chamou guarda o resultado:

```python
def ganhar_pontos(pontos, quantidade):
    return pontos + quantidade

pontos = 10
pontos = ganhar_pontos(pontos, 5)
pontos = ganhar_pontos(pontos, 20)
print(pontos)
```

Tudo o que a função usa entra pelos parênteses, e tudo o que ela produz sai pelo `return`. Dá para entender a função olhando só para ela.

> [!nota] Existe uma palavra, `global`, que deixa a função alterar uma variável de fora. Você vai encontrá-la em códigos por aí. Neste curso não vamos usar: receber por parâmetro e devolver com `return` resolve os mesmos problemas e dá menos dor de cabeça.

## Parâmetros com valor padrão

Mudando de assunto, mas ainda sobre parâmetros. Às vezes um argumento tem quase sempre o mesmo valor. Você pode dar a ele um **valor padrão** no `def`, com o sinal de igual. Quem chamar a função pode enviar outro valor ou simplesmente não enviar nada:

```python
def calcular_gorjeta(conta, porcentagem=10):
    return conta * porcentagem / 100

print(calcular_gorjeta(80))
print(calcular_gorjeta(80, 15))
```

Na primeira chamada só veio a conta, e a função usou os 10 por cento do padrão. Na segunda, o 15 substituiu o padrão.

Você já usa funções assim. O `round(3.14159)` arredonda para inteiro, e `round(3.14159, 2)` arredonda para duas casas: o segundo parâmetro é opcional.

Uma regra de escrita: os parâmetros **com** padrão vêm sempre **depois** dos parâmetros sem padrão.

```python erro=SyntaxError
def calcular_gorjeta(porcentagem=10, conta):
    return conta * porcentagem / 100
```

Se fosse permitido, o Python não saberia dizer se o 80 de `calcular_gorjeta(80)` é a porcentagem ou a conta.

## Argumentos com nome

Na chamada, você pode dizer o nome do parâmetro que cada valor vai preencher. Com nomes, a ordem deixa de importar:

```python
def mostrar_pedido(prato, bebida="água", sobremesa="nenhuma"):
    print(f"Prato: {prato} | Bebida: {bebida} | Sobremesa: {sobremesa}")

mostrar_pedido("feijoada")
mostrar_pedido("moqueca", "suco de caju")
mostrar_pedido("lasanha", sobremesa="pudim")
mostrar_pedido(sobremesa="goiabada", prato="tutu de feijão")
```

Na terceira chamada, o nome permitiu **pular** a bebida e mudar só a sobremesa. Sem o nome, `"pudim"` iria para a bebida, que é o segundo parâmetro.

Isso também não é novidade para você. Em `print("a", "b", sep="-")`, o `sep="-"` é um argumento com nome, e o `sep` tem um espaço como valor padrão.

Duas regras:

- Os argumentos **sem** nome vêm primeiro, na ordem dos parâmetros. Os com nome vêm depois.
- O nome precisa existir no `def`. Um nome errado dá `TypeError`.

```python erro=TypeError
def mostrar_pedido(prato, bebida="água"):
    print(f"Prato: {prato} | Bebida: {bebida}")

mostrar_pedido("feijoada", bebiba="mate")
```

## Resumo

- Variáveis criadas dentro da função, e os parâmetros, são **locais**: somem quando a função termina.
- Variáveis criadas fora de funções são **globais**. A função consegue ler, mas atribuir cria uma variável local nova.
- `UnboundLocalError` aparece quando a função usa e atribui o mesmo nome de uma variável de fora.
- O caminho seguro: receber os valores por parâmetro e devolver o resultado com `return`.
- `def f(a, b=10)` dá valor padrão a `b`. Parâmetros com padrão ficam por último.
- Na chamada, `f(a=1, b=2)` usa argumentos com nome, em qualquer ordem.

:::exercicio saudacao-com-padrao
titulo: Saudação com padrão

Crie a função `saudacao`, com dois parâmetros: `nome` e `cumprimento`. O cumprimento tem `"Olá"` como valor padrão. A função **devolve** o texto no formato `cumprimento, nome!`.

- `saudacao("Ana")` devolve `"Olá, Ana!"`
- `saudacao("Rui", "Bom dia")` devolve `"Bom dia, Rui!"`

:::inicial
```python
def saudacao(nome):
    pass
```
:::dica
Acrescente o segundo parâmetro com o valor padrão: `def saudacao(nome, cumprimento="Olá"):`.
:::dica
Monte o texto com uma f-string e devolva com `return`: `return f"{cumprimento}, {nome}!"`. Repare na vírgula e no espaço depois do cumprimento, e na exclamação no fim.
:::solucao
```python
def saudacao(nome, cumprimento="Olá"):
    return f"{cumprimento}, {nome}!"
```
O parâmetro `cumprimento` vem depois de `nome` porque parâmetros com padrão ficam por último. Quando a chamada traz só o nome, a função usa `"Olá"`. Quando traz dois valores, o segundo substitui o padrão. A função devolve o texto em vez de mostrar, então quem chama pode mostrar com `print()`, guardar ou juntar a outra frase.
:::teste Só o nome
```chamada
saudacao("Ana")
```
```esperado
"Olá, Ana!"
```
:::teste Com outro cumprimento
```chamada
saudacao("Rui", "Bom dia")
```
```esperado
"Bom dia, Rui!"
```
:::teste Argumentos com nome, fora de ordem
```chamada
saudacao(cumprimento="Boa noite", nome="Dona Lúcia")
```
```esperado
"Boa noite, Dona Lúcia!"
```
:::fim

:::exercicio preco-com-desconto
titulo: Preço com desconto

Uma loja dá 10 por cento de desconto para pagamento à vista, mas em promoções o desconto muda. Crie a função `preco_com_desconto`, com os parâmetros `preco` e `desconto`. O desconto é uma porcentagem e tem `10` como valor padrão. A função devolve o preço já com o desconto.

- `preco_com_desconto(200)` devolve `180.0`
- `preco_com_desconto(200, 25)` devolve `150.0`

:::inicial
```python
def preco_com_desconto(preco):
    pass
```
:::dica
O valor do desconto em reais é `preco * desconto / 100`. O preço final é o preço menos esse valor.
:::dica
A primeira linha fica `def preco_com_desconto(preco, desconto=10):` e o corpo é `return preco - preco * desconto / 100`.
:::solucao
```python
def preco_com_desconto(preco, desconto=10):
    valor_do_desconto = preco * desconto / 100
    return preco - valor_do_desconto
```
A variável `valor_do_desconto` é local: ela existe só durante a chamada e deixa a conta mais fácil de ler. Com o padrão de 10, a chamada mais comum fica curta, `preco_com_desconto(200)`, e as promoções continuam possíveis com `preco_com_desconto(200, 25)`. Um desconto de zero devolve o próprio preço, e isso também é uma resposta certa.
:::teste Desconto padrão de 10 por cento
```chamada
preco_com_desconto(200)
```
```esperado
180.0
```
:::teste Desconto de 25 por cento
```chamada
preco_com_desconto(200, 25)
```
```esperado
150.0
```
:::teste Sem desconto, com argumento nomeado
```chamada
preco_com_desconto(80, desconto=0)
```
```esperado
80.0
```
:::teste Preço com centavos
```chamada
preco_com_desconto(59.9)
```
```esperado
53.91
```
:::fim

:::exercicio conserte-os-pontos
titulo: Conserte o programa de pontos

Em um programa de fidelidade, o cliente ganha pontos a cada compra. O programa abaixo quebra com `UnboundLocalError`, porque a função tenta mudar uma variável de fora.

Conserte do jeito seguro: a função `ganhar_pontos` passa a ter dois parâmetros, `pontos` e `quantidade`, e **devolve** a soma. O programa principal guarda o valor devolvido.

- `ganhar_pontos(20, 5)` devolve `25`

Depois do conserto, o programa mostra:

```saida
Pontos: 15
```

:::inicial
```python
pontos = 0

def ganhar_pontos(quantidade):
    pontos = pontos + quantidade

ganhar_pontos(10)
ganhar_pontos(5)
print(f"Pontos: {pontos}")
```
:::dica
A função precisa receber os pontos atuais. Mude a primeira linha dela para `def ganhar_pontos(pontos, quantidade):` e troque a atribuição por um `return pontos + quantidade`.
:::dica
Agora a função só devolve, não muda nada do lado de fora. Cada chamada precisa guardar o resultado: `pontos = ganhar_pontos(pontos, 10)`.
:::solucao
```python
def ganhar_pontos(pontos, quantidade):
    return pontos + quantidade

pontos = 0
pontos = ganhar_pontos(pontos, 10)
pontos = ganhar_pontos(pontos, 5)
print(f"Pontos: {pontos}")
```
Na versão quebrada, a atribuição dentro da função fazia o Python tratar `pontos` como variável local, e a conta tentava ler essa variável antes de ela ter valor. Agora a função recebe o total atual, devolve o total novo, e o programa principal decide onde guardar. O `pontos` de dentro da função e o `pontos` de fora têm o mesmo nome, mas são variáveis diferentes: o de dentro é um parâmetro, que recebe o valor enviado em cada chamada.
:::teste O programa mostra 15 pontos
```saida
Pontos: 15
```
:::teste A função devolve a soma
```chamada
ganhar_pontos(20, 5)
```
```esperado
25
```
:::teste Começando do zero
```chamada
ganhar_pontos(0, 100)
```
```esperado
100
```
:::fim

:::exercicio linha-sob-medida
titulo: Linha sob medida

Crie a função `linha`, que **devolve** um texto formado por um caractere repetido. Ela tem dois parâmetros opcionais: `caractere`, com padrão `"-"`, e `tamanho`, com padrão `20`.

- `linha()` devolve 20 hifens
- `linha("=")` devolve 20 sinais de igual
- `linha("*", 5)` devolve `"*****"`
- `linha(tamanho=3)` devolve `"---"`

:::inicial
```python
def linha():
    pass
```
:::dica
Os dois parâmetros têm valor padrão: `def linha(caractere="-", tamanho=20):`.
:::dica
Multiplicar um texto por um número repete o texto: `"-" * 3` é `"---"`. O corpo da função é `return caractere * tamanho`.
:::solucao
```python
def linha(caractere="-", tamanho=20):
    return caractere * tamanho
```
Com os dois padrões, a função atende quatro tipos de chamada: sem argumentos, só com o caractere, com os dois, ou só com o tamanho (usando o nome, `linha(tamanho=3)`, para pular o primeiro parâmetro). Ela devolve o texto em vez de mostrar, então serve tanto para `print(linha())` quanto para montar um texto maior, como `linha("=") + "\n" + titulo`.
:::teste Sem argumentos
```chamada
linha()
```
```esperado
"--------------------"
```
:::teste Só o caractere
```chamada
linha("=")
```
```esperado
"===================="
```
:::teste Caractere e tamanho
```chamada
linha("*", 5)
```
```esperado
"*****"
```
:::teste Só o tamanho, com nome
```chamada
linha(tamanho=3)
```
```esperado
"---"
```
:::fim

:::quiz
? Uma variável criada dentro de uma função pode ser usada fora dela?
- Sim, depois que a função for chamada uma vez
+ Não, ela é local e some quando a função termina
- Sim, se o nome começar com letra maiúscula
= Variáveis locais só existem durante a chamada. Para levar um valor para fora, use return.

? Existe `saldo = 100` fora das funções. Dentro de uma função, a linha `saldo = 0` roda. Quanto vale o `saldo` de fora depois disso?
+ 100, porque a função criou uma variável local com o mesmo nome
- 0, porque a função alterou a variável global
- O programa dá erro
= Atribuir dentro da função cria uma variável local nova. A global continua como estava.

? Com `def entrega(valor, taxa=5):`, quanto vale `taxa` na chamada `entrega(30)`?
- 30
- Nada, a chamada dá erro por faltar um argumento
+ 5
= Quando o argumento não é enviado, o parâmetro fica com o valor padrão escrito no def.

? Qual chamada muda só o `tamanho` em `def linha(caractere="-", tamanho=20):`?
- `linha(40)`
+ `linha(tamanho=40)`
- `linha(, 40)`
= Sem nome, o 40 iria para o primeiro parâmetro, o caractere. O argumento com nome vai direto para o parâmetro certo.
:::fim
