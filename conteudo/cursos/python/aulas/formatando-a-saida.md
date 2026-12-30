---
titulo: "Formatando a saída: casas decimais, sep e end"
descricao: "Deixe a saída do programa caprichada: controle as casas decimais com :.2f, alinhe valores e use os parâmetros sep e end do print()."
minutos: 30
status: completo
objetivos:
  - Mostrar números com duas casas decimais usando :.2f
  - Arredondar com round() e saber quando usar cada um
  - Usar sep e end no print()
  - Alinhar textos e números em colunas simples
---

## O problema dos muitos dígitos

Rode estas duas contas simples:

```python
print(0.1 + 0.2)
print(10 / 3)
```

A segunda você já esperava: 10 dividido por 3 não acaba nunca. A primeira é que assusta. O resultado deveria ser 0.3, e apareceu um 4 perdido lá no fim.

Não é defeito do seu programa nem do Python. O computador guarda os números com casa decimal em um formato próprio, que não consegue representar alguns valores com exatidão. A diferença é minúscula, mas aparece na hora de mostrar.

A solução é a mesma da vida real: ninguém escreve um preço com dezessete casas. Na hora de **mostrar**, você escolhe quantas casas quer.

## Duas casas com :.2f

Dentro das chaves de uma f-string, depois do valor, você pode colocar dois-pontos e um **código de formato**. O mais usado é o `.2f`:

```python
preco = 4.5
print(f"Preço: R$ {preco:.2f}")
```

Leia `{preco:.2f}` assim: mostre `preco` com **2** casas depois do ponto. O `f` do final avisa que o valor é um número com casas decimais. Repare que o Python completou com um zero, e o 4.5 virou `4.50`, como se escreve um preço.

Trocando o número, você muda a quantidade de casas. Quando sobram dígitos, o Python arredonda:

```python
valor = 10 / 3
print(f"{valor:.2f}")
print(f"{valor:.1f}")
print(f"{valor:.0f}")
```

O formato também vale para uma conta feita dentro das chaves. O código de formato vem sempre por último, depois da conta:

```python
total = 59.9
print(f"Em 3 vezes de R$ {total / 3:.2f}")
```

Um detalhe importante: o formato só muda **como o número aparece**. O valor guardado na variável continua o mesmo.

```python
soma = 0.1 + 0.2
print(f"{soma:.2f}")
print(soma)
```

## round(): arredondar o número

Você conheceu o `round()` na aula de conversões. Ele também aceita a quantidade de casas:

```python
media = 23 / 3
print(media)
print(round(media, 2))
print(round(media))
```

Então qual é a diferença entre `round()` e `:.2f`?

- `round()` devolve um **número novo**, arredondado, que você pode guardar e usar em outras contas.
- `:.2f` não mexe no número. Ele só monta o **texto** que vai aparecer, sempre com a quantidade de casas pedida.

A diferença fica clara com um valor que tem menos casas do que você pediu:

```python
preco = 4.5
print(round(preco, 2))
print(f"{preco:.2f}")
```

O `round()` não completa com zeros. Por isso, para mostrar dinheiro, a escolha é `:.2f`.

## sep: o que vai entre os itens

Quando você separa itens com vírgula, o `print()` coloca um espaço entre eles. Esse separador pode ser trocado com o parâmetro `sep` (de *separator*), escrito no fim, depois de todos os itens:

```python
print(25, 12, 2024)
print(25, 12, 2024, sep="/")
print("Ana", "Bia", "Caio", sep=", ")
print("a", "b", "c", sep="")
```

O separador pode ser qualquer texto, inclusive um texto vazio (`""`), que gruda os itens.

## end: o que vai no fim da linha

Todo `print()` termina pulando para a linha de baixo. Quem decide isso é o parâmetro `end`, que normalmente vale `"\n"`, a quebra de linha. Trocando o `end`, o próximo `print()` continua na mesma linha:

```python
print("Carregando", end="")
print("...", end=" ")
print("pronto!")
```

Foram três `print()` e uma linha só. O primeiro terminou com nada, o segundo com um espaço e o terceiro, que não tem `end`, pulou a linha como sempre.

> [!atencao] `sep` e `end` vão dentro dos parênteses do `print()`, depois dos itens, e o valor deles é um texto, entre aspas.

## Alinhando em colunas

Para montar uma tabela ou um recibo, os valores precisam ficar um embaixo do outro. O código de formato também resolve isso: um número depois dos dois-pontos reserva uma **largura mínima**, e os sinais `>` e `<` dizem para que lado o valor encosta.

```python
numero = 42
print(f"[{numero:>6}]")
print(f"[{numero:<6}]")
```

Os colchetes estão ali só para você enxergar os espaços. Nas duas linhas o 42 ocupa 6 posições: na primeira ele foi empurrado para a direita (`>`), na segunda ficou à esquerda (`<`).

Dá para juntar a largura com as casas decimais: `:>8.2f` quer dizer "8 posições, encostado à direita, com 2 casas".

