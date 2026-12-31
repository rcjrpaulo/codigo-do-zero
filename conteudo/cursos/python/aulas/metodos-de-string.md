---
titulo: "Métodos de texto: upper, strip, replace e outros"
descricao: "Conheça os métodos de texto mais usados no dia a dia: upper, lower, strip, replace, find, count, split e join, com exemplos práticos."
minutos: 35
status: completo
objetivos:
  - Mudar maiúsculas e minúsculas com upper, lower e title
  - Limpar espaços com strip
  - Trocar e procurar trechos com replace, find e count
  - Separar e juntar textos com split e join
---

## Textos também têm métodos

Nas listas você conheceu os **métodos**: comandos escritos depois de um ponto, como `compras.append("arroz")`. Os textos têm os seus, e são muitos. Eles fazem o trabalho repetitivo de arrumar o que as pessoas digitam: letra maiúscula onde não devia, espaço sobrando, vírgula no lugar de ponto.

Antes de começar, uma regra que vale para **todos** os métodos de texto. Na aula passada você viu que textos são imutáveis. Por isso:

**Um método de texto nunca altera o texto original. Ele devolve um texto novo.**

```python
nome = "ana"
nome.upper()
print(nome)

nome = nome.upper()
print(nome)
```

Na segunda linha, o `upper()` criou o texto `ANA`, mas ninguém guardou e ele se perdeu. Só quando o resultado foi guardado de volta na variável é que `nome` mudou. É o contrário do `append()` das listas, que altera a lista e não devolve nada.

## Maiúsculas e minúsculas

Quatro métodos mudam a caixa das letras:

```python
frase = "bom DIA, dona maria"

print(frase.upper())
print(frase.lower())
print(frase.title())
print(frase.capitalize())
```

| Método | O que devolve |
|---|---|
| `upper()` | tudo em maiúsculas |
| `lower()` | tudo em minúsculas |
| `title()` | a primeira letra de cada palavra em maiúscula |
| `capitalize()` | só a primeira letra do texto em maiúscula |

O uso mais importante é **comparar sem ligar para a caixa**. Para o Python, `Sim`, `SIM` e `sim` são três textos diferentes. Convertendo a resposta para minúsculas antes de comparar, as três passam:

```python entradas=SIM
resposta = input("Quer continuar? (sim/não) ")

if resposta.lower() == "sim":
    print("Continuando...")
else:
    print("Encerrando.")
```

## strip(): tirando espaços das pontas

Quem digita no celular costuma deixar um espaço no fim sem perceber. Para o programa, `"ana "` e `"ana"` não são iguais. O `strip()` devolve o texto sem os espaços do **começo** e do **fim**:

```python
nome = "   Ana Paula  "

print(f"[{nome}]")
print(f"[{nome.strip()}]")
```

Os colchetes estão ali só para os espaços ficarem visíveis. O espaço **do meio**, entre Ana e Paula, continua: o `strip()` só mexe nas pontas.

## Um método depois do outro

Como cada método devolve um texto, dá para chamar outro método logo em seguida, com mais um ponto:

```python
nome = "   mARIA aparecida "

limpo = nome.strip().title()
print(limpo)
```

Leia da esquerda para a direita: primeiro o `strip()` tira os espaços, e o resultado dele passa pelo `title()`.

## replace(): trocando trechos

O `replace()` recebe dois textos: o que procurar e o que colocar no lugar. Ele troca **todas** as ocorrências:

```python
frase = "Eu gosto de chá. O chá gelado é o melhor."

print(frase.replace("chá", "café"))
```

Trocar por um texto vazio (`""`) apaga o trecho:

```python
cpf = "123.456.789-00"

so_numeros = cpf.replace(".", "").replace("-", "")
print(so_numeros)
```

E aqui está a solução de um problema antigo. No Brasil, as pessoas digitam `19,90`, com vírgula, e o `float()` só entende ponto. Um `replace()` antes da conversão resolve:

```python entradas=19,90
texto = input("Preço: ")

preco = float(texto.replace(",", "."))
print(f"Dois custam R$ {preco * 2:.2f}")
```

## in: o texto tem esse trecho?

O operador `in`, que você usou com listas, também funciona com textos. Com listas ele procura um item. Com textos, procura um **trecho**:

```python
email = "bia@exemplo.com"

print("@" in email)
print("exemplo" in email)
print("gmail" not in email)
```

## find() e count(): onde e quantas vezes

O `find()` diz **em que índice** o trecho começa. Se o trecho não existir, ele devolve `-1`:

```python
email = "bia@exemplo.com"

posicao = email.find("@")
print(posicao)
print(email[:posicao])
print(email.find("#"))
```

Com a posição do `@` em mãos, a fatia `email[:posicao]` pega tudo o que vem antes dele.

O `count()` conta **quantas vezes** o trecho aparece:

```python
frase = "o rato roeu a roupa do rei de roma"

print(frase.count("r"))
print(frase.count("ro"))
print(frase.count("z"))
```

> [!atencao] `find()`, `count()`, `replace()` e `in` diferenciam maiúsculas de minúsculas. `"Rato".count("r")` dá 0. Para ignorar a caixa, converta antes: `frase.lower().count("r")`.

## split(): de texto para lista

O `split()` corta o texto em pedaços e devolve uma **lista**. Sem nada nos parênteses, ele corta nos espaços:

```python
frase = "água mole em pedra dura"

palavras = frase.split()
print(palavras)
print(len(palavras))
print(palavras[0])
```

O resultado é uma lista de verdade. Tudo o que você sabe de listas vale: índice, `len()`, `for`, fatias.

Com um texto nos parênteses, o corte acontece nesse **separador**:

```python
data = "25/12/2024"

partes = data.split("/")
print(partes)
print(f"Mês: {partes[1]}")
```

O `split()` também permite ler **vários valores em uma linha só**:

```python entradas=7 8.5 10
linha = input("Notas separadas por espaço: ")

soma = 0
for texto in linha.split():
    soma += float(texto)

print(f"Soma: {soma}")
```

Cada pedaço da lista ainda é texto. Para fazer conta, converta com `int()` ou `float()`.

## join(): de lista para texto

O `join()` faz o caminho de volta: junta os itens de uma lista em um texto só, colocando um separador entre eles. A escrita surpreende: o **separador vem antes** do ponto, e a lista vai nos parênteses.

```python
nomes = ["Ana", "Beto", "Caio"]

print(", ".join(nomes))
print(" e ".join(nomes))
print("".join(nomes))
```

Leia `", ".join(nomes)` como "vírgula e espaço, junte os nomes". O separador só entra **entre** os itens, nunca no fim.

Juntando `split()` e `join()`, você desmonta um texto, mexe nas partes e monta de novo:

```python
data = "25/12/2024"

partes = data.split("/")
print("-".join(partes))
```

## Erros comuns

Esquecer de guardar o resultado. É o erro número um. O método devolve um texto novo e o original continua igual:

```python
cidade = "  recife "
cidade.strip()
cidade.title()
print(f"[{cidade}]")
```

Esquecer os parênteses. Sem eles o método não roda, e a comparação dá falso sem nenhuma mensagem de erro:

```python
nome = "ana"

print(nome.upper == "ANA")
print(nome.upper() == "ANA")
```

Usar método de texto em um número. Números não têm `upper()`, `replace()` nem `split()`, e o resultado é um `AttributeError`:

```python erro=AttributeError
idade = 15
print(idade.replace("1", "2"))
```

A página [AttributeError](/erros-do-python/attributeerror/) explica esse erro em detalhes.

Usar `join()` em uma lista de números. Ele só junta textos:

```python erro=TypeError
numeros = [1, 2, 3]
print("-".join(numeros))
```

## Resumo

- Métodos de texto devolvem um texto **novo**. Guarde o resultado: `nome = nome.strip()`.
- `upper()`, `lower()`, `title()` e `capitalize()` mudam maiúsculas e minúsculas.
- `strip()` tira os espaços do começo e do fim.
- `replace(antigo, novo)` troca todas as ocorrências de um trecho.
- `trecho in texto` diz se o trecho existe. `find()` dá a posição (ou `-1`). `count()` dá a quantidade.
- `texto.split()` corta nos espaços e devolve uma lista. `texto.split(",")` corta nas vírgulas.
- `separador.join(lista)` junta uma lista de textos em um texto só.
- Os métodos podem ser encadeados: `nome.strip().title()`.

:::exercicio padronizar-nome
titulo: Nome arrumado

