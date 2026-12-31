---
titulo: Percorrendo textos letra por letra
descricao: Use for para passar por cada caractere de um texto, conte vogais, valide entradas e monte novos textos passo a passo.
minutos: 25
status: completo
objetivos:
  - Percorrer um texto com for
  - Contar e filtrar caracteres
  - Montar um texto novo dentro do laço
  - Usar isdigit, isalpha e outros testes
---

## Um caractere de cada vez

O `for` percorre qualquer sequência. Você já usou com `range()` e com listas. Como um texto é uma sequência de caracteres, ele também pode ser percorrido:

```python
palavra = "café"

for letra in palavra:
    print(letra)
```

A cada volta, a variável `letra` recebe o próximo caractere, na ordem. Espaços e pontuação também são caracteres e também ganham a sua volta.

Os métodos da aula passada resolvem muita coisa sem laço: `count()` conta, `replace()` troca. O laço entra quando a regra é sua: contar um **grupo** de letras, conferir caractere por caractere, montar um texto com uma lógica que nenhum método pronto tem.

## Contando com uma condição

É o padrão do contador, com o texto no lugar da lista. Quantos sinais de pontuação tem esta frase?

```python
frase = "Oi, tudo bem? Que bom! Até logo."

sinais = 0
for caractere in frase:
    if caractere in ".,!?":
        sinais += 1

print(f"Sinais de pontuação: {sinais}")
```

A condição usa um truque muito útil. O `in` pergunta se o caractere aparece dentro do texto `".,!?"`, que funciona como uma lista de opções. É o mesmo que escrever quatro comparações ligadas por `or`, só que em uma linha curta.

> [!dica] Para testar se um caractere pertence a um grupo, escreva o grupo como um texto e use `in`: `letra in "aeiou"`, `digito in "0123456789"`.

## Montando um texto novo

Textos são imutáveis, então não dá para alterar um caractere no lugar. O jeito é construir **outro texto**, caractere por caractere. É um acumulador, só que de texto: começa vazio (`""`) e cresce com `+=`.

Este programa esconde as vogais de uma palavra, como em um jogo de adivinhar:

```python
palavra = "abacaxi"

escondida = ""
for letra in palavra:
    if letra in "aeiou":
        escondida += "_"
    else:
        escondida += letra

print(escondida)
```

Os três momentos de sempre: o texto novo nasce vazio antes do laço, ganha um caractere por volta e é mostrado no fim. Em cada volta, o `if` decide **o que** entra: o próprio caractere ou um substituto.

Para **remover** caracteres, basta não acrescentar. Só entra no texto novo quem passa no teste:

```python
telefone = "(11) 98765-4321"

so_digitos = ""
for caractere in telefone:
    if caractere in "0123456789":
        so_digitos += caractere

print(so_digitos)
```

## Perguntas sobre caracteres: isdigit(), isalpha() e outros

Conferir se um caractere é um dígito é tão comum que existe método pronto. Os métodos que começam com `is` ("é") fazem uma pergunta e respondem `True` ou `False`:

```python
print("7".isdigit())
print("a".isdigit())
print("a".isalpha())
print("A".isupper())
print("a".isupper())
print(" ".isspace())
```

| Método | Pergunta |
|---|---|
| `isdigit()` | é dígito, de 0 a 9? |
| `isalpha()` | é letra? (letras com acento contam) |
| `isupper()` | é letra maiúscula? |
| `islower()` | é letra minúscula? |
| `isspace()` | é espaço? |

O exemplo do telefone fica mais limpo com `isdigit()`:

```python
telefone = "(11) 98765-4321"

so_digitos = ""
for caractere in telefone:
    if caractere.isdigit():
        so_digitos += caractere

print(so_digitos)
```

Esses métodos também funcionam em um texto inteiro. Nesse caso respondem `True` só quando **todos** os caracteres passam no teste:

```python
print("2024".isdigit())
print("20a4".isdigit())
print("".isdigit())
```

Isso dá um jeito de conferir uma entrada **antes** de converter, e evitar o `ValueError` do `int()`:

```python entradas=doze
texto = input("Sua idade: ")

if texto.isdigit():
    idade = int(texto)
    print(f"No ano que vem: {idade + 1}")
else:
    print("Digite a idade só com números.")
```

> [!nota] O `isdigit()` só aceita dígitos. O sinal de menos e o ponto não são dígitos, então `"-5".isdigit()` e `"3.5".isdigit()` dão `False`.

## Existe pelo menos um?

Outra pergunta frequente: o texto tem **algum** caractere de certo tipo? A técnica usa uma variável que guarda `True` ou `False`. Ela começa em `False` ("ainda não achei") e vira `True` quando o laço encontra o que procura:

```python
codigo = "abc7xyz"

tem_numero = False
for caractere in codigo:
    if caractere.isdigit():
        tem_numero = True

if tem_numero:
    print("O código tem número.")
else:
    print("O código não tem número.")
```

Repare que o laço **só** muda a variável para `True`, nunca de volta para `False`. Não existe `else` dentro do laço. Com um `else: tem_numero = False`, a resposta dependeria apenas do último caractere.