```python
item_1 = "Arroz"
preco_1 = 22.9
item_2 = "Feijão"
preco_2 = 8.5

print(f"{item_1:<10}{preco_1:>8.2f}")
print(f"{item_2:<10}{preco_2:>8.2f}")
```

Os nomes ocupam 10 posições, alinhados à esquerda. Os preços ocupam 8, alinhados à direita, e por isso os pontos ficam um embaixo do outro.

| Código | O que faz |
|---|---|
| `:.2f` | Mostra com 2 casas decimais |
| `:>8` | Ocupa pelo menos 8 posições, alinhado à direita |
| `:<8` | Ocupa pelo menos 8 posições, alinhado à esquerda |
| `:>8.2f` | 8 posições, à direita, com 2 casas decimais |

> [!nota] No Brasil, os centavos são separados por vírgula, e o Python mostra ponto. Trocar um pelo outro é fácil com um recurso de textos que você vai conhecer no módulo sobre strings. Até lá, os exercícios usam o ponto.

## Resumo

- Contas com `float` podem mostrar dígitos demais. Escolha as casas na hora de mostrar.
- `f"{valor:.2f}"` mostra o valor com 2 casas decimais, arredondando e completando com zeros.
- `round(valor, 2)` devolve um número arredondado, mas não completa com zeros.
- `print(a, b, sep="/")` troca o espaço entre os itens.
- `print(a, end="")` troca a quebra de linha do final.
- `{valor:>8}` e `{valor:<8}` reservam uma largura e alinham à direita ou à esquerda.

:::exercicio preco-formatado
titulo: Preço com duas casas

Leia um preço (pode ter casa decimal) e mostre o valor do jeito que aparece em uma etiqueta, sempre com duas casas depois do ponto. Para a entrada 4.5, a saída é:

```saida
Preço: R$ 4.50
```

:::inicial
```python
preco = float(input("Preço: "))
print(f"Preço: R$ {preco}")
```
:::dica
O código inicial mostra `4.5`. O formato vai dentro das chaves, depois do nome da variável e de dois-pontos.
:::dica
Troque `{preco}` por `{preco:.2f}`.
:::solucao
```python
preco = float(input("Preço: "))
print(f"Preço: R$ {preco:.2f}")
```
O `:.2f` garante sempre duas casas: completa com zero quando falta (4.5 vira `4.50`, 10 vira `10.00`) e arredonda quando sobra (7.999 vira `8.00`). Usar `round(preco, 2)` não resolveria, porque o `round()` não completa com zeros e a saída continuaria `4.5`. O `R$` fica fora das chaves, como texto comum.
:::teste Completa com zero
```entrada
4.5
```
```saida
Preço: R$ 4.50
```
:::teste Preço inteiro ganha duas casas
```entrada
10
```
```saida
Preço: R$ 10.00
```
:::teste Arredonda quando sobram casas
```entrada
7.999
```
```saida
Preço: R$ 8.00
```
:::fim

:::exercicio data-com-barras
titulo: Data de dois jeitos

Leia o dia, o mês e o ano (três entradas, nesta ordem) e mostre a data duas vezes: primeiro com barras, depois com hifens. Use o parâmetro `sep` do `print()`.

Para as entradas 25, 12 e 2024, a saída é:

```saida
25/12/2024
25-12-2024
```

:::inicial
```python
dia = input("Dia: ")
mes = input("Mês: ")
ano = input("Ano: ")

print(dia, mes, ano)
```
:::dica
O `print(dia, mes, ano)` separa os itens com espaço. Para trocar o separador, acrescente `sep="..."` depois do último item.
:::dica
A primeira linha é `print(dia, mes, ano, sep="/")`. A segunda é igual, com `sep="-"`.
:::solucao
```python
dia = input("Dia: ")
mes = input("Mês: ")
ano = input("Ano: ")

print(dia, mes, ano, sep="/")
print(dia, mes, ano, sep="-")
```
O `sep` troca o espaço que o `print()` colocaria entre os itens pelo texto que você escolher. Os três valores ficaram como texto, sem `int()`, porque aqui ninguém faz conta com eles: converta só o que vai entrar em conta. Uma f-string como `f"{dia}/{mes}/{ano}"` daria o mesmo resultado. O `sep` é mais prático quando são muitos itens com o mesmo separador.
:::teste Natal de 2024
```entrada
25
12
2024
```
```saida
25/12/2024
25-12-2024
```
:::teste Dia e mês com um dígito
```entrada
7
9
2030
```
```saida
7/9/2030
7-9-2030
```
:::fim

:::exercicio baixando-arquivo
titulo: Tudo na mesma linha

O programa abaixo simula o aviso de um download usando três `print()`, mas cada um sai em uma linha. Mantenha os três `print()` e use o parâmetro `end` para a saída ficar em **uma linha só**.

Para a entrada fotos.zip, a saída é:

```saida
Baixando fotos.zip... pronto!
```

Atenção aos espaços: os três pontos ficam grudados no nome do arquivo, e há um espaço antes de pronto.

:::inicial
```python
arquivo = input("Nome do arquivo: ")

print("Baixando", arquivo)
print("...")
print("pronto!")
```
:::dica
O `end` diz o que o `print()` coloca no fim, no lugar da quebra de linha. Com `end=""`, o próximo `print()` continua grudado.
:::dica
O primeiro `print()` termina com nada: `print("Baixando", arquivo, end="")`. O segundo termina com um espaço: `end=" "`. O terceiro fica como está.
:::solucao
```python
arquivo = input("Nome do arquivo: ")

print("Baixando", arquivo, end="")
print("...", end=" ")
print("pronto!")
```
Sem o `end`, cada `print()` termina com uma quebra de linha. O primeiro passou a terminar com um texto vazio, e por isso os três pontos vieram grudados no nome do arquivo. O segundo termina com um espaço, que separa os pontos da palavra pronto. O último ficou sem `end` de propósito: a linha precisa terminar em algum momento. Repare que o `end` vem depois de todos os itens, inclusive da variável.
:::teste Arquivo de fotos
```entrada
fotos.zip
```
```saida
Baixando fotos.zip... pronto!
```
:::teste Arquivo de música
```entrada
musica.mp3
```
```saida
Baixando musica.mp3... pronto!
```
:::fim

:::exercicio recibo-da-lanchonete
titulo: Recibo da lanchonete

O programa lê o preço de um lanche e o de um suco, calcula o total e mostra um recibo. Falta formatar: os valores devem aparecer com **2 casas decimais**, em uma coluna de **8 posições, alinhada à direita**.

Para as entradas 18.5 e 7, a saída é:

```saida
Lanche: R$    18.50
Suco:   R$     7.00
Total:  R$    25.50
```

Os textos do começo de cada linha já estão com os espaços certos no código inicial. Mexa só dentro das chaves.

:::inicial
```python
lanche = float(input("Preço do lanche: "))
suco = float(input("Preço do suco: "))
total = lanche + suco

print(f"Lanche: R$ {lanche}")
print(f"Suco:   R$ {suco}")
print(f"Total:  R$ {total}")
```
:::dica
O código de formato vai depois do nome da variável, separado por dois-pontos. Para duas casas decimais, é `.2f`.
:::dica
Para reservar 8 posições e alinhar à direita, o código é `>8`. Os dois se juntam em um só: `{lanche:>8.2f}`.
:::dica
Aplique o mesmo formato nas três linhas, trocando só o nome da variável: `{suco:>8.2f}` e `{total:>8.2f}`.
:::solucao
```python
lanche = float(input("Preço do lanche: "))
suco = float(input("Preço do suco: "))
total = lanche + suco

print(f"Lanche: R$ {lanche:>8.2f}")
print(f"Suco:   R$ {suco:>8.2f}")
print(f"Total:  R$ {total:>8.2f}")
```
O formato `:>8.2f` faz duas coisas de uma vez. O `.2f` deixa todo valor com duas casas, e assim `7.0` vira `7.00`. O `>8` faz cada valor ocupar 8 posições, encostado à direita, completando com espaços na frente. Como todos os valores têm a mesma largura e as mesmas casas, os pontos ficam alinhados, seja o valor 7.00 ou 129.90. A ordem dentro do código importa: primeiro o alinhamento e a largura, depois as casas.
:::teste Lanche de 18.5 e suco de 7
```entrada
18.5
7
```
```saida
Lanche: R$    18.50
Suco:   R$     7.00
Total:  R$    25.50
```
:::teste Valores com três dígitos
```entrada
9.9
120
```
```saida
Lanche: R$     9.90
Suco:   R$   120.00
Total:  R$   129.90
```
:::teste Total com casas quebradas
```entrada
12.9
4.6
```
```saida
Lanche: R$    12.90
Suco:   R$     4.60
Total:  R$    17.50
```
:::fim

:::quiz
? O que `print(f"{3.14159:.2f}")` mostra?
- 3.14159
+ 3.14
- 3.1
- 3
= O código .2f mostra o número com 2 casas depois do ponto, arredondando o resto.

? O que `print(1, 2, 3, sep="-")` mostra?
- 1 2 3
- 123
+ 1-2-3
= O sep troca o espaço que o print() colocaria entre os itens.

? Para que serve `end=""` em um `print()`?
- Para encerrar o programa
+ Para o print() não pular de linha no final
- Para apagar o que foi mostrado antes
= O end define o que vem no fim. Com um texto vazio, o próximo print() continua na mesma linha.

? Com `preco = 4.5`, qual linha mostra `4.50`?
- `print(round(preco, 2))`
+ `print(f"{preco:.2f}")`
- `print(preco)`
= O round() não completa com zeros e mostraria 4.5. O formato .2f sempre mostra duas casas.
:::fim
