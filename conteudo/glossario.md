## Algoritmo

Um algoritmo é uma sequência de passos, em ordem, para resolver um problema. Uma receita de bolo é um algoritmo: ingredientes, passos e um resultado no fim.

Um programa é um algoritmo escrito em uma linguagem que o computador entende. Antes de programar, vale descrever o algoritmo em português, passo a passo.

## API

API é a sigla em inglês de "interface de programação de aplicações". É o conjunto de regras pelo qual um programa pede informações ou serviços a outro programa.

Pense no cardápio de um restaurante: você escolhe pelo cardápio e recebe o prato, sem precisar entrar na cozinha. Quando um aplicativo mostra a previsão do tempo, por exemplo, ele pede os dados à API de um serviço de meteorologia.

## Argumento

Argumento é o valor que você entrega a uma função na hora de chamá-la. Ele vai entre os parênteses. Havendo mais de um, são separados por vírgula.

```python
print("Olá", "mundo")
print(len("banana"))
```

Na primeira linha, `print` recebe dois argumentos. Na segunda, `len` recebe um. Veja também **Parâmetro**.

## Atribuição

Atribuição é o ato de guardar um valor em uma variável, usando o sinal `=`. O nome fica à esquerda, e o valor, à direita.

```python
idade = 30
idade = idade + 1
print(idade)
```

O `=` não significa "é igual a", como na matemática. Significa "guarde este valor neste nome". Para comparar, o Python usa `==`. A aula [Variáveis: guardando valores](/python/variaveis/) explica com calma.

## Biblioteca

Biblioteca é um conjunto de código pronto, feito por outras pessoas, que você usa no seu programa em vez de escrever tudo do zero.

O Python vem com a **biblioteca padrão**, que traz ferramentas para matemática, datas, sorteios, arquivos e muito mais. Outras bibliotecas precisam ser instaladas à parte.

```python
import math
print(math.sqrt(25))
```

## Bloco

Bloco é um grupo de linhas que pertencem juntas a um comando, como um `if`, um `for` ou uma função. No Python, o bloco é marcado pelo recuo no começo das linhas.

```python
nota = 8
if nota >= 6:
    print("Aprovado")
print("Fim")
```

A linha recuada está dentro do bloco do `if` e só roda se a condição for verdadeira. A última linha está fora e roda sempre. Veja também **Indentação**.

## Booleano (bool)

Booleano é o tipo de dado que só tem dois valores: `True` (verdadeiro) e `False` (falso). Toda comparação dá um booleano como resposta.

```python
idade = 20
print(idade >= 18)
print(type(True))
```

No Python, `True` e `False` são escritos com a primeira letra maiúscula.

## Bug

Bug é um defeito no programa: ele faz algo diferente do que deveria. O nome é usado principalmente para o erro de lógica, em que o programa roda sem mensagem de erro, mas dá um resultado errado.

Encontrar e consertar bugs faz parte do trabalho normal de quem programa. Esse trabalho se chama **Depuração (debug)**.

## Chave (de dicionário)

Em um dicionário, a chave é o nome usado para guardar e buscar um valor. Cada chave aparece uma vez só e aponta para um valor.

```python
precos = {"pão": 8, "leite": 5}
print(precos["leite"])
```

Aqui, "pão" e "leite" são as chaves. Pedir uma chave que não existe causa o erro [KeyError](/erros-do-python/keyerror/).

## Classe

Classe é um molde para criar valores de um mesmo tipo, com os dados e as ações que eles têm. Os tipos que você usa desde o início, como texto e número inteiro, são classes que já vêm prontas.

```python
print(type("oi"))
print(type(10))
```

A palavra `class` que aparece na saída indica isso. Criar as próprias classes é um assunto mais avançado, chamado programação orientada a objetos.

## Código-fonte

Código-fonte é o texto do programa, do jeito que foi escrito por uma pessoa em uma linguagem de programação. Em Python, ele fica em arquivos com a extensão `.py`.

Quando um projeto é "de código aberto", o código-fonte dele está publicado para qualquer pessoa ler e estudar.

## Comentário

