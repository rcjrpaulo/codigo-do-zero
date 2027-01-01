---
title: Inverter um texto (string)
description: Exercício resolvido de Python com for e concatenação de strings. Leia um texto e mostre ele de trás para frente, com o laço e com a fatia [::-1].
topic: strings
level: easy
---

Faça um programa que leia um texto e mostre esse texto de trás para frente: o último caractere vira o primeiro, o penúltimo vira o segundo, e assim por diante.

Espaços, números e sinais de pontuação também mudam de lugar, como qualquer outro caractere.

Exemplo: para a entrada `Bom dia`, a saída é:

```output
aid moB
```

:::starter
```python
texto = input("Digite um texto: ")

```
:::hint
Um `for` percorre o texto letra por letra, do começo ao fim: `for letra in texto:`. Você pode ir montando o texto invertido em outra variável, que começa vazia: `invertido = ""`.
:::hint
O sinal `+` junta dois textos, e a ordem importa: `"a" + "b"` dá `ab`, e `"b" + "a"` dá `ba`. Para inverter, cada letra nova precisa entrar **na frente** do que já foi montado.
:::hint
Dentro do laço, escreva `invertido = letra + invertido`. Depois do laço, `print(invertido)`. Existe também um atalho de uma linha, com fatia: `texto[::-1]`.
:::solution
```python
texto = input("Digite um texto: ")

invertido = ""

for letra in texto:
    invertido = letra + invertido  # a letra nova entra na frente

print(invertido)
```
O truque está na ordem da soma. Em `letra + invertido`, a letra da vez é colocada antes de tudo o que já foi montado. Como o laço lê o texto do começo ao fim, quem é lido por último acaba ficando na frente.

Acompanhe com `Bom`. A variável `invertido` começa vazia. Chega o `B`, e ela fica `B`. Chega o `o`, que entra na frente: `oB`. Chega o `m`: `moB`.

Se você escrever `invertido = invertido + letra`, com a ordem trocada, cada letra entra no fim, e o programa monta uma cópia igual ao texto original. Esse é o erro mais comum neste exercício.

Um texto não pode ser alterado depois de criado. A linha `invertido = letra + invertido` não mexe no texto antigo: ela cria um texto novo, com uma letra a mais, e guarda esse texto novo no mesmo nome.

Com um texto de uma letra só, o laço roda uma vez e o resultado é a própria letra. Com um texto vazio, o laço não roda, e o resultado é um texto vazio.

Para inverter, o Python oferece um atalho bem mais curto: a fatia com passo negativo.

```python
texto = "Bom dia"

print(texto[::-1])
```

Uma fatia tem três partes, separadas por dois-pontos: início, fim e passo. Deixar o início e o fim vazios quer dizer "o texto inteiro". O passo -1 manda percorrer de trás para frente. No dia a dia, é esse atalho que se usa. A versão com o laço vale como treino, porque a ideia de montar um texto aos poucos aparece em muitos outros programas.
:::test Frase com espaço
```input
Bom dia
```
```output
aid moB
```
:::test Uma palavra
```input
Python
```
```output
nohtyP
```
:::test Uma letra só
```input
a
```
```output
a
```
:::test Números e pontuação
```input
12345!
```
```output
!54321
```
