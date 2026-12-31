---
titulo: "ValueError no Python: o que é e como resolver"
descricao: "ValueError: invalid literal for int() aparece quando o tipo está certo, mas o conteúdo não serve. Veja as causas mais comuns, com exemplos e correções."
erro: ValueError
resumo: "O tipo do valor está certo, mas o conteúdo não serve para a operação, como converter o texto abc em número com int()."
ordem: 5
---

## O que é o ValueError

`ValueError` quer dizer **erro de valor**. Ele aparece quando uma função recebe um valor do tipo certo, mas com um conteúdo que ela não consegue usar.

O exemplo mais comum: a função `int()` transforma texto em número inteiro. O texto "42" ela converte sem problema. O texto "quarenta e dois" também é um texto, só que não dá para transformar em número. O tipo está certo, o valor não.

Quase sempre este erro aparece em programas que leem dados com `input()`, porque não dá para controlar o que a pessoa vai digitar.

## Como é a mensagem

```
Traceback (most recent call last):
  File "programa.py", line 1, in <module>
    idade = int(input("Idade: "))
ValueError: invalid literal for int() with base 10: 'vinte'
```

A mensagem `invalid literal for int() with base 10: 'vinte'` significa "valor inválido para `int()` na base 10: 'vinte'". Base 10 é o sistema de numeração comum, com os dígitos de 0 a 9.

O trecho mais útil está no fim, entre aspas simples: é **exatamente** o texto que o Python tentou converter. Olhe com atenção, porque ali aparecem espaços, vírgulas e letras que você não esperava.

| Mensagem em inglês | Tradução |
|---|---|
| `invalid literal for int() with base 10` | o texto não é um número inteiro válido |
| `could not convert string to float` | não foi possível converter o texto em número decimal |
| `not enough values to unpack` | faltaram valores para distribuir entre as variáveis |
| `too many values to unpack` | sobraram valores para distribuir entre as variáveis |

## Causas mais comuns

### 1. Letras onde deveria haver um número

```python erro=ValueError entradas=vinte
idade = int(input("Quantos anos você tem? "))
print("No ano que vem você terá", idade + 1)
```

A pessoa digitou "vinte" por extenso, e `int()` só entende dígitos. Com a entrada certa, o mesmo programa funciona:

```python entradas=20
idade = int(input("Quantos anos você tem? "))
print("No ano que vem você terá", idade + 1)
```

O mesmo acontece quando o texto mistura número e letras, como "20 anos" ou "R$ 20". Para `int()`, o texto precisa ter só os dígitos (e, se for o caso, um sinal de menos na frente).

### 2. Número com casas decimais dentro de int()

`int()` não aceita texto com ponto decimal. A mensagem mostra o texto recusado: `invalid literal for int() with base 10: '7.5'`.

```python erro=ValueError entradas=7.5
nota = int(input("Nota da prova: "))
print("Nota registrada:", nota)
```

Para números com casas decimais, a função certa é `float()`:

```python entradas=7.5
nota = float(input("Nota da prova: "))
print("Nota registrada:", nota)
```

### 3. Vírgula no lugar do ponto

No Brasil escrevemos 3,50. No Python, o separador decimal é o ponto. Com vírgula, a mensagem é `could not convert string to float: '3,50'`.

```python erro=ValueError entradas=3,50
preco = float(input("Preço do pão: "))
print("Dois pães custam", preco * 2)
```

Uma solução é pedir que a pessoa digite com ponto. Outra, mais gentil, é trocar a vírgula por ponto antes de converter, com o método `replace()`:

```python entradas=3,50
texto = input("Preço do pão: ")
preco = float(texto.replace(",", "."))
print("Dois pães custam", preco * 2)
```

### 4. Entrada vazia

Se a pessoa aperta <kbd>Enter</kbd> sem digitar nada, o `input()` devolve um texto vazio. A mensagem termina com duas aspas sem nada dentro: `invalid literal for int() with base 10: ''`.

