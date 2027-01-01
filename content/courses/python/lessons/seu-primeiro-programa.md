---
title: Seu primeiro programa em Python
description: Escreva e rode seu primeiro programa em Python direto no navegador, sem instalar nada, e aprenda a usar print() para mostrar textos na tela.
minutes: 20
status: complete
objectives:
  - Entender o que é um programa e como o Python lê suas instruções
  - Rodar código nesta página, sem instalar nada
  - Usar print() para mostrar textos na tela
  - Reconhecer e consertar o erro das aspas esquecidas
---

## O que é programar

Programar é escrever instruções para o computador seguir. O computador é rápido e obediente, mas não adivinha nada: ele faz **exatamente** o que está escrito, na ordem em que está escrito.

Essas instruções são escritas em uma **linguagem de programação**. Neste curso a linguagem é o **Python**, uma das mais usadas no mundo e uma das mais fáceis de ler para quem está começando.

Você não precisa instalar nada. O Python roda aqui mesmo, dentro do seu navegador, no celular ou no computador.

## Rodando seu primeiro código

O quadro abaixo tem um programa de uma linha só. Toque em **Rodar**.

```python
print("Olá, mundo!")
```

> [!note] Na primeira vez que você roda um código, o site baixa o Python para o seu navegador. Isso pode levar alguns segundos. Depois fica guardado e as próximas vezes são rápidas.

O que aconteceu: o Python leu a linha, entendeu que era para mostrar um texto e mostrou. A parte de baixo do quadro, onde o texto apareceu, se chama **saída** do programa.

## Entendendo a linha

Vamos olhar cada pedaço de `print("Olá, mundo!")`:

- `print` é um **comando** do Python que mostra alguma coisa na tela. Em inglês, *print* quer dizer "imprimir".
- Os **parênteses** `( )` vêm logo depois do comando. Dentro deles fica o que você quer mostrar.
- As **aspas** `" "` avisam ao Python que aquilo é um texto, para ser mostrado do jeito que está.

O texto em si pode ser o que você quiser. Toque em **Editar** no quadro abaixo, troque a frase por outra e rode de novo.

```python
print("Eu estou aprendendo a programar.")
```

> [!tip] Mexer nos exemplos é a melhor forma de aprender. Você não vai estragar nada: se bagunçar o código, toque em **Restaurar** para voltar ao original.

## Um programa com várias linhas

Um programa pode ter quantas linhas você quiser. O Python executa uma por vez, **de cima para baixo**.

```python
print("Bom dia!")
print("Hoje eu comecei a programar.")
print("Amanhã tem mais.")
```

Cada `print()` mostra o seu texto e pula para a linha de baixo. Por isso saíram três linhas.

Para deixar uma linha em branco na saída, use um `print()` sem nada dentro:

```python
print("Primeira parte")
print()
print("Segunda parte")
```

## Aspas simples ou duplas

O texto pode ficar entre aspas duplas `"assim"` ou aspas simples `'assim'`. As duas funcionam. O que não pode é abrir com uma e fechar com a outra.

```python
print("Com aspas duplas")
print('Com aspas simples')
print("Caixa d'água")
```

Repare na última linha: o texto tem um apóstrofo dentro. Por isso ele foi escrito com aspas duplas por fora. Se fosse tudo com aspas simples, o Python ia achar que o texto terminava em `d`.

## Quando dá erro

Errar faz parte. Todo programador, do iniciante ao mais experiente, vê mensagens de erro todos os dias. Rode o código abaixo, que tem um erro de propósito:

```python error=SyntaxError
print("Faltou fechar as aspas)
```

O Python parou e avisou que encontrou um texto que não foi fechado. O site também explica o erro em português e mostra em qual linha ele está.

Outro erro muito comum é esquecer as aspas dos dois lados:

```python error=NameError
print(Olá)
```

Sem aspas, o Python acha que `Olá` é o nome de alguma coisa que ele deveria conhecer. Como não conhece, reclama.

E o último cuidado: o Python diferencia letras maiúsculas de minúsculas. O comando é `print`, tudo minúsculo.

```python error=NameError
Print("Com P maiúsculo não funciona")
```

## Resumo

- Um programa é uma lista de instruções que o computador executa de cima para baixo.
- `print("texto")` mostra um texto na tela.
- Textos ficam entre aspas, simples ou duplas, sempre abrindo e fechando com a mesma.
- `print()` vazio deixa uma linha em branco.
- Mensagem de erro não é bronca: é o Python dizendo onde procurar o problema.

