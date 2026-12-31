---
titulo: "Projeto: analisador de texto"
descricao: Construa um analisador de texto em Python que conta palavras, frases e letras, encontra as palavras mais usadas e mostra um relatório organizado.
minutos: 45
status: completo
objetivos:
  - Limpar e separar um texto em palavras
  - Contar ocorrências com dicionário
  - Ordenar resultados por quantidade
  - Montar um relatório formatado
---

## O que você vai construir

Um programa que lê um texto de um arquivo e mostra um raio-x dele: quantas letras, palavras e frases tem, qual é a maior palavra e quais são as palavras mais usadas. Para um poeminha sobre café com pão, o relatório fica assim:

```
Letras: 49
Palavras: 14
Palavras diferentes: 7
Frases: 3
Maior palavra: quero
Mais usadas:
1. café (4)
2. com (3)
3. pão (3)
```

Contar palavras é a base de muita coisa séria: buscadores, corretores de texto, estudos sobre o vocabulário de um autor. O seu programa é uma versão pequena dessas ferramentas, e serve para analisar uma redação, uma letra de música ou um discurso.

## Os requisitos e o plano

1. Separar o texto em palavras, sem pontuação e sem diferença entre maiúsculas e minúsculas.
2. Contar quantas vezes cada palavra aparece.
3. Descobrir as palavras mais usadas.
4. Achar a maior palavra.
5. Ler o texto de um arquivo e mostrar o relatório.

Como no projeto da agenda, cada item vira uma função que **devolve** um valor, e só a última etapa mostra coisas na tela.

| Etapa | Função | Devolve |
|---|---|---|
| 1 | `separar_palavras(texto)` | Lista de palavras limpas |
| 2 | `contar_palavras(texto)` | Dicionário: palavra e quantidade |
| 3 | `mais_usadas(texto, n)` | Lista com as `n` palavras mais frequentes |
| 4 | `maior_palavra(texto)` | A palavra com mais letras |
| 5 | Relatório lido de `texto.txt` | Nada: mostra na tela |

Cada função usa a anterior. Por isso a etapa 1 é a mais importante: se a separação das palavras estiver errada, todo o resto conta errado.

## O problema da limpeza

Separar um texto em palavras parece trabalho para o `split()`, que corta nos espaços e nas quebras de linha. Veja o que acontece:

```python
frase = "Casa nova, vida nova. A casa é sua!"
print(frase.split())
```

Para o computador, `Casa` e `casa` são textos diferentes, por causa da maiúscula. E `nova,` e `nova.` também, por causa da pontuação grudada. Se você contar assim, a mesma palavra aparece em três linhas da contagem.

A limpeza tem dois passos: passar tudo para minúsculas com `lower()` e trocar cada sinal de pontuação por um espaço com `replace()`. Depois disso, o `split()` funciona.

```python
frase = "Casa nova, vida nova. A casa é sua!"

limpa = frase.lower()
limpa = limpa.replace(",", " ")
limpa = limpa.replace(".", " ")
limpa = limpa.replace("!", " ")

print(limpa.split())
```

Na etapa 1 você vai fazer isso com um laço, para não escrever uma linha por sinal. Trocar por espaço, e não por texto vazio, evita grudar palavras em textos como `fim.Começo`.

## Contando com dicionário

Você já viu este padrão na aula de percorrer dicionários. A palavra é a chave e a quantidade é o valor. O `get(palavra, 0)` devolve a quantidade atual, ou zero quando a palavra aparece pela primeira vez:

```python
palavras = ["casa", "nova", "vida", "nova", "a", "casa", "é", "sua"]

contagem = {}
for palavra in palavras:
    contagem[palavra] = contagem.get(palavra, 0) + 1

print(contagem)
```

## Ordenando pela quantidade

Esta é a única ferramenta nova do projeto. O dicionário de contagem não tem ordem de "mais usada". Para descobrir as campeãs, é preciso ordenar os pares pela quantidade.

Primeiro, `contagem.items()` entrega os pares como tuplas `(palavra, quantidade)`. Depois, o `sorted()` aceita um argumento chamado `key` ("chave"), que recebe **uma função**. Para cada item, o `sorted()` chama essa função e ordena pelo valor que ela devolve.