Comentário é um texto dentro do programa que o Python ignora. Serve para explicar o código a quem vai ler, inclusive você mesmo no futuro. Começa com o símbolo `#` e vai até o fim da linha.

```python
# Calcula o troco de uma compra
troco = 50 - 37.5
print(troco)  # o resultado aparece na tela
```

A aula [Linha por linha: ordem e comentários](/python/ordem-e-comentarios/) mostra quando vale a pena comentar.

## Concatenação

Concatenação é juntar dois ou mais textos em um só, usando o operador `+`.

```python
nome = "Ana"
print("Olá, " + nome + "!")
```

Só funciona entre textos. Tentar juntar um texto com um número causa [TypeError](/erros-do-python/typeerror/). Para misturar os dois, o jeito mais simples é a **f-string**.

## Condição

Condição é uma pergunta que o programa faz e cuja resposta é verdadeiro ou falso. Ela decide se um bloco de código vai rodar ou não.

```python
saldo = 80
if saldo >= 50:
    print("Compra aprovada")
```

A condição aqui é `saldo >= 50`. As aulas do módulo de condições começam em [if: a primeira decisão do programa](/python/if-primeira-decisao/).

## Conjunto (set)

Conjunto é uma coleção de valores **sem repetição** e sem ordem definida. É escrito entre chaves.

```python
frutas = {"uva", "caju", "uva"}
print(len(frutas))
```

O texto "uva" foi escrito duas vezes, mas o conjunto guarda só uma. Conjuntos são úteis para eliminar itens repetidos e para saber rapidamente se um item existe.

## Constante

Constante é um valor que não deve mudar enquanto o programa roda, como a quantidade de dias da semana.

O Python não impede a mudança. Por isso existe uma convenção: nomes de constantes são escritos em letras maiúsculas, para avisar quem lê.

```python
DIAS_DA_SEMANA = 7
print(DIAS_DA_SEMANA * 4)
```

## Depuração (debug)

Depuração é o trabalho de encontrar a causa de um erro e consertá-lo. Em inglês, *debug*.

A técnica mais simples é mostrar os valores das variáveis com `print()` em pontos diferentes do programa, para descobrir onde o resultado deixa de ser o esperado. A aula [Erros são normais](/python/erros-sao-normais/) ensina os primeiros passos.

## Dicionário

Dicionário é uma estrutura que guarda pares de **chave** e **valor**. Em vez de buscar por posição, como na lista, você busca pelo nome da chave.

```python
aluno = {"nome": "Bia", "nota": 9}
print(aluno["nome"])
```

É a escolha natural para dados com nome: o preço de cada produto, o telefone de cada contato.

## Editor de código

Editor de código é o programa usado para escrever programas. Ele é parecido com um editor de texto, com recursos próprios: colore as palavras da linguagem, cuida do recuo e aponta alguns erros enquanto você digita.

Aqui no site, o editor fica dentro da página. No computador, você instala um à sua escolha. Veja também **IDE**.

## Entrada

Entrada é todo dado que chega ao programa vindo de fora: o que a pessoa digita, o conteúdo de um arquivo, uma resposta da internet.

No começo, a entrada mais usada é o teclado, lido com a função `input()`. Aqui no site, o que seria digitado é escrito antes no campo Entradas. Veja **input()** e **Saída (output)**.

## Escopo

Escopo é a região do programa em que uma variável existe e pode ser usada. Uma variável criada dentro de uma função só existe dentro dela.

```python
def dobrar(numero):
    resultado = numero * 2
    return resultado
print(dobrar(4))
```

A variável `resultado` vive só dentro de `dobrar`. Usar esse nome fora da função causaria [NameError](/erros-do-python/nameerror/).

## Exceção

Exceção é o nome técnico do erro que acontece com o programa já rodando, como uma divisão por zero. Quando ninguém trata a exceção, o programa para e mostra a mensagem de erro.

```python
try:
    print(10 / 0)
except ZeroDivisionError:
    print("Não dá para dividir por zero")
```

Com `try` e `except`, o programa reage ao problema em vez de parar. A lista de [erros comuns do Python](/erros-do-python/) explica as exceções mais frequentes.

## Expressão