Como uma ocorrência já responde a pergunta, você pode colocar um `break` depois de `tem_numero = True` para o laço parar de procurar.

## Percorrendo as palavras de uma frase

O `for` em um texto anda de caractere em caractere. Para andar de **palavra em palavra**, transforme a frase em lista com `split()` e percorra a lista:

```python
frase = "devagar se vai ao longe"

for palavra in frase.split():
    print(f"{palavra} tem {len(palavra)} letras")
```

Dentro do laço, cada `palavra` é um texto, com os seus índices. `palavra[0]` é a inicial de cada uma.

## Erros comuns

Esquecer de criar o texto vazio antes do laço. O `+=` precisa de um texto que já exista:

```python erro=NameError
for letra in "sol":
    invertida += letra
```

Achar que mudar a variável do laço muda o texto. A variável recebe uma cópia do caractere, e o texto original é imutável:

```python
nome = "ana"

for letra in nome:
    letra = letra.upper()

print(nome)
```

Para ter o texto alterado, acumule em um texto novo, ou use o método direto: `nome.upper()`.

Escrever `or` pela metade. A condição abaixo parece perguntar "é a ou é e?", mas o lado direito do `or` é só o texto `"e"`, sem comparação. Para o Python, um texto que não é vazio vale como verdadeiro, e a condição é verdadeira para **qualquer** letra:

```python
contador = 0

for letra in "xyz":
    if letra == "a" or "e":
        contador += 1

print(contador)
```

Nenhuma das três letras é `a` ou `e`, e mesmo assim o contador chegou a 3. O certo é `letra == "a" or letra == "e"`, ou a forma curta: `letra in "ae"`.

## Resumo

- `for letra in texto:` percorre o texto, um caractere por volta, incluindo espaços e pontuação.
- `caractere in "aeiou"` testa se o caractere pertence a um grupo.
- Para montar um texto novo: comece com `""` e acrescente com `+=` dentro do laço.
- `isdigit()`, `isalpha()`, `isupper()`, `islower()` e `isspace()` respondem `True` ou `False`.
- `texto.isdigit()` confere uma entrada antes do `int()`.
- Para saber se existe pelo menos um: uma variável começa em `False` e vira `True` dentro do laço.
- `for palavra in frase.split():` percorre a frase palavra por palavra.

:::exercicio contar-vogais
titulo: Conte as vogais

Leia uma frase e mostre quantas vogais ela tem. Conte `a`, `e`, `i`, `o` e `u`, maiúsculas ou minúsculas. Letras com acento não entram na contagem.

Para a entrada `O Brasil tem muitas praias`, a saída é:

```saida
Vogais: 10
```

:::inicial
```python
frase = input("Frase: ")

```
:::dica
É um contador: começa em 0, e o laço `for letra in frase:` passa por cada caractere.
:::dica
Para saber se a letra é vogal, use `in` com o grupo de vogais: `if letra in "aeiou":`.
:::dica
Para contar também as maiúsculas, percorra a frase já convertida, `for letra in frase.lower():`, ou coloque as maiúsculas no grupo: `"aeiouAEIOU"`.
:::solucao
```python
frase = input("Frase: ")

vogais = 0
for letra in frase.lower():
    if letra in "aeiou":
        vogais += 1

print(f"Vogais: {vogais}")
```
O laço percorre a frase em minúsculas, assim o `O` do começo vira `o` e é contado. Para cada caractere, o `in` pergunta se ele está no grupo `"aeiou"`. Espaços, consoantes e sinais não estão, e passam sem mexer no contador. O método `count()` sozinho não resolveria, porque conta um trecho só por vez. Com o laço, uma única passada conta as cinco vogais.
:::teste O Brasil tem muitas praias
```entrada
O Brasil tem muitas praias
```
```saida
Vogais: 10
```
:::teste Sem vogais
```entrada
Hmm... 123
```
```saida
Vogais: 0
```
:::teste Só vogais maiúsculas
```entrada
AEIOU
```
```saida
Vogais: 5
```
:::teste Uma palavra
```entrada
paralelepipedo
```
```saida
Vogais: 7
```
:::fim

:::exercicio remover-espacos
titulo: Sem os espaços

Leia um texto e mostre ele sem nenhum espaço. Resolva percorrendo o texto com `for` e montando um texto novo, **sem usar** `replace()`.

Para a entrada `quem tem boca vai a Roma`, a saída é:

```saida
quemtembocavaiaRoma
```

:::inicial
```python
texto = input("Texto: ")

```
:::dica
Comece com um texto vazio: `resultado = ""`. Ele vai receber os caracteres aprovados.
:::dica
Percorra o texto. Se o caractere **não** for um espaço, acrescente ao resultado.
:::dica
A condição é `if caractere != " ":` e, dentro dela, `resultado += caractere`. O `print(resultado)` fica depois do laço.
:::solucao
```python
texto = input("Texto: ")

resultado = ""
for caractere in texto:
    if caractere != " ":
        resultado += caractere

print(resultado)
```
O texto novo começa vazio e recebe, um por um, os caracteres que não são espaço. Os espaços simplesmente não são acrescentados, e é assim que eles "somem". O texto original não muda em nenhum momento. Essa é a receita para qualquer filtro de caracteres: trocando a condição, você remove vogais, deixa só os dígitos ou tira a pontuação.
:::teste Um ditado
```entrada
quem tem boca vai a Roma
```
```saida
quemtembocavaiaRoma
```
:::teste Sem espaço nenhum
```entrada
Python
```
```saida
Python
```
:::teste Um CPF com espaços
```entrada
123 456 789 00
```
```saida
12345678900
```
:::fim