```python
contagem = {"casa": 2, "nova": 2, "vida": 1, "a": 1, "sol": 3}

def pegar_quantidade(par):
    return par[1]

pares = sorted(contagem.items())
print(pares)

pares = sorted(pares, key=pegar_quantidade, reverse=True)
print(pares)

print(pares[:2])
```

Três detalhes:

- Em `key=pegar_quantidade`, o nome da função vai **sem parênteses**. Na aula de funções isso era um erro, porque sem parênteses a função não roda. Aqui é de propósito: você está entregando a função para o `sorted()` chamar quando precisar.
- `pegar_quantidade` recebe um par, como `("casa", 2)`, e devolve o item da posição 1, a quantidade. O `reverse=True` inverte a ordem, da maior para a menor.
- São duas ordenações. A primeira, sem `key`, deixa os pares em ordem alfabética. A segunda ordena pela quantidade e **mantém a ordem anterior nos empates**. Assim, palavras com a mesma quantidade saem em ordem alfabética, e o resultado é sempre o mesmo.

A fatia `pares[:2]` pega os dois primeiros da lista já ordenada.

## O arquivo, aqui no site e no computador

Na última etapa, o programa lê o texto do arquivo `texto.txt`. Aqui no site, quem cria esse arquivo são os testes, antes de rodar o seu programa. O botão **Rodar** executa em uma pasta vazia, então lá o programa cai no aviso de arquivo não encontrado. Para ver o relatório, use o **Verificar**.

No computador, a brincadeira fica boa: salve qualquer texto como `texto.txt` na pasta do programa (uma redação sua, a letra de uma música, um capítulo de livro em domínio público) e rode.

## Depois de terminar

- Ignorar palavras muito comuns, como `o`, `a`, `de`, `e`, `que`, para as mais usadas ficarem mais interessantes.
- Perguntar o nome do arquivo com `input()`.
- Calcular o tamanho médio das palavras e das frases.
- Gravar o relatório em um arquivo `relatorio.txt`.
- Comparar dois textos e mostrar as palavras que só aparecem em um deles (conjuntos resolvem isso em uma linha).

## Resumo

- Antes de contar palavras, limpe o texto: `lower()` e pontuação trocada por espaço.
- `contagem[p] = contagem.get(p, 0) + 1` conta ocorrências com dicionário.
- `sorted(lista, key=funcao, reverse=True)` ordena pelo valor que a função devolve, do maior para o menor.
- Em empates, o `sorted()` mantém a ordem em que os itens já estavam.
- Funções pequenas, cada uma usando a anterior, montam um programa grande.

:::exercicio etapa-1-separar-palavras
titulo: "Etapa 1: separar as palavras"

Crie a função `separar_palavras`, que recebe um texto e devolve a lista das palavras dele, **em minúsculas e sem pontuação**, na ordem em que aparecem.

Os sinais a retirar estão na variável `SINAIS`, no código inicial. Troque cada um deles por um espaço antes de separar. O hífen não está na lista, então `beija-flor` continua sendo uma palavra só.

Exemplo: `separar_palavras("Olá, mundo! Olá?")` devolve `["olá", "mundo", "olá"]`.