Expressão é qualquer trecho de código que o Python calcula e transforma em um valor. Uma conta é uma expressão. Uma comparação também.

```python
print(2 + 3 * 4)
print(len("casa") > 3)
```

A primeira expressão vale um número, e a segunda vale `True` ou `False`.

## f-string

f-string é um texto com a letra `f` antes das aspas. Dentro dele, tudo o que estiver entre chaves é calculado e colocado no lugar.

```python
nome = "Leo"
idade = 12
print(f"{nome} tem {idade} anos")
```

É o jeito mais prático de montar frases com variáveis. A aula [f-strings: montando frases com variáveis](/python/f-strings/) mostra tudo o que dá para fazer.

## Float

Float é o tipo de dado dos números com casas decimais, como 2.5 e 3.14. No código, o separador é o ponto, e não a vírgula.

```python
print(7 / 2)
print(type(2.5))
```

A divisão com `/` sempre devolve um float, mesmo quando a conta é exata.

## Framework

Framework é uma estrutura pronta sobre a qual você constrói um programa. Ele já traz a organização e as partes comuns, e você preenche com o que é específico do seu projeto.

A diferença para uma biblioteca: a biblioteca é uma ferramenta que o seu código chama quando precisa. O framework é o esqueleto do projeto, e é ele que chama o seu código. Django e Flask são exemplos de frameworks para fazer sistemas web com Python.

## Front-end e back-end

São as duas metades de um site ou aplicativo. O front-end é a parte que aparece na tela e com a qual a pessoa interage: textos, botões, formulários. O back-end é a parte que fica no servidor: guarda os dados, aplica as regras e responde aos pedidos do front-end.

Em uma loja virtual, a vitrine e o carrinho são front-end. O cálculo do frete e o registro do pedido são back-end. O Python é usado principalmente no back-end.

## Função

Função é um trecho de código com nome, que você escreve uma vez e usa quantas vezes quiser. Ela pode receber valores e devolver um resultado.

```python
def saudacao(nome):
    return "Olá, " + nome
print(saudacao("Rui"))
```

O Python já traz muitas funções prontas, como `print()`, `input()` e `len()`. Com `def`, você cria as suas.

## Git (versionamento)

Versionamento é guardar o histórico de alterações de um projeto: o que mudou, quando e por quê. Com ele dá para voltar a uma versão anterior e trabalhar em equipe sem um apagar o trabalho do outro.

O Git é a ferramenta de versionamento mais usada. Serviços como o GitHub guardam projetos Git na internet. Não é assunto para a primeira semana, mas vale aprender quando seus programas começarem a crescer.

## IDE

IDE é a sigla em inglês de "ambiente de desenvolvimento integrado". É um editor de código que traz junto outras ferramentas, como botão para rodar o programa, depurador e terminal.

O Python vem com uma IDE simples, chamada IDLE. O guia [Como instalar o Python](/guias/como-instalar-o-python/) mostra como usar.

## Importar

Importar é trazer para o seu programa o código de um módulo, com a palavra `import`. Depois disso, você usa o que há no módulo escrevendo o nome dele, um ponto e o que deseja.

```python
import random
print(random.choice(["cara", "coroa"]))
```

Se o Python não encontra o módulo pedido, o erro é [ModuleNotFoundError](/erros-do-python/modulenotfounderror/).

## Indentação

Indentação é o recuo: os espaços no começo da linha. No Python ela tem significado, porque é o recuo que mostra quais linhas estão dentro de um bloco. O padrão é usar 4 espaços por nível.

```python
for vez in range(2):
    print("dentro do laço")
print("fora do laço")
```

Recuo errado causa [IndentationError](/erros-do-python/indentationerror/).

## Índice

Índice é o número da posição de um item em uma lista, em um texto ou em uma tupla. A contagem começa em 0: o primeiro item tem índice 0, o segundo tem índice 1.

```python
frutas = ["uva", "caju", "manga"]
print(frutas[0])
print(frutas[2])
```

Pedir um índice que não existe causa [IndexError](/erros-do-python/indexerror/).

## input()

`input()` é a função do Python que lê o que a pessoa digita. O texto entre os parênteses é a pergunta que aparece na tela.

