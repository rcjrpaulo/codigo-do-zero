---
titulo: Operações com textos
descricao: Junte, repita e meça textos no Python. Aprenda a concatenar com +, repetir com *, contar caracteres com len() e usar caracteres especiais.
minutos: 25
status: completo
objetivos:
  - Juntar textos com +
  - Repetir textos com *
  - Contar caracteres com len()
  - Usar \n e aspas dentro de textos
---

## Juntando textos com +

Na aula passada você viu que `"5" + "5"` dá `55`. Entre dois textos, o sinal `+` não soma: ele **junta** um no fim do outro. O nome técnico disso é **concatenar**.

```python
print("guarda" + "chuva")
```

Funciona com variáveis, e o resultado é um texto novo, que também pode ser guardado:

```python
nome = "Caio"
saudacao = "Olá, " + nome + "!"
print(saudacao)
```

### O espaço esquecido

O `+` junta exatamente o que você deu, sem colocar nada no meio. Se quiser um espaço entre as palavras, ele precisa estar dentro de alguma das aspas.

```python
nome = "Marta"
sobrenome = "Reis"
print(nome + sobrenome)
print(nome + " " + sobrenome)
```

Repare no `" "` da última linha: é um texto que só tem um espaço.

Você já conhecia outro jeito de mostrar várias coisas na mesma linha: a vírgula no `print()`. Os dois jeitos são diferentes:

- A **vírgula** coloca um espaço sozinha, mas só existe dentro do `print()`.
- O **`+`** não coloca espaço, mas cria um texto novo de verdade, que pode ir para uma variável.

```python
nome = "Marta"
print("Oi,", nome, "!")
print("Oi, " + nome + "!")
```

Na primeira linha sobrou um espaço antes do ponto de exclamação. Com o `+`, você controla cada espaço.

## Repetindo textos com *

Multiplicar um texto por um número inteiro repete o texto.

```python
print("ha" * 3)
print("-" * 30)
```

Isso é muito útil para desenhar linhas e molduras sem contar caracteres na mão:

```python
print("=" * 20)
print("CARDÁPIO DO DIA")
print("=" * 20)
```

## Contando caracteres com len()

O comando `len()` devolve o tamanho de um texto, ou seja, quantos caracteres ele tem. O nome vem de *length*, "comprimento" em inglês.

```python
print(len("Python"))
print(len("bom dia"))
```

O segundo resultado é 7, e não 6: **o espaço também é um caractere**. Vale o mesmo para pontuação. Letra com acento conta como uma só.

O resultado de `len()` é um número inteiro, que você pode guardar e usar em contas:

```python
palavra = "abacaxi"
tamanho = len(palavra)
print("A palavra", palavra, "tem", tamanho, "letras")
```

Juntando `len()` com a repetição, dá para sublinhar um título com o tamanho exato dele:

```python
titulo = "Lista de tarefas"
print(titulo)
print("-" * len(titulo))
```

Troque o título por outro, maior ou menor, e rode de novo: o sublinhado acompanha.

## Texto com número não se junta

O `+` junta texto com texto e soma número com número. Misturar os dois dá erro:

```python erro=TypeError
idade = 12
print("Tenho " + idade + " anos")
```

O `TypeError` avisa que a operação não vale para essa combinação de tipos (`str` com `int`). Por enquanto, quando precisar mostrar texto e número juntos, use a vírgula do `print()`:

```python
idade = 12
print("Tenho", idade, "anos")
```

Na próxima aula você aprende a transformar um número em texto, e aí o `+` também vai servir.

## Caracteres especiais

Algumas coisas não dá para digitar direto entre as aspas: uma quebra de linha, por exemplo, ou as próprias aspas. Para isso existe a **barra invertida** `\`. Ela muda o significado do caractere que vem logo depois.

| Você escreve | O Python entende |
|---|---|
| `\n` | Quebra de linha (pula para a linha de baixo) |
| `\"` | Aspas duplas que fazem parte do texto |
| `\'` | Aspas simples que fazem parte do texto |
| `\\` | Uma barra invertida de verdade |

O mais usado é o `\n` (o n vem de *new line*, "linha nova"):