:::inicial
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    return texto.split()
```
:::dica
Comece passando o texto para minúsculas e guardando na própria variável: `texto = texto.lower()`.
:::dica
`SINAIS` é um texto, e um `for` percorre um texto caractere por caractere: `for sinal in SINAIS:`. A cada volta, troque aquele sinal por espaço: `texto = texto.replace(sinal, " ")`.
:::dica
Depois do laço, `return texto.split()`. Sem argumento, o `split()` corta em qualquer sequência de espaços e quebras de linha, e não devolve pedaços vazios.
:::solucao
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    texto = texto.lower()
    for sinal in SINAIS:
        texto = texto.replace(sinal, " ")
    return texto.split()
```
O laço passa por cada sinal de `SINAIS` e troca todas as ocorrências dele por espaço. É preciso guardar o resultado de volta em `texto`, porque `replace()` e `lower()` não alteram o texto original: devolvem um texto novo. No fim, o `split()` sem argumento faz a separação. Ele trata vários espaços seguidos como um só e também corta nas quebras de linha, por isso os espaços que entraram no lugar da pontuação não criam palavras vazias. Para um texto vazio, o resultado é uma lista vazia. Os sinais ficam em uma variável separada, e acrescentar um novo, como o travessão, é mexer em um lugar só.
:::teste Frase simples com ponto final
```chamada
separar_palavras("O rato roeu a roupa do rei de Roma.")
```
```esperado
["o", "rato", "roeu", "a", "roupa", "do", "rei", "de", "roma"]
```
:::teste Vírgula, exclamação e interrogação
```chamada
separar_palavras("Olá, mundo! Olá?")
```
```esperado
["olá", "mundo", "olá"]
```
:::teste Duas linhas e parênteses
```chamada
separar_palavras("Bom dia.\nBoa noite (até amanhã).")
```
```esperado
["bom", "dia", "boa", "noite", "até", "amanhã"]
```
:::teste Aspas e dois-pontos
```chamada
separar_palavras('Ela disse: "volto já".')
```
```esperado
["ela", "disse", "volto", "já"]
```
:::teste Texto vazio
```chamada
separar_palavras("")
```
```esperado
[]
```
:::fim

:::exercicio etapa-2-contar-palavras
titulo: "Etapa 2: contar cada palavra"

Crie a função `contar_palavras`, que recebe um texto e devolve um dicionário em que cada chave é uma palavra e o valor é quantas vezes ela aparece. Use a função `separar_palavras`, que já está pronta no código inicial.

Exemplo: `contar_palavras("A casa e a rua.")` devolve `{"a": 2, "casa": 1, "e": 1, "rua": 1}`.

:::inicial
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    texto = texto.lower()
    for sinal in SINAIS:
        texto = texto.replace(sinal, " ")
    return texto.split()


def contar_palavras(texto):
    """Devolve um dicionário com a quantidade de cada palavra do texto."""
    pass
```
:::dica
Comece com um dicionário vazio, `contagem = {}`, e percorra as palavras limpas: `for palavra in separar_palavras(texto):`.
:::dica
A cada palavra, some 1 à quantidade dela: `contagem[palavra] = contagem.get(palavra, 0) + 1`. No fim, fora do laço, `return contagem`.
:::solucao
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    texto = texto.lower()
    for sinal in SINAIS:
        texto = texto.replace(sinal, " ")
    return texto.split()


def contar_palavras(texto):
    """Devolve um dicionário com a quantidade de cada palavra do texto."""
    contagem = {}
    for palavra in separar_palavras(texto):
        contagem[palavra] = contagem.get(palavra, 0) + 1
    return contagem
```
A função não se preocupa com maiúsculas nem pontuação: ela pede as palavras prontas a `separar_palavras` e só conta. O `get(palavra, 0)` resolve os dois casos em uma linha. Na primeira vez que a palavra aparece, ela não está no dicionário, o `get` devolve 0 e a palavra entra com 1. Nas vezes seguintes, o `get` devolve a quantidade atual, que cresce em 1. Sem o `get`, a linha `contagem[palavra] + 1` daria `KeyError` na primeira aparição de cada palavra.
:::teste Uma palavra repetida
```chamada
contar_palavras("A casa e a rua.")
```
```esperado
{"a": 2, "casa": 1, "e": 1, "rua": 1}
```
:::teste Palavra com hífen e pontuação
```chamada
contar_palavras("Tico-tico no fubá, tico-tico!")
```
```esperado
{"tico-tico": 2, "no": 1, "fubá": 1}
```
:::teste Maiúsculas e minúsculas contam juntas
```chamada
contar_palavras("Sol, sol e mar. Mar, sol!")
```
```esperado
{"sol": 3, "e": 1, "mar": 2}
```
:::teste Texto vazio
```chamada
contar_palavras("")
```
```esperado
{}
```
:::fim

:::exercicio etapa-3-mais-usadas
titulo: "Etapa 3: as palavras mais usadas"