```python entradas=Marina
nome = input("Qual é o seu nome? ")
print("Olá,", nome)
```

O `input()` sempre devolve um texto, mesmo que a pessoa digite números. Para fazer contas, é preciso converter com `int()` ou `float()`. Veja a aula [input(): lendo o que o usuário digita](/python/input-lendo-dados/).

## Inteiro (int)

Inteiro é o tipo de dado dos números sem casas decimais: 0, 7, 42, -3. No Python, o nome do tipo é `int`.

```python
print(7 // 2)
print(type(42))
```

O operador `//` faz a divisão inteira e descarta o que vem depois da vírgula. Veja também **Float**.

## Interpretador

Interpretador é o programa que lê o seu código e executa o que está escrito. Quando você "instala o Python", o que está instalando é o interpretador.

Aqui no site, o interpretador roda dentro do navegador. Por isso dá para programar sem instalar nada. Para experimentar, use o [interpretador Python online](/interpretador-python-online/).

## Iteração

Iteração é cada volta de um laço. Se um laço repete um bloco 5 vezes, ele faz 5 iterações. "Iterar" sobre uma lista é passar por ela, item por item.

```python
for letra in "oi":
    print(letra)
```

Esse laço faz duas iterações: uma para a letra "o" e outra para a letra "i".

## Laço (loop)

Laço é um comando que repete um bloco de código. Em inglês, *loop*. O Python tem dois: o `for`, que repete uma vez para cada item de uma sequência, e o `while`, que repete enquanto uma condição for verdadeira.

```python
contador = 1
while contador <= 3:
    print(contador)
    contador = contador + 1
```

Um laço cuja condição nunca fica falsa não termina. É o chamado laço infinito.

## Lista

Lista é uma coleção ordenada de valores, guardada em uma única variável. É escrita entre colchetes, com os itens separados por vírgula, e pode crescer, diminuir e ser alterada.

```python
compras = ["arroz", "feijão"]
compras.append("café")
print(compras)
```

Cada item tem uma posição, que começa em 0. Veja **Índice**.

## Método

Método é uma função que pertence a um tipo de valor. Ele é chamado com um ponto depois do valor.

```python
nome = "marina"
print(nome.upper())
print(nome.replace("a", "o"))
```

`upper` e `replace` são métodos dos textos. Listas têm outros métodos, como `append` e `sort`. Chamar um método que o valor não tem causa [AttributeError](/erros-do-python/attributeerror/).

## Módulo

Módulo é um arquivo com código Python feito para ser usado por outros programas. A biblioteca padrão é formada por muitos módulos, como `math`, `random` e `datetime`.

Qualquer arquivo `.py` seu também pode ser um módulo: é assim que programas grandes são divididos em partes. Para usar um módulo, você precisa importar. Veja **Importar**.

## None

`None` é o valor do Python que representa "nada" ou "sem valor". Uma função que não tem `return` devolve `None`.

```python
resultado = print("Oi")
print(resultado)
```

A função `print` mostra o texto na tela, mas não devolve valor nenhum. Por isso a variável `resultado` fica com `None`.

## Operador

Operador é um símbolo que faz uma operação entre valores. Há operadores de conta (`+`, `-`, `*`, `/`), de comparação (`==`, `!=`, `>`, `<`) e lógicos (`and`, `or`, `not`).

```python
print(7 + 2, 7 - 2, 7 * 2, 7 / 2)
print(7 > 2, 7 == 2)
```

A aula [Fazendo contas com Python](/python/contas-com-python/) apresenta os operadores de conta e a ordem em que são calculados.

## Palavra reservada

Palavra reservada é uma palavra que já tem um papel fixo na linguagem, como `if`, `else`, `for`, `while`, `def`, `return`, `True` e `None`. Ela não pode ser usada como nome de variável.

```python
import keyword
print(len(keyword.kwlist))
print(keyword.kwlist[:6])
```

O exemplo mostra quantas palavras reservadas o Python tem e as seis primeiras da lista. Tentar usar uma delas como nome causa [SyntaxError](/erros-do-python/syntaxerror/).

## Parâmetro