```python erro=ValueError
quantidade = int("")
print(quantidade)
```

O conserto é conferir se veio alguma coisa antes de converter:

```python
texto = ""
if texto == "":
    quantidade = 0
else:
    quantidade = int(texto)
print(quantidade)
```

### 5. Quantidade errada de valores para as variáveis

Dá para preencher várias variáveis de uma vez, desde que a quantidade de valores seja igual à de variáveis. Se faltar, a mensagem é `not enough values to unpack` ("faltaram valores para desempacotar"). Se sobrar, `too many values to unpack`.

```python erro=ValueError
nome, sobrenome = "Marina".split()
print(sobrenome)
```

O método `split()` separa o texto nos espaços. Como "Marina" não tem espaço, ele devolve um valor só, e ficam duas variáveis para preencher.

```python
nome, sobrenome = "Marina Souza".split()
print(sobrenome)
```

## Como resolver, passo a passo

1. Leia o fim da mensagem: o texto entre aspas simples é o valor que causou o erro.
2. Compare esse texto com o que a função esperava. Tem letra? Espaço no meio? Vírgula? Está vazio?
3. Se o número pode ter casas decimais, troque `int()` por `float()`.
4. Se o valor veio do `input()`, rode de novo e confira o que foi digitado. Aqui no site, confira o campo Entradas: cada linha dele responde a um `input()`, na ordem.
5. Se o erro fala em `unpack`, conte as variáveis do lado esquerdo do `=` e os valores do lado direito.
6. Ainda em dúvida? Mostre o valor com `print()` na linha anterior à do erro para ver exatamente o que chegou ali.

## Como evitar

- Diga na pergunta do `input()` o formato esperado: "Digite sua idade (só números): ".
- Use `float()` sempre que o valor puder ter casas decimais, como preços, notas e medidas.
- Para dinheiro digitado com vírgula, troque a vírgula por ponto antes de converter.
- Em programas maiores, trate o erro com `try` e `except ValueError`: o programa avisa a pessoa e pede o valor de novo, em vez de parar.

Um exemplo dessa última ideia, para você rodar e depois testar com outras entradas:

```python entradas=dez
texto = input("Digite um número inteiro: ")
try:
    numero = int(texto)
    print("O dobro é", numero * 2)
except ValueError:
    print("Isso não é um número inteiro:", texto)
```

## Para continuar

- [Convertendo tipos: int(), float() e str()](/python/conversao-de-tipos/) explica cada conversão e o que ela aceita.
- [Lendo números com input()](/python/input-com-numeros/) mostra o caminho completo da leitura até a conta.
- [input(): lendo o que o usuário digita](/python/input-lendo-dados/) explica o campo Entradas do site.
- A mensagem fala em tipos (`str`, `int`) e não em um valor específico? Veja [TypeError](/erros-do-python/typeerror/).
- O programa parou pedindo uma entrada que não existe? Veja [EOFError](/erros-do-python/eoferror/).

:::faq
P: O que significa invalid literal for int() with base 10?
R: Significa que o texto passado para int() não é um número inteiro válido. O texto recusado aparece entre aspas simples no fim da mensagem. As causas mais comuns são letras, espaços no meio, ponto ou vírgula decimal e texto vazio.

P: Como converter um número com vírgula, como 3,50?
R: O Python só aceita ponto como separador decimal. Troque a vírgula por ponto antes de converter, com float(texto.replace(",", ".")), ou peça que o valor seja digitado com ponto.

P: Por que int("7.5") dá erro, se 7.5 é um número?
R: Porque int() só converte textos que representam números inteiros. Para textos com casas decimais, use float("7.5"). Se depois você quiser só a parte inteira, aplique int() sobre o resultado: int(float("7.5")) dá 7.

P: Como impedir que o programa pare quando a pessoa digita algo errado?
R: Coloque a conversão dentro de um bloco try e trate o problema em um except ValueError. Assim o programa pode mostrar um aviso e seguir em frente, ou pedir o valor novamente.
:::fim
