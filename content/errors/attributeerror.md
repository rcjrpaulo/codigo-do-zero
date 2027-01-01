---
title: "AttributeError no Python: o que é e como resolver"
description: "AttributeError: object has no attribute aparece quando você usa, depois do ponto, algo que aquele valor não tem. Veja as causas, incluindo o caso do NoneType."
error: AttributeError
summary: "Você usou, depois do ponto, um método ou atributo que aquele tipo de valor não tem: nome digitado errado, tipo diferente do esperado ou valor None."
order: 9
---

## O que é o AttributeError

`AttributeError` quer dizer **erro de atributo**. Atributo é tudo o que vem **depois do ponto** em um valor: em `nome.upper()`, o atributo é `upper`.

Cada tipo de valor tem a sua própria caixa de ferramentas. Textos têm `upper()`, `lower()`, `replace()`. Listas têm `append()`, `sort()`, `pop()`. Quando você pede uma ferramenta que não está na caixa daquele tipo, o Python responde com `AttributeError`.

## Como é a mensagem

```
Traceback (most recent call last):
  File "programa.py", line 2, in <module>
    print(nome.uper())
          ^^^^^^^^^
AttributeError: 'str' object has no attribute 'uper'. Did you mean: 'upper'?
```

A mensagem `'str' object has no attribute 'uper'` significa "um objeto do tipo `str` não tem o atributo `uper`". Ela traz duas informações:

- **O tipo do valor** que está antes do ponto (`str`, `int`, `list`, `NoneType`...).
- **O nome** que você tentou usar depois do ponto.

Quando existe um nome parecido, as versões recentes do Python sugerem a correção: `Did you mean: 'upper'?` ("você quis dizer `upper`?").

| Trecho da mensagem | Tradução |
|---|---|
| `'str' object has no attribute` | um texto não tem esse atributo |
| `'int' object has no attribute` | um número inteiro não tem esse atributo |
| `'list' object has no attribute` | uma lista não tem esse atributo |
| `'NoneType' object has no attribute` | o valor é `None` ("nada"), e `None` não tem esse atributo |
| `module 'math' has no attribute` | o módulo `math` não tem nada com esse nome |

## Causas mais comuns

### 1. Nome do método digitado errado

```python error=AttributeError
nome = "marina"
print(nome.uper())
```

O método que passa o texto para maiúsculas se chama `upper`, com dois "p".

```python
nome = "marina"
print(nome.upper())
```

### 2. Método de um tipo usado em outro

`append()` é ferramenta de lista. Um texto não tem `append()`.

```python error=AttributeError
recado = "Volto"
recado.append(" já")
```

Para aumentar um texto, junte outro texto com `+`:

```python
recado = "Volto"
recado = recado + " já"
print(recado)
```

Acontece também com quem conhece outras linguagens: lista em Python não tem `push()` nem `length`. O certo é `append()` para acrescentar e `len(lista)` para contar.

### 3. A variável não guarda o que você imagina

Às vezes o método existe, mas o valor é de outro tipo. No exemplo, a intenção era passar o texto para maiúsculas, só que a variável guarda um número.

```python error=AttributeError
codigo = 2024
print(codigo.upper())
```

A mensagem diz `'int' object has no attribute 'upper'`: quem está antes do ponto é um `int`. Se o código deve ser tratado como texto, crie com aspas:

```python
codigo = "ab2024"
print(codigo.upper())
```

### 4. O valor é None

Esta é a versão que mais confunde: `'NoneType' object has no attribute`. Ela quer dizer que o valor antes do ponto é `None`, o "nada" do Python.

O caminho mais comum até aí é guardar o resultado de um método que **não devolve nada**. `sort()` organiza a própria lista e devolve `None`. Na linha 2 do exemplo, a variável `nomes` deixa de ser uma lista e passa a guardar `None`.

```python error=AttributeError
nomes = ["Rui", "Ana", "Leo"]
nomes = nomes.sort()
nomes.append("Bia")
```

Chame o método sem guardar o resultado:

```python
nomes = ["Rui", "Ana", "Leo"]
nomes.sort()
nomes.append("Bia")
print(nomes)
```

Funcionam assim os métodos de lista `sort()`, `append()`, `reverse()` e `remove()`. Outro caminho até o `None` é uma função sua que mostra o resultado com `print`, mas não tem `return`.

### 5. Algo que não existe no módulo

Módulos também usam o ponto, e o erro é o mesmo quando o nome não existe lá dentro.

```python error=AttributeError
import math

print(math.raiz(81))
```

A função de raiz quadrada do módulo `math` se chama `sqrt`.

```python
import math

print(math.sqrt(81))
```

> [!warning] Se o seu arquivo no computador tiver o mesmo nome de um módulo (por exemplo, `random.py` ou `math.py`), o `import` pode trazer o seu arquivo no lugar do módulo verdadeiro, e nada do que você procura estará lá. Renomeie o arquivo.

## Como resolver, passo a passo

1. Leia a última linha da mensagem: qual é o tipo antes de `object` e qual é o nome depois de `attribute`?
2. Se a mensagem trouxer `Did you mean`, teste a sugestão.
3. O tipo é o que você esperava? Se não for, coloque `print(type(variavel))` na linha de cima e descubra onde a variável recebeu aquele valor.
4. O tipo é `NoneType`? Procure, nas linhas anteriores, uma atribuição do tipo `x = lista.sort()` ou uma função sem `return`.
5. O tipo está certo? Então o nome está errado. Veja a lista de tudo o que aquele valor tem com `print(dir(variavel))`.
6. Corrija e rode de novo.

## Como evitar

- Lembre que métodos como `sort()` e `append()` alteram a lista e não devolvem nada. Não escreva `lista = lista.sort()`.
- Métodos de texto fazem o contrário: devolvem um texto **novo**. Por isso `nome = nome.upper()` está certo.
- Dê nomes que indiquem o conteúdo (`lista_de_nomes`, `total`), para não confundir os tipos.
- Não salve seus arquivos com nome de módulo do Python.

## Para continuar

- [Tipos de dados: int, float, str e bool](/python/tipos-de-dados/) ensina a descobrir o tipo de um valor com `type()`.
- [Operações com textos](/python/operacoes-com-textos/) mostra o que dá para fazer com textos desde o início.
- O [mapa do curso](/python/) mostra em quais módulos entram os métodos de listas e de textos e as funções.
- Se o problema é o nome **antes** do ponto, o erro é [NameError](/erros-do-python/nameerror/).
- Se você fez conta com um `None`, o erro é [TypeError](/erros-do-python/typeerror/).

:::faq
Q: O que significa 'NoneType' object has no attribute?
A: Significa que o valor antes do ponto é None, ou seja, "nada". Em algum ponto anterior, a variável recebeu o resultado de algo que não devolve valor, como lista.sort(), lista.append() ou uma função sem return.

Q: Como descobrir quais métodos um valor tem?
A: Use print(dir(valor)). A lista é longa e inclui nomes com dois sublinhados, que você pode ignorar. Os nomes comuns, como upper, replace e split, são os métodos que você pode chamar.

Q: Qual é a diferença entre AttributeError e NameError?
A: No NameError, o Python não conhece o nome que está sozinho ou antes do ponto. No AttributeError, o valor antes do ponto existe, mas não tem aquilo que você pediu depois do ponto.

Q: Por que lista.length e lista.push() não funcionam no Python?
A: Porque esses nomes são de outras linguagens. No Python, o tamanho de uma lista é len(lista), e o método para acrescentar um item ao fim é lista.append(item).
:::end