:::exercicio senha-com-numero
titulo: A senha tem número?

Um site só aceita senhas que tenham pelo menos um número. Leia uma senha e mostre `Senha aceita` se ela tiver algum dígito. Senão, mostre `A senha precisa de pelo menos um número`.

Para a entrada `girassol7`, a saída é:

```saida
Senha aceita
```

Para a entrada `girassol`, a saída é:

```saida
A senha precisa de pelo menos um número
```

:::inicial
```python
senha = input("Senha: ")

```
:::dica
Crie uma variável `tem_numero = False` antes do laço. Ela guarda a resposta da pergunta "já achei um dígito?".
:::dica
Percorra a senha. Se o caractere for dígito (`caractere.isdigit()`), mude a variável para `True`. Não coloque `else` dentro do laço.
:::dica
Depois do laço, um `if tem_numero:` com `else` escolhe qual das duas frases mostrar.
:::solucao
```python
senha = input("Senha: ")

tem_numero = False
for caractere in senha:
    if caractere.isdigit():
        tem_numero = True

if tem_numero:
    print("Senha aceita")
else:
    print("A senha precisa de pelo menos um número")
```
A variável `tem_numero` começa em `False`, porque antes de olhar a senha nenhum dígito foi encontrado. O laço confere cada caractere e, ao achar um dígito, muda a variável para `True`. Ela nunca volta para `False`, então basta um dígito em qualquer posição. A decisão sobre qual frase mostrar fica depois do laço, quando a senha inteira já foi conferida. Dentro do laço, o programa mostraria uma frase para cada caractere.
:::teste Número no fim
```entrada
girassol7
```
```saida
Senha aceita
```
:::teste Sem número
```entrada
girassol
```
```saida
A senha precisa de pelo menos um número
```
:::teste Número no começo
```entrada
2amigos
```
```saida
Senha aceita
```
:::teste Só símbolos e letras
```entrada
casa@azul!
```
```saida
A senha precisa de pelo menos um número
```
:::fim

:::exercicio iniciais-do-nome
titulo: As iniciais do nome

Leia um nome completo e mostre a sigla formada pela primeira letra de cada palavra, em maiúsculas.

Para a entrada `maria clara souza`, a saída é:

```saida
MCS
```

:::inicial
```python
nome = input("Nome completo: ")

```
:::dica
Para andar de palavra em palavra, use `for palavra in nome.split():`.
:::dica
A inicial de cada palavra é `palavra[0]`. Acumule as iniciais em um texto que começa vazio.
:::dica
Dentro do laço: `sigla += palavra[0].upper()`. O `upper()` garante a letra maiúscula. Depois do laço, `print(sigla)`.
:::solucao
```python
nome = input("Nome completo: ")

sigla = ""
for palavra in nome.split():
    sigla += palavra[0].upper()

print(sigla)
```
O `split()` transforma o nome em uma lista de palavras, e o `for` percorre essa lista. De cada palavra o programa pega o caractere do índice 0, converte para maiúscula e acrescenta à sigla, que começou vazia. Como o `split()` sem nada nos parênteses ignora espaços repetidos, nenhuma palavra chega vazia e o `palavra[0]` nunca dá `IndexError`.
:::teste Três nomes
```entrada
maria clara souza
```
```saida
MCS
```
:::teste Já com maiúsculas
```entrada
Pedro Alves
```
```saida
PA
```
:::teste Um nome só
```entrada
iracema
```
```saida
I
```
:::teste Quatro palavras
```entrada
joão batista de oliveira
```
```saida
JBDO
```
:::fim

:::quiz
? O que `for letra in "sol":` faz?
- Roda o bloco uma vez, com o texto inteiro
+ Roda o bloco três vezes, uma para cada caractere
- Dá erro, porque o for só percorre listas
= Um texto é uma sequência de caracteres, e o for entrega um caractere por volta.

? O que a condição `letra in "aeiou"` pergunta?
+ Se a letra é uma das cinco vogais
- Se a letra é igual ao texto aeiou
- Se o texto aeiou tem cinco letras
= O in procura o caractere dentro do texto. É um jeito curto de comparar com várias opções.

? Para montar um texto novo dentro de um laço, com que valor a variável começa?
- `0`
- `None`
+ `""`
= O acumulador de texto começa com o texto vazio e cresce com +=. Com 0, somar um texto daria TypeError.

? O que `"12a".isdigit()` devolve?
- `True`, porque tem dígitos
+ `False`, porque nem todos os caracteres são dígitos
- O número 12
= Em um texto inteiro, isdigit só responde True quando todos os caracteres são dígitos.
:::fim
