---
title: "Convertendo tipos: int(), float() e str()"
description: Transforme texto em número e número em texto com int(), float() e str(), e saiba o que fazer quando o Python reclama da conversão.
minutes: 25
status: complete
objectives:
  - Converter texto em número com int() e float()
  - Converter número em texto com str()
  - Entender o erro ValueError em conversões
  - Saber o que int() faz com casas decimais
---

## Quando o tipo atrapalha

Nas duas últimas aulas, o tipo errado causou dois problemas:

- `"7" + "9"` deu `79`, porque os números estavam guardados como texto.
- `"Tenho " + 12 + " anos"` deu `TypeError`, porque não dá para juntar texto com número.

Nem sempre dá para resolver mudando o jeito de escrever o valor. Muitas vezes o dado já chega para o programa em um tipo, e você precisa dele em outro. No próximo módulo, por exemplo, você vai ver que tudo o que o usuário digita chega como texto.

A solução é **converter**: criar um valor novo, de outro tipo, a partir do valor que você tem. O Python tem um comando para cada tipo, com o mesmo nome do tipo: `int()`, `float()` e `str()`.

## De texto para número: int() e float()

`int()` recebe um texto que tem um número inteiro e devolve o número.

```python
texto = "42"
numero = int(texto)
print(numero + 8)
```

A conversão **não muda a variável original**. Ela devolve um valor novo, que você precisa guardar ou usar:

```python
texto = "42"
numero = int(texto)
print(type(texto))
print(type(numero))
```

Com a conversão, a soma que tinha virado 79 passa a funcionar:

```python
nota_1 = "7"
nota_2 = "9"
print(nota_1 + nota_2)
print(int(nota_1) + int(nota_2))
```

Para números com casa decimal, use `float()`:

```python
preco = float("3.5")
print(preco * 2)
```

`float()` também aceita um texto sem ponto, e o resultado ganha o `.0`:

```python
print(float("10"))
```

## De número para texto: str()

`str()` faz o caminho contrário: recebe um número e devolve o texto correspondente. Com ele, a frase que dava `TypeError` na aula passada funciona:

```python
idade = 12
print("Tenho " + str(idade) + " anos")
```

Como o resultado é um texto, valem as operações de texto. Por exemplo, contar os dígitos de um número:

```python
numero = 2025
print(len(str(numero)))
```

## int() corta, round() arredonda

`int()` também converte um `float`. Mas atenção: ele não arredonda. Ele **corta** tudo o que vem depois do ponto.

```python
print(int(3.9))
print(int(7.1))
```

Para arredondar para o inteiro mais próximo, o comando é `round()`:

```python
print(round(3.9))
print(round(7.1))
```

O `round()` aceita um segundo valor, com a quantidade de casas decimais que você quer manter:

```python
print(round(3.14159, 2))
```

> [!note] Quando o número fica exatamente no meio do caminho, o `round()` do Python escolhe o inteiro par mais próximo: `round(2.5)` dá 2 e `round(3.5)` dá 4. É uma regra de arredondamento feita para não puxar os resultados sempre para cima.

E o caminho de `int` para `float` é direto:

```python
print(float(7))
```

## Quando a conversão não é possível

O Python só converte texto em número quando o texto **parece** um número. Se não parece, ele para com um `ValueError`:

```python error=ValueError
print(int("abc"))
```

A mensagem diz `invalid literal for int()`: o texto não serve para virar `int`.

Tem um caso que pega muita gente. `int()` não aceita texto com ponto:

```python error=ValueError
print(int("3.5"))
```

Para o Python, `"3.5"` é o texto de um `float`, e não de um `int`. Converta com `float()`. Se você quiser só a parte inteira, faça em duas etapas:

```python
print(float("3.5"))
print(int(float("3.5")))
```

E, como sempre, o separador decimal é o ponto. Com vírgula, o texto não parece um número para o Python:

```python error=ValueError
print(float("3,5"))
```

> [!note] Não confunda os dois erros. `TypeError` é o tipo errado para a operação, como somar texto com número. `ValueError` é o tipo certo com o conteúdo errado: `int()` aceita texto, só não aceita o texto `"abc"`.

## As conversões lado a lado

