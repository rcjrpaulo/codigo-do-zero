---
titulo: Ano bissexto
descricao: Exercício resolvido de Python com and, or e resto da divisão. Leia um ano e descubra se ele é bissexto, incluindo os casos especiais de 1900 e 2000.
assunto: condicoes
nivel: medio
---

Um ano bissexto tem 366 dias, com o dia 29 de fevereiro. A regra completa é:

- o ano é bissexto se for divisível por 4 e **não** for divisível por 100;
- **ou** se for divisível por 400.

Por isso 2024 é bissexto, 1900 não é (divide por 100, mas não por 400) e 2000 é (divide por 400).

Faça um programa que leia um ano (número inteiro) e mostre `Bissexto` ou `Não é bissexto`.

Exemplo: para a entrada `2024`, a saída é:

```saida
Bissexto
```

Para a entrada `2023`, a saída é:

```saida
Não é bissexto
```

:::inicial
```python
ano = int(input("Digite um ano: "))

```
:::dica
Um número é divisível por outro quando o resto da divisão é zero. "Divisível por 4" é `ano % 4 == 0`. "Não divisível por 100" é `ano % 100 != 0`.
:::dica
A primeira parte da regra junta duas condições com `and`. A segunda parte (`ano % 400 == 0`) entra com `or`.
:::dica
Use parênteses para deixar a regra clara: `if (ano % 4 == 0 and ano % 100 != 0) or ano % 400 == 0:`.
:::solucao
```python
ano = int(input("Digite um ano: "))

if (ano % 4 == 0 and ano % 100 != 0) or ano % 400 == 0:
    print("Bissexto")
else:
    print("Não é bissexto")
```
A condição é a regra traduzida para o Python, pedaço por pedaço. O operador `%` calcula o resto da divisão: resto zero quer dizer "divisível", e `!= 0` quer dizer "não divisível".

Dentro dos parênteses, o `and` exige as duas coisas: dividir por 4 e não dividir por 100. O `or` acrescenta a exceção dos anos divisíveis por 400, que são bissextos de qualquer jeito.

Acompanhe os casos especiais. Para 1900: divide por 4, mas também divide por 100, então a parte do `and` é falsa. Não divide por 400, então a parte do `or` também é falsa. Resultado: não é bissexto. Para 2000: a parte do `and` é falsa pelo mesmo motivo, mas 2000 divide por 400, e o `or` torna a condição verdadeira.

Os parênteses não são obrigatórios aqui, porque o Python já resolve o `and` antes do `or`. Mesmo assim vale escrever: quem lê entende a regra sem precisar lembrar dessa ordem.
:::teste 2024 é bissexto
```entrada
2024
```
```saida
Bissexto
```
:::teste 2023 não é
```entrada
2023
```
```saida
Não é bissexto
```
:::teste 1900 divide por 100, mas não por 400
```entrada
1900
```
```saida
Não é bissexto
```
:::teste 2000 divide por 400
```entrada
2000
```
```saida
Bissexto
```