Crie a função `mais_usadas`, que recebe um texto e um número `n`, e devolve uma lista com as `n` palavras mais frequentes. Cada item da lista é uma tupla `(palavra, quantidade)`. A ordem é da mais usada para a menos usada, e palavras com a mesma quantidade ficam em ordem alfabética. Se o texto tiver menos de `n` palavras diferentes, a lista traz todas.

Exemplo: `mais_usadas("Sol, sol e mar. Mar, sol!", 2)` devolve `[("sol", 3), ("mar", 2)]`.

As funções das etapas anteriores e a função `pegar_quantidade`, para usar como `key`, já estão no código inicial.

:::inicial
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    texto = texto.lower()
    for sinal in SINAIS:
        texto = texto.replace(sinal, " ")
    return texto.split()


def contar_palavras(texto):
    """Devolve um dicionário com a quantidade de cada palavra do texto."""
    contagem = {}
    for palavra in separar_palavras(texto):
        contagem[palavra] = contagem.get(palavra, 0) + 1
    return contagem


def pegar_quantidade(par):
    """Recebe uma tupla (palavra, quantidade) e devolve a quantidade."""
    return par[1]


def mais_usadas(texto, n):
    """Devolve as n palavras mais frequentes, como tuplas (palavra, quantidade)."""
    pass
```
:::dica
Comece pegando os pares em ordem alfabética: `pares = sorted(contar_palavras(texto).items())`. Essa ordem é a que vai valer nos empates.
:::dica
Agora ordene pela quantidade, da maior para a menor: `pares = sorted(pares, key=pegar_quantidade, reverse=True)`. O nome da função vai sem parênteses.
:::dica
Para devolver só os `n` primeiros, use uma fatia: `return pares[:n]`. Se a lista tiver menos de `n` itens, a fatia devolve o que houver, sem erro.
:::solucao
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    texto = texto.lower()
    for sinal in SINAIS:
        texto = texto.replace(sinal, " ")
    return texto.split()


def contar_palavras(texto):
    """Devolve um dicionário com a quantidade de cada palavra do texto."""
    contagem = {}
    for palavra in separar_palavras(texto):
        contagem[palavra] = contagem.get(palavra, 0) + 1
    return contagem


def pegar_quantidade(par):
    """Recebe uma tupla (palavra, quantidade) e devolve a quantidade."""
    return par[1]


def mais_usadas(texto, n):
    """Devolve as n palavras mais frequentes, como tuplas (palavra, quantidade)."""
    pares = sorted(contar_palavras(texto).items())
    pares = sorted(pares, key=pegar_quantidade, reverse=True)
    return pares[:n]
```
São três linhas, cada uma com um trabalho. A primeira pede a contagem, transforma em pares com `items()` e ordena em ordem alfabética (tuplas são comparadas pelo primeiro item, a palavra). A segunda reordena pela quantidade: o `sorted()` chama `pegar_quantidade` para cada par e usa o número devolvido para decidir a ordem, e o `reverse=True` coloca os maiores na frente. Como o `sorted()` preserva a ordem anterior entre itens empatados, as palavras com a mesma quantidade continuam em ordem alfabética. A terceira corta a lista com uma fatia. Sem a primeira ordenação, a ordem nos empates dependeria da ordem em que as palavras aparecem no texto.
:::teste As duas mais usadas
```chamada
mais_usadas("Sol, sol e mar. Mar, sol!", 2)
```
```esperado
[("sol", 3), ("mar", 2)]
```
:::teste Empate resolvido pela ordem alfabética
```chamada
mais_usadas("o rato roeu a roupa, o rato fugiu e a roupa rasgou", 3)
```
```esperado
[("a", 2), ("o", 2), ("rato", 2)]
```
:::teste Só a campeã
```chamada
mais_usadas("um dois dois três três três", 1)
```
```esperado
[("três", 3)]
```
:::teste Pedido maior que o número de palavras
```chamada
mais_usadas("Sol, sol e mar. Mar, sol!", 5)
```
```esperado
[("sol", 3), ("mar", 2), ("e", 1)]
```
:::fim