Em um cadastro, as pessoas digitam o nome de qualquer jeito: com espaços sobrando e letras maiúsculas e minúsculas misturadas. Leia um nome e mostre ele arrumado: sem espaços nas pontas e com a primeira letra de cada palavra em maiúscula.

Para a entrada `  mARIA clara` (com dois espaços no começo), a saída é:

```saida
Nome: Maria Clara
```

:::inicial
```python
nome = input("Nome: ")

```
:::dica
São dois consertos: tirar os espaços das pontas e arrumar as maiúsculas. Existe um método para cada um.
:::dica
`strip()` tira os espaços e `title()` deixa a primeira letra de cada palavra em maiúscula. Eles podem ser chamados um depois do outro.
:::dica
Guarde o resultado: `arrumado = nome.strip().title()`. Depois mostre com `print(f"Nome: {arrumado}")`.
:::solucao
```python
nome = input("Nome: ")

arrumado = nome.strip().title()
print(f"Nome: {arrumado}")
```
O `strip()` devolve o nome sem os espaços do começo e do fim. Sobre esse resultado, o `title()` coloca maiúscula no início de cada palavra e minúscula no resto. O texto final foi guardado em outra variável, porque nenhum dos dois métodos altera o texto original. Um detalhe do `title()`: ele trata todas as palavras igual, então `joão da silva` vira `João Da Silva`, com o `Da` em maiúscula.
:::teste Espaços no começo e letras misturadas
```entrada
  mARIA clara
```
```saida
Nome: Maria Clara
```
:::teste Tudo em maiúsculas
```entrada
PEDRO HENRIQUE
```
```saida
Nome: Pedro Henrique
```
:::teste Tudo em minúsculas, com espaços
```entrada
    ana
```
```saida
Nome: Ana
```
:::teste Já estava certo
```entrada
Luiza Souza
```
```saida
Nome: Luiza Souza
```
:::fim

:::exercicio contar-letra
titulo: Quantas vezes a letra aparece?

Leia uma frase e, na linha seguinte, uma letra. Mostre quantas vezes a letra aparece na frase, **sem diferenciar** maiúsculas de minúsculas.

Para as entradas `Arara azul da Amazônia` e `a`, a saída é:

```saida
A letra a aparece 8 vezes
```

Mostre a letra do jeito que ela foi digitada.

:::inicial
```python
frase = input("Frase: ")
letra = input("Letra: ")

```
:::dica
O método `count()` conta quantas vezes um trecho aparece: `frase.count(letra)`.
:::dica
O `count()` diferencia `A` de `a`. Para contar as duas, deixe a frase e a letra em minúsculas antes: `frase.lower()` e `letra.lower()`.
:::dica
A conta completa é `frase.lower().count(letra.lower())`. Guarde em uma variável e mostre com f-string.
:::solucao
```python
frase = input("Frase: ")
letra = input("Letra: ")

quantidade = frase.lower().count(letra.lower())
print(f"A letra {letra} aparece {quantidade} vezes")
```
A frase é convertida para minúsculas e a letra também. Assim, as duas ficam na mesma caixa e o `count()` enxerga `A` e `a` como a mesma letra. A conversão acontece só na hora da contagem: as variáveis `frase` e `letra` continuam como foram digitadas, e por isso a saída mostra a letra original. Letras com acento são caracteres diferentes: o `ô` de Amazônia não entra na contagem do `o`.
:::teste Letra a em Arara azul da Amazônia
```entrada
Arara azul da Amazônia
a
```
```saida
A letra a aparece 8 vezes
```
:::teste Letra digitada em maiúscula
```entrada
O rato roeu a roupa
R
```
```saida
A letra R aparece 3 vezes
```
:::teste Letra que não aparece
```entrada
Bom dia
z
```
```saida
A letra z aparece 0 vezes
```
:::fim

:::exercicio contar-palavras
titulo: Quantas palavras tem a frase?

Leia uma frase e mostre quantas palavras ela tem. Depois mostre a primeira e a última palavra.

Para a entrada `quem canta seus males espanta`, a saída é:

```saida
Palavras: 5
Primeira: quem
Última: espanta
```

A frase tem pelo menos uma palavra.

