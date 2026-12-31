---
titulo: "Textos por dentro: posições e fatias"
descricao: Um texto é uma sequência de caracteres. Aprenda a acessar letras pelo índice, a pegar pedaços com fatias e por que textos não podem ser alterados.
minutos: 25
status: completo
objetivos:
  - Acessar caracteres pelo índice
  - Pegar pedaços de um texto com fatias
  - Inverter um texto
  - Entender que textos são imutáveis
---

## Um texto é uma sequência

Você usa textos desde a primeira aula, sempre como um bloco inteiro: mostrar, juntar, comparar. Agora que conhece as listas, dá para olhar um texto **por dentro**.

Um texto (`str`) é uma sequência de **caracteres**: letras, números, espaços, sinais de pontuação. Cada caractere tem a sua posição, e quase tudo o que você aprendeu sobre índices e fatias de listas vale aqui também.

```python
palavra = "Python"

print(palavra[0])
print(palavra[1])
print(palavra[-1])
print(len(palavra))
```

| Índice | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Caractere | P | y | t | h | o | n |
| Índice negativo | -6 | -5 | -4 | -3 | -2 | -1 |

- O primeiro caractere está no índice **0**.
- O último está no índice `-1`, ou em `len(palavra) - 1`.
- O resultado de `palavra[0]` é um texto de um caractere só.

Espaços e pontuação também ocupam posição:

```python
frase = "Bom dia!"

print(frase[3])
print(frase[4])
print(frase[-1])
print(len(frase))
```

O índice 3 é o espaço entre as palavras (por isso a primeira linha da saída parece vazia). A frase tem 8 caracteres, contando o espaço e a exclamação.

## Fatias de texto

A fatia funciona como nas listas: `texto[inicio:fim]`, em que o início entra e o fim não. A diferença é que o resultado é um **texto**, e não uma lista.

Muitos dados do dia a dia têm formato fixo, e a fatia separa as partes. Uma data escrita como dia, mês e ano:

```python
data = "25/12/2024"

dia = data[:2]
mes = data[3:5]
ano = data[6:]

print(dia)
print(mes)
print(ano)
```

| Índice | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Caractere | 2 | 5 | / | 1 | 2 | / | 2 | 0 | 2 | 4 |

- `data[:2]` pega os 2 primeiros caracteres.
- `data[3:5]` pega os índices 3 e 4, pulando a barra do índice 2.
- `data[6:]` pega do índice 6 até o fim. Também daria certo com `data[-4:]`, os 4 últimos.

> [!nota] O pedaço `"25"` continua sendo texto. Para fazer conta com ele, converta: `int(data[:2])`.

As fatias com conta resolvem problemas práticos. Sites costumam esconder o número do cartão e mostrar só os 4 últimos dígitos:

```python entradas=4539123456781234
cartao = input("Número do cartão: ")

escondidos = len(cartao) - 4
print("*" * escondidos + cartao[-4:])
```

O programa repete o asterisco para cada dígito escondido e junta os 4 últimos caracteres. O `input()` devolve texto, e por isso o número já chega pronto para ser fatiado.

## O passo e o texto invertido

O terceiro número da fatia é o passo, como nas listas:

```python
palavra = "paralelepípedo"

print(palavra[::2])
print(palavra[::-1])
```

A fatia `[::-1]` percorre o texto de trás para a frente e devolve o texto **invertido**. Vale decorar: é a forma mais curta de inverter um texto em Python.

Isso permite um teste clássico. Um **palíndromo** é uma palavra que fica igual quando lida ao contrário, como `arara` e `osso`. Basta comparar o texto com ele mesmo invertido:

```python
palavra = "arara"

print(palavra[::-1])
print(palavra == palavra[::-1])
```

## Textos são imutáveis

Aqui está a grande diferença entre textos e listas. Em uma lista, você troca um item pelo índice. Em um texto, **não**:

```python erro=TypeError
nome = "Pedro"
nome[0] = "C"
```

Um texto, depois de criado, não pode ser alterado por dentro. Diz-se que ele é **imutável**. Nenhum comando muda um caractere, apaga um pedaço ou acrescenta algo a um texto que já existe.

Então como "mudar" um texto? Você monta um **texto novo**, com fatias do antigo e o que quiser no meio, e guarda na variável:

```python
nome = "Pedro"
nome = "C" + nome[1:]
print(nome)
```

`nome[1:]` é `edro`. Juntando `C` na frente, nasce o texto `Cedro`, que substitui o anterior na variável. O texto antigo não foi alterado: foi trocado por outro.

