---
titulo: Cifra de César em Python
descricao: Exercício resolvido de Python com strings, index() e resto da divisão. Embaralhe uma mensagem trocando cada letra por outra, algumas casas adiante no alfabeto.
assunto: strings
nivel: dificil
---

A cifra de César é um dos jeitos mais antigos de esconder uma mensagem. Cada letra é trocada pela letra que fica um certo número de casas adiante no alfabeto. Esse número é o **deslocamento**.

Com deslocamento 3, o `a` vira `d`, o `b` vira `e` e o `c` vira `f`. Quando o alfabeto acaba, a contagem volta para o começo: o `x` vira `a`, o `y` vira `b` e o `z` vira `c`.

Faça um programa que leia um texto e, na linha seguinte, um deslocamento (número inteiro). Mostre o texto cifrado, seguindo estas regras:

- só as 26 letras de `a` a `z`, sem acento, são trocadas;
- letra maiúscula continua maiúscula, e minúscula continua minúscula;
- todo o resto (espaços, números, pontuação e letras com acento) fica como está;
- o deslocamento pode ser negativo (anda para trás no alfabeto) ou maior que 26.

Exemplo: para as entradas `Bom dia, Python!` e `1`, a saída é:

```saida
Cpn ejb, Qzuipo!
```

:::inicial
```python
texto = input("Texto: ")
deslocamento = int(input("Deslocamento: "))

alfabeto = "abcdefghijklmnopqrstuvwxyz"

```
:::dica
Monte o resultado aos poucos: comece com `resultado = ""` e percorra o texto com `for caractere in texto:`. Em cada volta, junte ao resultado ou a letra trocada, ou o próprio caractere (quando ele não for uma letra do alfabeto).
:::dica
Para trocar uma letra, descubra a posição dela: `alfabeto.index("c")` dá 2. Some o deslocamento e pegue a letra que está na nova posição. Para a volta ao começo do alfabeto, use o resto da divisão por 26: `(posicao + deslocamento) % 26`.
:::dica
Para as maiúsculas: procure sempre a versão minúscula, `caractere.lower()`, no alfabeto. Depois de achar a letra nova, confira o original com `caractere.isupper()`. Se for `True`, passe a letra nova para maiúscula com `upper()`.
:::solucao
```python
texto = input("Texto: ")
deslocamento = int(input("Deslocamento: "))

alfabeto = "abcdefghijklmnopqrstuvwxyz"
resultado = ""

for caractere in texto:
    minuscula = caractere.lower()

    if minuscula in alfabeto:
        posicao = alfabeto.index(minuscula)
        nova_posicao = (posicao + deslocamento) % 26  # dá a volta no alfabeto
        nova_letra = alfabeto[nova_posicao]

        if caractere.isupper():
            nova_letra = nova_letra.upper()

        resultado = resultado + nova_letra
    else:
        resultado = resultado + caractere  # não é letra de a a z: fica igual

print(resultado)
```
O programa passa por cada caractere do texto e decide entre dois caminhos: trocar (se for uma letra de `a` a `z`) ou copiar do jeito que veio.

**Trocar uma letra** leva três passos. O `alfabeto.index(minuscula)` devolve a posição da letra, contando a partir do zero: `a` é 0, `b` é 1, `z` é 25. A conta soma o deslocamento a essa posição. E `alfabeto[nova_posicao]` pega a letra que mora no novo endereço.

**Dar a volta no alfabeto** é o trabalho do `% 26`. Sem ele, `y` (posição 24) com deslocamento 3 iria para a posição 27, que não existe, e o Python pararia com `IndexError`. O resto da divisão de 27 por 26 é 1, a posição do `b`. O resto de uma divisão por 26 fica sempre entre 0 e 25, exatamente as posições que existem.

O mesmo `%` resolve os outros casos sem nenhum `if` a mais. Deslocamento 27 dá o mesmo resultado que deslocamento 1, porque são 26 casas de volta completa e mais uma. Com deslocamento negativo, o Python também devolve um resto entre 0 e 25: `(0 - 3) % 26` dá 23, a posição do `x`. Ou seja, o `a` andando 3 casas para trás vira `x`.

**Maiúsculas.** A busca é feita sempre com a versão minúscula da letra. Depois, o `isupper()` confere como era o caractere original e, se preciso, o `upper()` devolve a letra nova em maiúscula.

**O resto.** Espaço, vírgula, número e letra com acento não estão na variável `alfabeto`. O teste `minuscula in alfabeto` dá `False`, e o `else` copia o caractere sem mexer. Esse teste também protege o `index()`, que dá erro quando procura algo que não existe.

Acompanhe o `P` de `Python` com deslocamento 1. A minúscula é `p`, na posição 15. A nova posição é 16, onde está o `q`. O original era maiúsculo, então o resultado recebe `Q`.

Para ler a mensagem de volta, basta cifrar de novo com o deslocamento contrário. O exemplo abaixo guarda a mesma lógica em uma função e faz a ida e a volta:

```python
def cifrar(texto, deslocamento):
    alfabeto = "abcdefghijklmnopqrstuvwxyz"
    resultado = ""
    for caractere in texto:
        minuscula = caractere.lower()
        if minuscula in alfabeto:
            nova_posicao = (alfabeto.index(minuscula) + deslocamento) % 26
            nova_letra = alfabeto[nova_posicao]
            if caractere.isupper():
                nova_letra = nova_letra.upper()
            resultado = resultado + nova_letra
        else:
            resultado = resultado + caractere
    return resultado

secreto = cifrar("Bom dia, Python!", 3)
print(secreto)
print(cifrar(secreto, -3))
```

Essa cifra serve para brincar e treinar, e não para proteger nada de verdade: como só existem 25 deslocamentos diferentes, qualquer pessoa descobre a mensagem testando todos.
:::teste Deslocamento 3
```entrada
abc
3
```
```saida
def
```
:::teste Fim do alfabeto volta para o começo
```entrada
xyz
3
```
```saida
abc
```
:::teste Maiúsculas, espaços e pontuação
```entrada
Bom dia, Python!
1
```
```saida
Cpn ejb, Qzuipo!
```
:::teste Deslocamento negativo decifra
```entrada
Def
-3
```
```saida
Abc
```
:::teste Deslocamento maior que 26
```entrada
Zebra 2026
27
```
```saida
Afcsb 2026
```