Parâmetro é o nome que uma função dá ao valor que vai receber. Ele aparece entre os parênteses na linha do `def`.

```python
def area(largura, altura):
    return largura * altura
print(area(3, 4))
```

`largura` e `altura` são os parâmetros. Os números 3 e 4, passados na chamada, são os argumentos. Veja **Argumento**.

## Programa

Programa é um conjunto de instruções, escritas em uma linguagem de programação, que o computador executa para realizar uma tarefa. Pode ter uma linha ou milhões delas.

Aplicativos, sites, jogos e o sistema do caixa do mercado são programas. A aula [Seu primeiro programa em Python](/python/seu-primeiro-programa/) começa com um de uma linha só.

## Python

Python é uma linguagem de programação de uso geral, gratuita e de código aberto. É conhecida pela escrita simples e é usada em automação de tarefas, análise de dados, inteligência artificial e sistemas web.

A palavra também é usada para o programa que executa o código, o interpretador. O guia [Python serve para quê?](/guias/python-serve-para-que/) mostra os usos da linguagem.

## Retorno (return)

Retorno é o valor que uma função devolve para quem a chamou. Ele é indicado pela palavra `return`, que também encerra a função naquele ponto.

```python
def dobro(numero):
    return numero * 2
print(dobro(21))
```

Mostrar com `print` e devolver com `return` são coisas diferentes. O `print` só exibe na tela. O `return` entrega o valor para o programa continuar usando.

## Saída (output)

Saída é tudo o que o programa entrega para fora: o que aparece na tela, o que é gravado em um arquivo. Em inglês, *output*.

```python
print("Isto é uma saída")
```

No começo, a saída é o que a função `print()` mostra. Aqui no site, os exercícios são corrigidos comparando a saída do seu programa com a saída esperada.

## Sintaxe

Sintaxe é o conjunto de regras de escrita de uma linguagem de programação: onde vão os parênteses, as aspas, os dois-pontos, o recuo. É a gramática da linguagem.

Quando uma linha foge dessas regras, o Python não consegue ler o programa e mostra um [SyntaxError](/erros-do-python/syntaxerror/).

## String

String é o tipo de dado dos textos. É escrita entre aspas, simples ou duplas, e pode conter letras, números, espaços e símbolos. No Python, o nome do tipo é `str`.

```python
cidade = "Belo Horizonte"
print(len(cidade))
print(cidade.upper())
```

Um número entre aspas, como "10", é uma string, e não um número. A aula [Operações com textos](/python/operacoes-com-textos/) mostra o que dá para fazer com strings.

## Terminal

Terminal é uma janela em que você controla o computador digitando comandos, em vez de clicar em ícones. Também é chamado de linha de comando ou prompt.

É pelo terminal que se roda um programa Python salvo no computador, que se confere a versão instalada e que se instalam bibliotecas. O guia [Como instalar o Python](/guias/como-instalar-o-python/) mostra os primeiros comandos.

## Tipo de dado

Tipo de dado é a categoria de um valor. O tipo define o que dá para fazer com ele: números podem ser somados, textos podem ser passados para maiúsculas. Os tipos mais usados no começo são `int`, `float`, `str` e `bool`.

```python
print(type(10), type(2.5))
print(type("dez"), type(True))
```

A função `type()` mostra o tipo de qualquer valor. A aula [Tipos de dados: int, float, str e bool](/python/tipos-de-dados/) apresenta cada um.

## Tupla

Tupla é uma coleção ordenada de valores, parecida com a lista, com uma diferença: depois de criada, não pode ser alterada. É escrita entre parênteses.

```python
ponto = (3, 5)
print(ponto[0])
```

Use tupla para dados que andam juntos e não mudam, como as coordenadas de um ponto ou o dia, o mês e o ano de uma data.

## Variável

Variável é um nome que guarda um valor na memória do computador, para ser usado depois. O valor pode ser trocado ao longo do programa, daí o nome.

```python
preco = 12.5
quantidade = 3
print(preco * quantidade)
```

Uma variável é criada no momento em que recebe um valor pela primeira vez. Veja **Atribuição** e a aula [Variáveis: guardando valores](/python/variaveis/).