:::exercicio etapa-4-maior-palavra
titulo: "Etapa 4: a maior palavra"

Crie a função `maior_palavra`, que recebe um texto e devolve a palavra com mais letras, já limpa (minúscula e sem pontuação). Em caso de empate, vale a que aparece **primeiro** no texto. Para um texto sem palavras, ela devolve um texto vazio, `""`.

Exemplos:

- `maior_palavra("O gato dorme no telhado.")` devolve `"telhado"`
- `maior_palavra("sol mar céu")` devolve `"sol"`

:::inicial
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    texto = texto.lower()
    for sinal in SINAIS:
        texto = texto.replace(sinal, " ")
    return texto.split()


def maior_palavra(texto):
    """Devolve a palavra com mais letras (a primeira, em caso de empate)."""
    pass
```
:::dica
É o padrão do "campeão até agora", que você usou para achar o maior número de uma lista. A diferença é que a comparação é pelo tamanho: `len(palavra) > len(maior)`.
:::dica
Comece com `maior = ""`. O texto vazio tem tamanho zero, então qualquer palavra ganha dele, e ele já é a resposta certa quando não há palavras.
:::dica
Use `>` e não `>=`. Com `>`, uma palavra do mesmo tamanho não toma o lugar da campeã, e a primeira que apareceu continua valendo.
:::solucao
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    texto = texto.lower()
    for sinal in SINAIS:
        texto = texto.replace(sinal, " ")
    return texto.split()


def maior_palavra(texto):
    """Devolve a palavra com mais letras (a primeira, em caso de empate)."""
    maior = ""
    for palavra in separar_palavras(texto):
        if len(palavra) > len(maior):
            maior = palavra
    return maior
```
A variável `maior` guarda a campeã até o momento, e cada palavra a desafia pelo tamanho. Começar com `""` resolve dois problemas de uma vez: não é preciso tratar a primeira palavra de forma especial, e o caso do texto sem palavras já devolve a resposta certa. A escolha entre `>` e `>=` é o que define o desempate: com `>`, só uma palavra estritamente maior assume o posto, então a primeira das empatadas fica. Como a função usa `separar_palavras`, a pontuação grudada não conta como letra: em `telhado.`, o ponto já foi embora.
:::teste Maior no fim da frase
```chamada
maior_palavra("O gato dorme no telhado.")
```
```esperado
"telhado"
```
:::teste Empate: vale a primeira
```chamada
maior_palavra("sol mar céu")
```
```esperado
"sol"
```
:::teste Palavra com hífen e pontuação
```chamada
maior_palavra("Vi um beija-flor, lindo!")
```
```esperado
"beija-flor"
```
:::teste Texto vazio
```chamada
maior_palavra("")
```
```esperado
""
```
:::fim

:::exercicio etapa-5-relatorio
titulo: "Etapa 5: o relatório completo"

Agora junte tudo. O código inicial tem as quatro funções prontas. Falta:

1. `contar_letras(texto)`: devolve quantos caracteres do texto são letras. Lembrete: `caractere.isalpha()` diz se um caractere é uma letra.
2. `contar_frases(texto)`: devolve a soma das quantidades de `.`, `!` e `?` no texto. É uma aproximação simples e boa para textos comuns.
3. O programa principal: ler o arquivo `texto.txt` e mostrar o relatório abaixo. Em `Mais usadas`, entram as 3 primeiras (ou menos, se o texto tiver menos palavras diferentes). Se o arquivo não existir, mostrar só `Arquivo texto.txt não encontrado.`

Para um arquivo com o texto `Chove. Chove muito? Chove demais!`, a saída é:

```saida
Letras: 26
Palavras: 5
Palavras diferentes: 3
Frases: 3
Maior palavra: demais
Mais usadas:
1. chove (3)
2. demais (1)
3. muito (1)
```

:::inicial
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    texto = texto.lower()
    for sinal in SINAIS:
        texto = texto.replace(sinal, " ")
    return texto.split()


def contar_palavras(texto):
    """Devolve um dicionário com a quantidade de cada palavra do texto."""
    contagem = {}
    for palavra in separar_palavras(texto):
        contagem[palavra] = contagem.get(palavra, 0) + 1
    return contagem