| Comando | O que faz | Exemplo | Resultado |
|---|---|---|---|
| `int()` | Converte para inteiro (corta as casas decimais) | `int("42")` | `42` |
| `float()` | Converte para número com ponto | `float("3.5")` | `3.5` |
| `str()` | Converte para texto | `str(12)` | `"12"` |
| `round()` | Arredonda um número | `round(3.9)` | `4` |

Também existe `bool()`, mas ele tem regras próprias, que você vai conhecer no módulo de condições.

## Resumo

- Converter é criar um valor novo de outro tipo. A variável original não muda.
- `int("42")` e `float("3.5")` transformam texto em número.
- `str(12)` transforma número em texto, para juntar com `+`.
- `int(3.9)` dá 3: corta, não arredonda. Para arredondar, use `round()`.
- Texto que não parece número causa `ValueError`. `int("3.5")` também: use `float()`.

:::exercise total-de-gols
title: Total de gols

O placar de um jogo chegou ao programa como texto: `"3"` e `"2"`.

**Sem mudar as duas primeiras linhas**, crie a variável `total_de_gols` com a soma dos gols (um número inteiro) e mostre:

```output
Total de gols: 5
```

:::starter
```python
gols_casa = "3"
gols_fora = "2"

total_de_gols = gols_casa + gols_fora
print("Total de gols:", total_de_gols)
```
:::hint
Rode o código inicial: ele mostra 32. As duas variáveis são textos, então o `+` está juntando em vez de somar.
:::hint
Converta cada texto na hora da conta: `int(gols_casa) + int(gols_fora)`.
:::solution
```python
gols_casa = "3"
gols_fora = "2"

total_de_gols = int(gols_casa) + int(gols_fora)
print("Total de gols:", total_de_gols)
```
Cada `int()` devolve um número novo a partir do texto, e o `+` entre dois números soma. As variáveis `gols_casa` e `gols_fora` continuam sendo textos: a conversão não mexe nelas. Um erro comum é converter só um dos lados, como `int(gols_casa) + gols_fora`, o que dá `TypeError`, porque sobra um número somado com um texto.
:::test Mostra o total certo
```output
Total de gols: 5
```
:::test total_de_gols é o número 5
```call
total_de_gols
```
```expected
5
```
:::test gols_casa continua sendo o texto "3"
```call
gols_casa
```
```expected
"3"
```
:::test gols_fora continua sendo o texto "2"
```call
gols_fora
```
```expected
"2"
```
:::end

:::exercise frase-com-idade
title: Frase com idade

Monte uma frase juntando textos e um número **com o `+`**.

Crie a variável `frase` com o texto completo e mostre com `print(frase)`:

```output
Téo tem 9 anos.
```

A variável `idade` precisa continuar sendo um número.

:::starter
```python
nome = "Téo"
idade = 9

frase = nome + " tem " + idade + " anos."
print(frase)
```
:::hint
O código inicial dá `TypeError`: `idade` é um `int`, e o `+` não junta texto com número.
:::hint
Converta o número só na hora de juntar: troque `idade` por `str(idade)` dentro da frase. Não coloque aspas no 9 lá em cima.
:::solution
```python
nome = "Téo"
idade = 9

frase = nome + " tem " + str(idade) + " anos."
print(frase)
```
`str(idade)` devolve o texto `"9"`, e aí os quatro pedaços são textos e podem ser concatenados. A variável `idade` continua valendo o número 9, pronta para contas. Repare nos espaços dentro das aspas, em `" tem "` e `" anos."`: como o `+` não coloca espaço, eles precisam estar no texto. Escrever `idade = "9"` também faria a frase funcionar, mas estragaria a variável para qualquer conta depois.
:::test Mostra a frase
```output
Téo tem 9 anos.
```
:::test A variável frase tem o texto completo
```call
frase
```
```expected
"Téo tem 9 anos."
```
:::test idade continua sendo o número 9
```call
idade
```
```expected
9
```
:::end

:::exercise preco-com-desconto
title: Preço com desconto

Uma loja guardou o preço de uma mochila e o valor do desconto como textos.

Crie a variável `preco_final` com o preço menos o desconto. O preço tem casa decimal, então o resultado deve ser um `float`. Mostre:

```output
Preço final: 100.5
```

Não mude as duas primeiras linhas.

:::starter
```python
preco_texto = "120.5"
desconto_texto = "20"

# Crie a variável preco_final e mostre
```
:::hint
Não dá para subtrair textos. Converta os dois antes da conta. Qual comando aceita um texto com ponto, como `"120.5"`?
:::hint
`int("120.5")` dá `ValueError`. Use `float()`: `preco_final = float(preco_texto) - float(desconto_texto)`.
:::solution
```python
preco_texto = "120.5"
desconto_texto = "20"

preco_final = float(preco_texto) - float(desconto_texto)
print("Preço final:", preco_final)
```
O preço tem ponto, então só `float()` consegue converter: `int("120.5")` daria `ValueError`. O desconto poderia ser convertido com `int()` ou com `float()`, porque conta com `float` no meio sempre dá `float`. Usar `float()` nos dois é o mais seguro para dinheiro: funciona se amanhã o desconto vier como `"20.5"`.
:::test Mostra o preço final
```output
Preço final: 100.5
```
:::test preco_final vale 100.5
```call
preco_final
```
```expected
100.5
```
:::test preco_final é um float
```call
type(preco_final)
```
```expected
float
```
:::end

:::exercise boletim
title: Conserte o boletim

O programa abaixo deveria mostrar o boletim de uma aluna, mas tem três problemas de conversão. Dois deles param o programa com erro. O terceiro só aparece no resultado.

A saída certa é:

```output
Nota: 7.8
Nota arredondada: 8
Faltas: 3
```

Conserte um problema por vez, rodando de novo a cada mudança.

:::starter
```python
nota_texto = "7.8"
faltas_texto = "3 faltas"

nota = int(nota_texto)
faltas = int(faltas_texto)

print("Nota:", nota)
print("Nota arredondada:", int(nota))
print("Faltas:", faltas)
```
:::hint
O primeiro `ValueError` está na linha que converte a nota: `int()` não aceita texto com ponto. Qual comando aceita?
:::hint
O segundo `ValueError` é o texto `"3 faltas"`: só os dígitos podem ficar dentro das aspas para o `int()` conseguir converter.
:::hint
Com o programa rodando, confira a nota arredondada. `int(7.8)` corta e dá 7. O comando que arredonda para o inteiro mais próximo é o `round()`.
:::solution
```python
nota_texto = "7.8"
faltas_texto = "3"

nota = float(nota_texto)
faltas = int(faltas_texto)

print("Nota:", nota)
print("Nota arredondada:", round(nota))
print("Faltas:", faltas)
```
Primeiro problema: `int("7.8")` dá `ValueError`, porque o texto tem ponto. Uma nota com casa decimal pede `float()`. Segundo: `"3 faltas"` não parece um número, então o conserto é no dado, deixando só `"3"`. Terceiro, o mais traiçoeiro: `int(nota)` roda sem reclamar, mas corta o `.8` e mostra 7. Para arredondar de verdade, `round(nota)` dá 8.
:::test Mostra o boletim certo
```output
Nota: 7.8
Nota arredondada: 8
Faltas: 3
```
:::test nota vale 7.8
```call
nota
```
```expected
7.8
```
:::test faltas é um número inteiro (int)
```call
type(faltas)
```
```expected
int
```
:::end

:::quiz
? Quanto vale `int("12") + int("3")`?
- 123
+ 15
- Dá erro
= Cada int() transforma o texto em número, e o sinal de mais entre números soma.

? O que `print(int(9.99))` mostra?
+ 9
- 10
- 9.99
= int() corta as casas decimais, sem arredondar. Para arredondar, existe o round().

? Qual destas linhas causa um `ValueError`?
- `float("10")`
- `str(3.5)`
+ `int("dez")`
- `int(4.0)`
= O texto dez não parece um número para o Python, então a conversão falha.

? Como juntar o texto `"Nota: "` com o número 8 usando o sinal de mais?
- `"Nota: " + 8`
+ `"Nota: " + str(8)`
- `"Nota: " + int(8)`
= O sinal de mais só junta texto com texto. str(8) transforma o número no texto 8.
:::end