```python
print("Primeira linha\nSegunda linha")
```

Um único `print()` mostrou duas linhas. O `\n` fica grudado no texto, sem espaço em volta.

Para colocar aspas dentro de um texto, há dois caminhos: usar a barra, ou usar o outro tipo de aspas por fora.

```python
print("Ela disse: \"Já volto!\"")
print('Ela disse: "Já volto!"')
```

Apesar de ser escrito com dois símbolos, o `\n` é **um** caractere só:

```python
print(len("a\nb"))
```

## Textos de várias linhas

Quando o texto é comprido e tem várias linhas, existe um atalho: abrir e fechar com **três aspas**. As quebras de linha que você digitar fazem parte do texto.

```python
recado = """Lista de compras:
- pão
- leite
- café"""
print(recado)
```

## Resumo

- `+` entre textos junta (concatena). Ele não coloca espaço: o espaço é por sua conta.
- `texto * 3` repete o texto três vezes.
- `len(texto)` devolve quantos caracteres o texto tem, contando espaços e pontuação.
- Juntar texto com número usando `+` dá `TypeError`.
- `\n` quebra a linha, `\"` coloca aspas dentro do texto e `\\` é uma barra invertida.
- Três aspas abrem um texto de várias linhas.

:::exercicio nome-completo
titulo: Nome completo

O programa tem o nome e o sobrenome de uma pessoa em duas variáveis.

Crie a variável `nome_completo` juntando as duas com o `+`, com um espaço entre elas, e mostre o resultado:

```saida
Marina Lopes
```

Use as variáveis: não digite o nome de novo.

:::inicial
```python
nome = "Marina"
sobrenome = "Lopes"

# Crie a variável nome_completo e mostre
```
:::dica
Para juntar dois textos, use `+` entre eles: `nome + sobrenome`. Rode e veja o que falta.
:::dica
O `+` não coloca espaço. Junte três coisas: o nome, um texto com um espaço (`" "`) e o sobrenome. Depois, `print(nome_completo)`.
:::solucao
```python
nome = "Marina"
sobrenome = "Lopes"

nome_completo = nome + " " + sobrenome
print(nome_completo)
```
A concatenação junta os textos na ordem em que aparecem, sem acrescentar nada. Sem o `" "` no meio, o resultado seria `MarinaLopes`. Repare que `print(nome, sobrenome)` mostraria a mesma coisa na tela, mas não criaria a variável `nome_completo`: a vírgula só funciona dentro do `print()`, e o `+` constrói um texto novo que você pode guardar e usar depois.
:::teste Mostra o nome completo
```saida
Marina Lopes
```
:::teste A variável nome_completo tem o espaço no meio
```chamada
nome_completo
```
```esperado
"Marina Lopes"
```
:::fim

:::exercicio contando-letras
titulo: Contando letras

Quantas letras tem a palavra paralelepípedo? Não conte no dedo: deixe o Python contar.

Crie a variável `tamanho` com o resultado de `len()` e mostre a frase:

```saida
A palavra paralelepípedo tem 14 letras
```

:::inicial
```python
palavra = "paralelepípedo"

# Crie a variável tamanho usando len()

print("A palavra", palavra)
```
:::dica
`len(palavra)` devolve o número de caracteres. Guarde esse número: `tamanho = len(palavra)`.
:::dica
Complete o `print()` com mais itens separados por vírgula: o texto `"tem"`, a variável `tamanho` e o texto `"letras"`.
:::solucao
```python
palavra = "paralelepípedo"
tamanho = len(palavra)

print("A palavra", palavra, "tem", tamanho, "letras")
```
`len()` recebe o texto e devolve um `int`, que foi guardado em `tamanho`. Como a frase mistura textos com um número, a vírgula do `print()` é o caminho: ela aceita tipos diferentes e ainda coloca os espaços. Com `+`, a mesma linha daria `TypeError`, porque `tamanho` é um número.
:::teste Mostra a frase com 14
```saida
A palavra paralelepípedo tem 14 letras
```
:::teste tamanho guarda o número 14
```chamada
tamanho
```
```esperado
14
```
:::fim

:::exercicio titulo-sublinhado
titulo: Título sublinhado