def pegar_quantidade(par):
    """Recebe uma tupla (palavra, quantidade) e devolve a quantidade."""
    return par[1]


def mais_usadas(texto, n):
    """Devolve as n palavras mais frequentes, como tuplas (palavra, quantidade)."""
    pares = sorted(contar_palavras(texto).items())
    pares = sorted(pares, key=pegar_quantidade, reverse=True)
    return pares[:n]


def maior_palavra(texto):
    """Devolve a palavra com mais letras (a primeira, em caso de empate)."""
    maior = ""
    for palavra in separar_palavras(texto):
        if len(palavra) > len(maior):
            maior = palavra
    return maior


def contar_letras(texto):
    """Devolve quantos caracteres do texto são letras."""
    pass


def contar_frases(texto):
    """Devolve a quantidade de sinais de fim de frase: ponto, ! e ?"""
    pass


# Programa principal: leia texto.txt e mostre o relatório
```
:::dica
`contar_letras` é um contador com `for caractere in texto:` e `if caractere.isalpha():`. Para `contar_frases`, o método `count()` resolve: `texto.count(".") + texto.count("!") + texto.count("?")`.
:::dica
Leia o arquivo inteiro com `arquivo.read()`, dentro de um `try`, com `except FileNotFoundError:` para o aviso. O relatório pode ficar no bloco `else:` do `try`, que só roda quando a leitura deu certo.
:::dica
As quatro primeiras linhas do relatório: `contar_letras(texto)`, o `len()` da lista de `separar_palavras(texto)`, o `len()` do dicionário de `contar_palavras(texto)` (cada chave é uma palavra diferente) e `contar_frases(texto)`.
:::dica
Para a lista numerada, percorra `mais_usadas(texto, 3)` desempacotando cada tupla: `for palavra, quantidade in mais_usadas(texto, 3):`. Use um contador `posicao`, que começa em 1 e cresce a cada volta, e mostre com `print(f"{posicao}. {palavra} ({quantidade})")`.
:::solucao
```python
SINAIS = '.,;:!?()"'


def separar_palavras(texto):
    """Devolve a lista de palavras do texto, em minúsculas e sem pontuação."""
    texto = texto.lower()
    for sinal in SINAIS:
        texto = texto.replace(sinal, " ")
    return texto.split()


def contar_palavras(texto):
    """Devolve um dicionário com a quantidade de cada palavra do texto."""
    contagem = {}
    for palavra in separar_palavras(texto):
        contagem[palavra] = contagem.get(palavra, 0) + 1
    return contagem


def pegar_quantidade(par):
    """Recebe uma tupla (palavra, quantidade) e devolve a quantidade."""
    return par[1]


def mais_usadas(texto, n):
    """Devolve as n palavras mais frequentes, como tuplas (palavra, quantidade)."""
    pares = sorted(contar_palavras(texto).items())
    pares = sorted(pares, key=pegar_quantidade, reverse=True)
    return pares[:n]


def maior_palavra(texto):
    """Devolve a palavra com mais letras (a primeira, em caso de empate)."""
    maior = ""
    for palavra in separar_palavras(texto):
        if len(palavra) > len(maior):
            maior = palavra
    return maior


def contar_letras(texto):
    """Devolve quantos caracteres do texto são letras."""
    quantidade = 0
    for caractere in texto:
        if caractere.isalpha():
            quantidade = quantidade + 1
    return quantidade


def contar_frases(texto):
    """Devolve a quantidade de sinais de fim de frase: ponto, ! e ?"""
    return texto.count(".") + texto.count("!") + texto.count("?")


def mostrar_relatorio(texto):
    """Mostra na tela o relatório completo do texto."""
    print(f"Letras: {contar_letras(texto)}")
    print(f"Palavras: {len(separar_palavras(texto))}")
    print(f"Palavras diferentes: {len(contar_palavras(texto))}")
    print(f"Frases: {contar_frases(texto)}")
    print(f"Maior palavra: {maior_palavra(texto)}")
    print("Mais usadas:")
    posicao = 1
    for palavra, quantidade in mais_usadas(texto, 3):
        print(f"{posicao}. {palavra} ({quantidade})")
        posicao = posicao + 1