| | Lista | Texto |
|---|---|---|
| Acessar pelo índice | sim | sim |
| Fatias | sim | sim |
| Tamanho com `len()` | sim | sim |
| Trocar um item pelo índice | sim | **não** |
| `append()`, `remove()`, `sort()` | sim | **não** |

## IndexError também existe em textos

Pedir um índice que não existe dá o mesmo erro das listas:

```python erro=IndexError
palavra = "sol"
print(palavra[3])
```

Um caso que pega muita gente: o texto vazio. Se a pessoa não digitar nada, o `input()` devolve `""`, que não tem nem o índice 0. Um programa que usa `texto[0]` sem conferir pode parar com `IndexError`.

As fatias, como nas listas, nunca dão esse erro. Elas entregam o que existir:

```python
palavra = "sol"

print(palavra[:10])
print(len(palavra[5:]))
```

A segunda fatia não achou nenhum caractere e devolveu um texto vazio, de tamanho 0.

## Erros comuns

Tentar fatiar um número. Índice e fatia são coisas de sequência, e um `int` não é uma sequência:

```python erro=TypeError
ano = 2024
print(ano[:2])
```

Converta para texto antes: `str(ano)[:2]`.

Esquecer que o resultado da fatia é texto. Somar dois pedaços de texto junta os dois, em vez de fazer a conta:

```python
data = "25/12/2024"
print(data[:2] + data[3:5])
print(int(data[:2]) + int(data[3:5]))
```

Esperar que a fatia mude a variável. A fatia devolve um texto novo. Se você não guardar, ele se perde:

```python
nome = "Fernanda"
nome[:3]
print(nome)

apelido = nome[:3]
print(apelido)
```

## Resumo

- Um texto é uma sequência de caracteres, com índices a partir do 0, como uma lista.
- `texto[0]` é o primeiro caractere e `texto[-1]` é o último. `len(texto)` é o tamanho.
- `texto[inicio:fim]` devolve um pedaço do texto. O fim não entra.
- `texto[::-1]` devolve o texto invertido.
- Textos são imutáveis: `texto[0] = "x"` dá `TypeError`. Para mudar, monte um texto novo.
- Índice que não existe dá `IndexError`. Fatias não dão erro.

:::exercicio primeira-e-ultima-letra
titulo: A primeira e a última letra

Leia uma palavra e mostre a primeira e a última letra dela.

Para a entrada `brasil`, a saída é:

```saida
Primeira: b
Última: l
```

:::inicial
```python
palavra = input("Palavra: ")

```
:::dica
A primeira letra está no índice 0: `palavra[0]`.
:::dica
A última está no índice `-1`, qualquer que seja o tamanho da palavra: `palavra[-1]`.
:::solucao
```python
palavra = input("Palavra: ")

print(f"Primeira: {palavra[0]}")
print(f"Última: {palavra[-1]}")
```
O índice 0 pega o primeiro caractere e o índice `-1` pega o último, contando de trás para a frente. Em uma palavra de uma letra só, as duas linhas mostram a mesma letra, porque o primeiro caractere também é o último. O `-1` dispensa a conta `len(palavra) - 1`, que daria o mesmo resultado.
:::teste brasil
```entrada
brasil
```
```saida
Primeira: b
Última: l
```
:::teste Palavra com acento
```entrada
maracujá
```
```saida
Primeira: m
Última: á
```
:::teste Uma letra só
```entrada
a
```
```saida
Primeira: a
Última: a
```
:::fim

:::exercicio ddd-do-telefone
titulo: O DDD do telefone

Leia um telefone escrito sempre neste formato: DDD de dois dígitos entre parênteses, um espaço e o número. Exemplo: `(11) 98765-4321`. Mostre o DDD e o número em linhas separadas.

Para a entrada `(11) 98765-4321`, a saída é:

```saida
DDD: 11
Número: 98765-4321
```