Agora é a sua vez. Escreva o código, toque em **Verificar** e o site confere na hora.

:::exercise ola-mundo
title: Olá, mundo!

É tradição: o primeiro programa de quem aprende a programar mostra a frase "Olá, mundo!".

Escreva um programa que mostre exatamente:

```output
Olá, mundo!
```

Atenção aos detalhes: a letra maiúscula, o acento, a vírgula e o ponto de exclamação fazem parte do texto.

:::starter
```python
# Escreva seu código na linha de baixo

```
:::hint
O comando que mostra um texto na tela é o `print`. O texto vai dentro dos parênteses.
:::hint
Não esqueça as aspas em volta do texto: `print("...")`.
:::solution
```python
print("Olá, mundo!")
```
Uma linha resolve. O `print` mostra o que está entre os parênteses, e as aspas dizem ao Python que aquilo é um texto. A linha que começa com `#` no código inicial é um comentário: o Python ignora. Você vai aprender sobre comentários daqui a duas aulas.
:::test Mostra a frase
```output
Olá, mundo!
```
:::end

:::exercise cartao-de-visita
title: Cartão de visita

Faça um programa que mostre estas três linhas, uma embaixo da outra:

```output
Código do Zero
Curso: Python do Zero
Aula 1 concluída!
```

:::starter
```python
print("Código do Zero")
```
:::hint
Cada linha da saída é um `print()` diferente.
:::hint
O programa já tem a primeira linha. Faltam mais dois `print()`, um embaixo do outro, cada um com o seu texto entre aspas.
:::solution
```python
print("Código do Zero")
print("Curso: Python do Zero")
print("Aula 1 concluída!")
```
São três instruções, uma por linha. O Python executa de cima para baixo, e cada `print()` termina pulando para a linha seguinte.
:::test As três linhas, nesta ordem
```output
Código do Zero
Curso: Python do Zero
Aula 1 concluída!
```
:::end

:::exercise conserte-as-aspas
title: Conserte as aspas

O programa abaixo deveria mostrar duas frases, mas tem um erro em cada linha. Rode para ver a mensagem, conserte e verifique.

A saída certa é:

```output
Estou aprendendo Python.
Um passo de cada vez.
```

:::starter
```python
print("Estou aprendendo Python.)
print(Um passo de cada vez.)
```
:::hint
Todo texto precisa de aspas no começo **e** no fim.
:::hint
Na primeira linha, falta fechar as aspas antes do parêntese. Na segunda, faltam as duas aspas.
:::solution
```python
print("Estou aprendendo Python.")
print("Um passo de cada vez.")
```
Na primeira linha as aspas foram abertas e nunca fechadas, o que causa um `SyntaxError`. Na segunda não havia aspas, então o Python tentou entender `Um passo de cada vez.` como código. Com as aspas no lugar, as duas frases viram textos comuns.
:::test As duas frases
```output
Estou aprendendo Python.
Um passo de cada vez.
```
:::end

:::exercise placa
title: Uma placa feita de texto

Dá para desenhar com texto. Faça um programa que mostre esta placa:

```output
+-----+
| Oi! |
+-----+
```

A linha de cima e a de baixo têm um sinal de mais, cinco hifens e outro sinal de mais.

:::starter
```python
print("+-----+")
```
:::hint
São três linhas na saída, então são três `print()`.
:::hint
A linha do meio é `print("| Oi! |")`. Repare nos espaços: há um espaço depois da primeira barra e um antes da última.
:::solution
```python
print("+-----+")
print("| Oi! |")
print("+-----+")
```
Tudo o que está entre as aspas é mostrado do jeito que foi escrito, incluindo espaços e símbolos. Por isso dá para montar desenhos simples, linha por linha.
:::test A placa completa
```output
+-----+
| Oi! |
+-----+
```
:::end

:::quiz
? O que o comando `print("Oi")` faz?
- Envia o texto para uma impressora
+ Mostra o texto Oi na tela
- Guarda o texto Oi para usar depois
= Apesar do nome, print mostra o texto na saída do programa, na tela.

? Qual destas linhas está escrita corretamente?
- `print(Boa noite)`
- `Print("Boa noite")`
+ `print("Boa noite")`
- `print("Boa noite')`
= O comando é todo em letras minúsculas e o texto abre e fecha com o mesmo tipo de aspas.

? Em que ordem o Python executa as linhas de um programa?
+ De cima para baixo, uma por vez
- Todas ao mesmo tempo
- Da última para a primeira
= O Python lê e executa uma linha de cada vez, começando pela primeira.
:::end
