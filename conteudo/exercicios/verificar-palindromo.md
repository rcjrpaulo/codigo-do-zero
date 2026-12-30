---
titulo: Verificar se um texto é palíndromo
descricao: Exercício resolvido de Python com lower(), replace() e fatia invertida. Descubra se uma palavra ou frase é palíndromo, ignorando maiúsculas e espaços.
assunto: strings
nivel: medio
---

Um palíndromo é uma palavra ou frase que fica igual quando lida de trás para frente. `arara` e `ovo` são palíndromos. A frase `Ame a ema` também é, desde que você ignore os espaços e a diferença entre maiúsculas e minúsculas.

Faça um programa que leia uma palavra ou frase e mostre `É palíndromo` ou `Não é palíndromo`.

Ignore os espaços e trate maiúsculas e minúsculas como iguais. Os textos dos testes não têm acentos nem pontuação.

Exemplo: para a entrada `Ame a ema`, a saída é:

```saida
É palíndromo
```

Para a entrada `python`, a saída é:

```saida
Não é palíndromo
```

:::inicial
```python
texto = input("Digite uma palavra ou frase: ")

```
:::dica
Antes de comparar, "limpe" o texto: deixe tudo em minúsculas e tire os espaços. `Ame a ema` precisa virar `ameaema`.
:::dica
O método `lower()` devolve o texto em minúsculas. O método `replace(" ", "")` troca cada espaço por nada, ou seja, apaga os espaços. Dá para usar um depois do outro: `texto.lower().replace(" ", "")`.
:::dica
A fatia `[::-1]` devolve o texto de trás para frente. Se `limpo == limpo[::-1]`, o texto é um palíndromo.
:::solucao
```python
texto = input("Digite uma palavra ou frase: ")

# tudo em minúsculas e sem espaços: "Ame a ema" vira "ameaema"
limpo = texto.lower().replace(" ", "")

if limpo == limpo[::-1]:
    print("É palíndromo")
else:
    print("Não é palíndromo")
```
A solução tem duas etapas: preparar o texto e comparar com o inverso dele.

**Preparar.** Para o Python, `A` e `a` são caracteres diferentes, e o espaço também é um caractere. Comparando `Ame a ema` do jeito que foi digitado, a primeira letra seria `A` e a última seria `a`, e a resposta sairia errada. O `lower()` resolve as maiúsculas, e o `replace(" ", "")` apaga os espaços. Os dois métodos devolvem um texto novo, e por isso podem ser encadeados na mesma linha.

**Comparar.** Uma fatia tem três partes: início, fim e passo. Em `[::-1]`, o início e o fim ficam vazios, o que quer dizer "o texto inteiro", e o passo -1 manda andar de trás para frente. O resultado é uma cópia invertida. Se a cópia invertida for igual ao texto limpo, ele é um palíndromo.

Acompanhe com `Ame a ema`. Depois da limpeza, sobra `ameaema`. Invertido, continua `ameaema`. Os dois são iguais: é palíndromo. Com `python`, o inverso é `nohtyp`, que é diferente.

O erro mais comum é esquecer a limpeza e comparar o texto original. O programa acerta `arara` e erra todas as frases. Outro engano é usar `strip()` para tirar os espaços: ele só remove os espaços das pontas, e não os do meio.

Guardar o texto limpo em uma variável separada também ajuda: o texto original continua disponível, caso você queira mostrá-lo depois.

Dá para resolver sem a fatia, comparando as letras em pares: a primeira com a última, a segunda com a penúltima, até chegar ao meio. Dá mais trabalho, mas mostra o que a comparação faz por dentro:

```python
limpo = "ameaema"

eh_palindromo = True
tamanho = len(limpo)

for posicao in range(tamanho // 2):
    if limpo[posicao] != limpo[tamanho - 1 - posicao]:
        eh_palindromo = False
        break

print(eh_palindromo)
```

A letra do meio, quando existe, não precisa ser comparada com ninguém. Por isso o laço vai só até a metade, com `tamanho // 2`.
:::teste Palavra simples
```entrada
arara
```
```saida
É palíndromo
```
:::teste Frase com espaços e maiúscula
```entrada
Ame a ema
```
```saida
É palíndromo
```
:::teste Palavra que não é palíndromo
```entrada
python
```
```saida
Não é palíndromo
```
:::teste Frase mais longa
```entrada
A torre da derrota
```
```saida
É palíndromo
```
:::teste Quase palíndromo
```entrada
Ana e Ema
```
```saida
Não é palíndromo
```