# Programa principal: leia texto.txt e mostre o relatório
try:
    with open("texto.txt", encoding="utf-8") as arquivo:
        texto = arquivo.read()
except FileNotFoundError:
    print("Arquivo texto.txt não encontrado.")
else:
    mostrar_relatorio(texto)
```
O programa principal tem seis linhas: tenta ler o arquivo, avisa se ele não existe e, se a leitura deu certo, chama `mostrar_relatorio`. O `else` do `try` deixa dentro do bloco protegido só a leitura, que é a parte que pode falhar. O relatório foi para uma função própria (isso não era obrigatório, mas deixa o programa principal curto), e cada linha dele só chama uma função e formata o resultado. O número de palavras diferentes sai de graça: é a quantidade de chaves do dicionário de contagem. O número de frases é uma aproximação honesta: reticências contam como três, e uma abreviação como `Sr.` conta como fim de frase. Para textos comuns, chega perto, e melhorar essa regra é um bom desafio. Olhando o código inteiro, quase tudo o que você estudou no curso está aqui: textos, listas, dicionários, tuplas, laços, funções, tratamento de erros e arquivos.
:::teste Texto de uma linha
```arquivo texto.txt
Chove. Chove muito? Chove demais!
```
```saida
Letras: 26
Palavras: 5
Palavras diferentes: 3
Frases: 3
Maior palavra: demais
Mais usadas:
1. chove (3)
2. demais (1)
3. muito (1)
```
:::teste Texto de duas linhas
```arquivo texto.txt
O sabiá canta no quintal. O gato olha o sabiá!
E o sabiá, esperto, voa para o telhado.
```
```saida
Letras: 64
Palavras: 18
Palavras diferentes: 12
Frases: 3
Maior palavra: quintal
Mais usadas:
1. o (5)
2. sabiá (3)
3. canta (1)
```
:::teste Poema de três linhas
```arquivo texto.txt
Café com pão, café com pão.
Quem quer café?
Eu quero café com pão!
```
```saida
Letras: 49
Palavras: 14
Palavras diferentes: 7
Frases: 3
Maior palavra: quero
Mais usadas:
1. café (4)
2. com (3)
3. pão (3)
```
:::teste Texto de uma palavra só
```arquivo texto.txt
silêncio
```
```saida
Letras: 8
Palavras: 1
Palavras diferentes: 1
Frases: 0
Maior palavra: silêncio
Mais usadas:
1. silêncio (1)
```
:::teste O arquivo não existe
```saida
Arquivo texto.txt não encontrado.
```
:::fim

:::quiz
? Por que o texto precisa ser limpo antes de contar as palavras?
- Porque o `split()` dá erro com pontuação
+ Porque `Casa`, `casa` e `casa,` seriam contadas como três palavras diferentes
- Porque arquivos não aceitam letras maiúsculas
= Para o Python, textos com maiúscula ou pontuação diferente são textos diferentes. A limpeza junta as formas da mesma palavra.

? Em `sorted(pares, key=pegar_quantidade, reverse=True)`, por que `pegar_quantidade` vai sem parênteses?
- Porque é um erro de digitação que o Python perdoa
- Porque funções com um parâmetro não precisam de parênteses
+ Porque você está entregando a função para o `sorted()` chamar, e não chamando você mesmo
= O sorted chama a função uma vez para cada item e ordena pelo valor devolvido.

? O que `contagem.get(palavra, 0)` devolve quando a palavra ainda não está no dicionário?
- `None`
+ 0
- Um `KeyError`
= O segundo argumento do get é o valor devolvido quando a chave não existe. Com zero, a soma de 1 funciona na primeira aparição.

? Neste projeto, qual função as outras usam como base?
+ `separar_palavras`
- `maior_palavra`
- `mais_usadas`
= Contar, achar a maior e ordenar dependem da lista de palavras limpas. Um erro nela aparece em todo o relatório.
:::fim