:::inicial
```python
telefone = input("Telefone: ")

```
:::dica
Conte os índices: o `(` está no índice 0, os dois dígitos do DDD estão nos índices 1 e 2, o `)` no índice 3 e o espaço no índice 4.
:::dica
O DDD é a fatia que começa no índice 1 e para antes do 3: `telefone[1:3]`.
:::dica
O número começa no índice 5 e vai até o fim: `telefone[5:]`.
:::solucao
```python
telefone = input("Telefone: ")

ddd = telefone[1:3]
numero = telefone[5:]

print(f"DDD: {ddd}")
print(f"Número: {numero}")
```
Como o formato é fixo, as posições são sempre as mesmas. A fatia `[1:3]` pega os índices 1 e 2, que são os dois dígitos do DDD, deixando os parênteses de fora. A fatia `[5:]` pula o parêntese de fechamento e o espaço e leva tudo o que sobra. Por não ter fim, ela funciona tanto para celular (9 dígitos) quanto para telefone fixo (8 dígitos).
:::teste Celular de São Paulo
```entrada
(11) 98765-4321
```
```saida
DDD: 11
Número: 98765-4321
```
:::teste Fixo de Fortaleza
```entrada
(85) 3232-1010
```
```saida
DDD: 85
Número: 3232-1010
```
:::teste Celular de Manaus
```entrada
(92) 91234-0000
```
```saida
DDD: 92
Número: 91234-0000
```
:::fim

:::exercicio de-tras-para-frente
titulo: De trás para a frente

Leia uma palavra ou frase e mostre o texto invertido, do último caractere para o primeiro.

Para a entrada `amor`, a saída é:

```saida
roma
```

:::inicial
```python
texto = input("Texto: ")

```
:::dica
Uma fatia com passo negativo percorre o texto de trás para a frente.
:::dica
A fatia é `texto[::-1]`: sem início, sem fim e com passo `-1`.
:::solucao
```python
texto = input("Texto: ")

print(texto[::-1])
```
Na fatia `[::-1]`, o início e o fim ficam vazios, o que quer dizer "o texto inteiro". O passo `-1` faz a fatia andar da direita para a esquerda. O resultado é um texto novo com os mesmos caracteres na ordem contrária, incluindo espaços. A variável `texto` continua com o valor original, porque textos não são alterados.
:::teste amor
```entrada
amor
```
```saida
roma
```
:::teste Uma frase
```entrada
bom dia
```
```saida
aid mob
```
:::teste Python
```entrada
Python
```
```saida
nohtyP
```
:::fim

:::exercicio palindromo
titulo: É um palíndromo?

Um palíndromo é uma palavra que fica igual quando lida de trás para a frente, como `arara`. Leia uma palavra, escrita em letras minúsculas e sem espaços, e diga se ela é um palíndromo.

Para a entrada `arara`, a saída é:

```saida
arara é um palíndromo
```

Para a entrada `casa`, a saída é:

```saida
casa não é um palíndromo
```

:::inicial
```python
palavra = input("Palavra: ")

```
:::dica
Monte a palavra invertida com a fatia `[::-1]` e guarde em outra variável.
:::dica
A palavra é um palíndromo quando ela é igual à sua versão invertida: `if palavra == invertida:`.
:::dica
Use `if` e `else`, com uma f-string para cada frase.
:::solucao
```python
palavra = input("Palavra: ")

invertida = palavra[::-1]

if palavra == invertida:
    print(f"{palavra} é um palíndromo")
else:
    print(f"{palavra} não é um palíndromo")
```
A fatia `[::-1]` cria a palavra de trás para a frente. Se as duas versões forem iguais, caractere por caractere, a palavra é um palíndromo. A comparação com `==` já olha o texto inteiro, sem precisar de laço. Uma palavra de uma letra só é sempre palíndromo, porque invertida continua igual.
:::teste arara
```entrada
arara
```
```saida
arara é um palíndromo
```
:::teste casa
```entrada
casa
```
```saida
casa não é um palíndromo
```
:::teste osso
```entrada
osso
```
```saida
osso é um palíndromo
```
:::teste Quase palíndromo
```entrada
arame
```
```saida
arame não é um palíndromo
```
:::fim

:::quiz
? Com `palavra = "casa"`, o que é `palavra[1]`?
- c
+ a
- s
= Os índices começam do zero. O índice 1 é o segundo caractere.

? Com `texto = "abacaxi"`, o que é `texto[:3]`?
+ aba
- abac
- axi
= A fatia começa do início e para antes do índice 3. São os três primeiros caracteres.

? O que acontece em `nome[0] = "J"`, se `nome` é um texto?
- A primeira letra é trocada por J
- Um J é colocado antes do nome
+ O programa para com TypeError
= Textos são imutáveis. Para mudar, monte um texto novo: `"J" + nome[1:]`.

? O que `"roma"[::-1]` devolve?
- roma
+ amor
- Um erro
= A fatia com passo -1 percorre o texto de trás para a frente e devolve o texto invertido.
:::fim