:::inicial
```python
frase = input("Frase: ")

```
:::dica
O método `split()` corta a frase nos espaços e devolve uma lista com as palavras.
:::dica
A quantidade de palavras é o tamanho dessa lista: `len(palavras)`.
:::dica
A primeira palavra é `palavras[0]` e a última é `palavras[-1]`.
:::solucao
```python
frase = input("Frase: ")

palavras = frase.split()

print(f"Palavras: {len(palavras)}")
print(f"Primeira: {palavras[0]}")
print(f"Última: {palavras[-1]}")
```
O `split()` transforma a frase em uma lista de palavras, e a partir daí o problema é de listas: `len()` conta os itens e os índices `0` e `-1` pegam as pontas. Sem nada nos parênteses, o `split()` ignora espaços repetidos e espaços nas pontas, então a contagem sai certa mesmo quando alguém digita dois espaços seguidos.
:::teste Cinco palavras
```entrada
quem canta seus males espanta
```
```saida
Palavras: 5
Primeira: quem
Última: espanta
```
:::teste Uma palavra só
```entrada
Saudade
```
```saida
Palavras: 1
Primeira: Saudade
Última: Saudade
```
:::teste Espaços repetidos entre as palavras
```entrada
casa   de    ferreiro espeto de pau
```
```saida
Palavras: 6
Primeira: casa
Última: pau
```
:::fim

:::exercicio endereco-de-pagina
titulo: O endereço da página

Sites transformam o título de uma página em um pedaço de endereço: tudo em minúsculas e com hifens no lugar dos espaços. Leia um título e mostre o endereço correspondente. O título pode ter espaços sobrando no começo e no fim, que devem sumir.

Para a entrada `Receita de Bolo de Cenoura`, a saída é:

```saida
receita-de-bolo-de-cenoura
```

:::inicial
```python
titulo = input("Título: ")

```
:::dica
São três passos: tirar os espaços das pontas, passar para minúsculas e trocar cada espaço por um hífen.
:::dica
Os métodos são `strip()`, `lower()` e `replace(" ", "-")`. A ordem importa: tire os espaços das pontas **antes** de trocar espaço por hífen.
:::dica
Dá para encadear: `titulo.strip().lower().replace(" ", "-")`.
:::solucao
```python
titulo = input("Título: ")

endereco = titulo.strip().lower().replace(" ", "-")
print(endereco)
```
Cada método recebe o resultado do anterior. O `strip()` vem primeiro para os espaços das pontas não virarem hifens. Depois o `lower()` deixa tudo em minúsculas, e o `replace()` troca cada espaço que sobrou (os do meio) por um hífen.

Outra forma usa a dupla da aula: `"-".join(titulo.lower().split())`. O `split()` separa as palavras e o `join()` junta de volta com hifens. Essa versão ainda resolve o caso de dois espaços seguidos entre as palavras.
:::teste Receita de Bolo de Cenoura
```entrada
Receita de Bolo de Cenoura
```
```saida
receita-de-bolo-de-cenoura
```
:::teste Espaços no começo
```entrada
   Como Plantar Tomate
```
```saida
como-plantar-tomate
```
:::teste Uma palavra em maiúsculas
```entrada
CONTATO
```
```saida
contato
```
:::fim

:::quiz
? Depois de `nome = "bia"` e da linha `nome.upper()`, o que `print(nome)` mostra?
+ bia
- BIA
- Bia
= O método devolve um texto novo e não altera o original. Para mudar a variável, é preciso guardar: `nome = nome.upper()`.

? O que `"  oi  ".strip()` devolve?
- O texto sem nenhum espaço, mesmo os do meio de uma frase
+ O texto `oi`, sem os espaços do começo e do fim
- Uma lista com as palavras
= O strip tira só os espaços das pontas. Espaços entre palavras continuam no lugar.

? O que `"a-b-c".split("-")` devolve?
- O texto `abc`
+ A lista `["a", "b", "c"]`
- O número 3
= O split corta o texto no separador informado e devolve uma lista com os pedaços.

? Qual linha junta a lista `["sol", "mar"]` no texto `sol e mar`?
- `["sol", "mar"].join(" e ")`
- `join(["sol", "mar"], " e ")`
+ `" e ".join(["sol", "mar"])`
= No join, o separador vem antes do ponto e a lista vai dentro dos parênteses.
:::fim