Uma loja quer mostrar o título do cartaz com uma linha de sinais de igual embaixo, **exatamente do mesmo tamanho** do título.

Crie a variável `linha` usando repetição e `len()`, sem contar os caracteres na mão, e mostre o título e a linha:

```saida
Promoções da semana
===================
```

:::inicial
```python
titulo = "Promoções da semana"

# Crie a variável linha e mostre o título e a linha
```
:::dica
`"=" * 5` dá `=====`. No lugar do 5, você precisa do tamanho do título.
:::dica
O tamanho do título é `len(titulo)`. Então: `linha = "=" * len(titulo)`. Depois são dois `print()`, um para cada variável.
:::solucao
```python
titulo = "Promoções da semana"
linha = "=" * len(titulo)

print(titulo)
print(linha)
```
`len(titulo)` devolve 19 (os dois espaços também contam) e `"=" * 19` monta a linha. A vantagem de não escrever o 19 direto: se o título mudar, a linha se ajusta sozinha. Escrever os sinais de igual um por um também passaria na tela, mas quebraria na primeira troca de título.
:::teste Mostra o título e a linha
```saida
Promoções da semana
===================
```
:::teste A linha tem o mesmo tamanho do título
```chamada
len(linha) == len(titulo)
```
```esperado
True
```
:::teste A linha é feita só de sinais de igual
```chamada
linha
```
```esperado
"=" * 19
```
:::fim

:::exercicio bilhete
titulo: Bilhete na geladeira

Guarde o bilhete abaixo, **inteiro**, em uma única variável chamada `bilhete`, e mostre com um único `print(bilhete)`.

```saida
Mãe, fui à padaria.
A vizinha avisou: "vai faltar água".
Volto logo!
```

São três linhas, e a segunda tem aspas duplas dentro do texto.

:::inicial
```python
bilhete = "Mãe, fui à padaria."

print(bilhete)
```
:::dica
Para quebrar a linha dentro de um texto, escreva `\n` no ponto da quebra, sem espaço em volta: `"linha um\nlinha dois"`.
:::dica
Aspas duplas dentro de um texto com aspas duplas precisam da barra: `\"`. Outra saída é abrir e fechar o texto com aspas simples.
:::dica
Também dá para resolver com três aspas no começo e no fim e digitar as três linhas normalmente. Só cuide para não deixar espaço sobrando no começo das linhas.
:::solucao
```python
bilhete = "Mãe, fui à padaria.\nA vizinha avisou: \"vai faltar água\".\nVolto logo!"

print(bilhete)
```
Cada `\n` vira uma quebra de linha na hora de mostrar, então um único texto ocupa três linhas na tela. As aspas em volta de vai faltar água foram escritas como `\"` para o Python não achar que o texto terminava ali: sem a barra, daria `SyntaxError`. O mesmo bilhete poderia ser escrito com aspas simples por fora (aí as duplas de dentro não precisam de barra) ou com três aspas e as linhas digitadas uma embaixo da outra. As três formas guardam exatamente o mesmo texto.
:::teste Mostra as três linhas
```saida
Mãe, fui à padaria.
A vizinha avisou: "vai faltar água".
Volto logo!
```
:::teste O bilhete inteiro está na variável bilhete
```chamada
bilhete
```
```esperado
"Mãe, fui à padaria.\nA vizinha avisou: \"vai faltar água\".\nVolto logo!"
```
:::fim

:::quiz
? O que `print("para" + "quedas")` mostra?
- para quedas
+ paraquedas
- para + quedas
= O sinal de mais junta os textos sem colocar espaço entre eles.

? Quanto vale `len("boa noite")`?
- 8
+ 9
- 2
= São 8 letras e 1 espaço. O espaço também é um caractere.

? O que `print("ab" * 3)` mostra?
+ ababab
- ab3
- ab ab ab
- Um erro
= Multiplicar um texto por um número inteiro repete o texto, sem espaços.

? Para que serve o `\n` dentro de um texto?
- Para mostrar a letra n
- Para colocar aspas dentro do texto
+ Para quebrar a linha naquele ponto
= A barra invertida seguida de n é o caractere de quebra de linha.
:::fim
