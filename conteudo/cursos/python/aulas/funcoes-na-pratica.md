---
titulo: "Funções na prática: dividindo um problema"
descricao: Aprenda a dividir um problema maior em funções pequenas que conversam entre si, com funções que recebem e devolvem listas e textos.
minutos: 35
status: completo
objetivos:
  - Dividir um problema em funções pequenas
  - Passar listas e textos para funções
  - Fazer uma função chamar outra
  - Escrever uma docstring curta
---

## Um problema grande são vários pequenos

Imagine o pedido: "faça um programa que recebe as notas de uma turma e mostra a média, a maior nota e quantos alunos foram aprovados". Olhando tudo de uma vez, dá um frio na barriga. Olhando por partes, são três perguntas simples, e você já sabe responder cada uma.

O jeito de trabalhar é este:

1. Escreva o programa principal **como se as funções já existissem**, só com os nomes.
2. Depois escreva cada função, uma de cada vez.
3. Teste cada função sozinha antes de juntar.

O passo 1, para o boletim da turma, ficaria assim:

```python estatico
notas = [7.5, 4.0, 9.0, 6.5, 8.0]

print(f"Média da turma: {calcular_media(notas):.1f}")
print(f"Maior nota: {maior_nota(notas)}")
print(f"Aprovados: {contar_aprovados(notas)}")
```

Ainda não roda, porque as três funções não existem. Mas o plano está pronto, e cada função tem uma tarefa só. Vamos escrever uma por vez.

## Funções que recebem listas

Um parâmetro aceita qualquer tipo de valor, inclusive uma lista inteira. Dentro da função, você trabalha com ela como sempre: `for`, `len()`, índices.

```python
def calcular_media(notas):
    soma = 0
    for nota in notas:
        soma = soma + nota
    return soma / len(notas)

print(calcular_media([7.5, 4.0, 9.0, 6.5, 8.0]))
print(calcular_media([10, 5]))
```

A função não sabe quantas notas vai receber, e não precisa saber. O `for` percorre a lista inteira, seja de 2 ou de 40 itens.

O mesmo padrão resolve a contagem de aprovados. A diferença é que o acumulador só cresce quando a nota passa no teste:

```python
def contar_aprovados(notas):
    quantidade = 0
    for nota in notas:
        if nota >= 7:
            quantidade = quantidade + 1
    return quantidade

print(contar_aprovados([7.5, 4.0, 9.0, 6.5, 8.0]))
```

> [!atencao] O `return` fica **fora** do `for`, alinhado com ele. Se ficar recuado dentro do laço, a função devolve o resultado logo na primeira volta e nunca olha o resto da lista. É um dos erros mais comuns em funções com laço.

## Funções que devolvem listas

O `return` também pode devolver uma lista. O padrão é: criar uma lista vazia, encher com `append()` dentro do laço e devolver no fim.

```python
def filtrar_aprovados(notas):
    aprovados = []
    for nota in notas:
        if nota >= 7:
            aprovados.append(nota)
    return aprovados

turma = [7.5, 4.0, 9.0, 6.5, 8.0]
print(filtrar_aprovados(turma))
print(turma)
```

A função montou uma lista **nova**. A lista original, `turma`, continuou inteira.

## Cuidado: a lista recebida é a lista de verdade

Na aula passada você viu que atribuir a uma variável dentro da função não muda nada do lado de fora. Com listas existe um detalhe importante: a função recebe **a própria lista**, e não uma cópia. Se ela usar `append()`, `remove()` ou trocar um item pelo índice, a mudança aparece para quem chamou.

```python
def dar_ponto_extra(notas):
    for posicao in range(len(notas)):
        notas[posicao] = notas[posicao] + 1

turma = [5, 6, 7]
dar_ponto_extra(turma)
print(turma)
```

A função não tem `return`, e mesmo assim a lista de fora mudou. Às vezes é isso mesmo que você quer (uma função `adicionar_contato`, por exemplo). Quando não for, monte uma lista nova, como em `filtrar_aprovados`. O mesmo vale para dicionários.

## Funções que recebem textos

Com textos é igual: o parâmetro recebe o texto, e a função usa `for`, `in`, `len()` e os métodos de sempre.

```python
def contar_letra(texto, letra):
    quantidade = 0
    for caractere in texto.lower():
        if caractere == letra:
            quantidade = quantidade + 1
    return quantidade

print(contar_letra("Abacaxi com banana", "a"))
print(contar_letra("Paralelepípedo", "p"))
```

O `texto.lower()` devolve o texto em minúsculas, para a contagem não diferenciar `A` de `a`.

## Uma função usa a outra

Funções pequenas viram peças. Uma função pode chamar outra e usar o que ela devolve:

```python
def calcular_media(notas):
    soma = 0
    for nota in notas:
        soma = soma + nota
    return soma / len(notas)

def situacao_do_aluno(notas):
    media = calcular_media(notas)
    if media >= 7:
        return "Aprovado"
    return "Reprovado"

print(situacao_do_aluno([8, 9, 7.5]))
print(situacao_do_aluno([4, 6, 5]))
```

`situacao_do_aluno` não sabe como a média é calculada. Ela só pede o valor e decide. Se um dia a regra da média mudar, você mexe em `calcular_media`, e todas as funções que a usam ficam certas de uma vez.

## Docstring: um bilhete dentro da função

Daqui a um mês você não vai lembrar o que cada função faz. Para isso existe a **docstring**: um texto entre três aspas, na primeira linha do corpo, explicando a função em uma frase.

```python
def calcular_media(notas):
    """Devolve a média de uma lista de notas."""
    return sum(notas) / len(notas)

print(calcular_media([6, 8, 10]))
help(calcular_media)
```

A docstring não muda o funcionamento. Ela serve para quem lê o código, e o comando `help()` mostra esse texto. Os editores de código também mostram a docstring quando você passa o cursor sobre o nome da função.

Uma boa docstring diz **o que a função recebe e o que devolve**, sem contar como ela faz. Repare também no `sum()`, que soma os itens de uma lista: depois de entender o laço por dentro, use os comandos prontos sem culpa.

## Teste cada função separada

Antes de juntar tudo, chame cada função com valores pequenos, de que você já sabe a resposta. Se a média de `[10, 5]` não der 7.5, o problema está naquela função, e você não precisa procurar no programa inteiro.

O programa completo do boletim, com as peças montadas:

```python
def calcular_media(notas):
    """Devolve a média de uma lista de notas."""
    return sum(notas) / len(notas)

def maior_nota(notas):
    """Devolve a maior nota da lista."""
    maior = notas[0]
    for nota in notas:
        if nota > maior:
            maior = nota
    return maior

def contar_aprovados(notas):
    """Devolve quantas notas são maiores ou iguais a 7."""
    quantidade = 0
    for nota in notas:
        if nota >= 7:
            quantidade = quantidade + 1
    return quantidade

notas = [7.5, 4.0, 9.0, 6.5, 8.0]

print(f"Média da turma: {calcular_media(notas):.1f}")
print(f"Maior nota: {maior_nota(notas)}")
print(f"Aprovados: {contar_aprovados(notas)}")
```

O programa principal continua com as mesmas três linhas do plano.

## Resumo

- Divida o problema: escreva o programa principal com os nomes das funções e depois escreva cada uma.
- Funções recebem listas e textos por parâmetro e trabalham com eles normalmente.
- Para devolver uma lista, crie uma vazia, use `append()` no laço e dê `return` no fim, fora do laço.
- A função recebe a própria lista, não uma cópia: `append()` e trocas por índice aparecem do lado de fora.
- Uma função pode chamar outra e usar o valor devolvido.
- A docstring, entre três aspas na primeira linha do corpo, explica o que a função faz.
- Teste cada função sozinha, com valores de resposta conhecida.

:::exercicio maior-valor
titulo: A maior venda do dia

Crie a função `maior_valor`, que recebe uma lista de números (com pelo menos um item) e devolve o maior deles. Faça com um laço, **sem usar** o comando `max()`: a ideia é treinar o raciocínio.

- `maior_valor([120, 85, 300, 42])` devolve `300`
- `maior_valor([-5, -2, -9])` devolve `-2`

:::inicial
```python
def maior_valor(valores):
    """Devolve o maior número da lista."""
    pass
```
:::dica
Comece supondo que o maior é o primeiro item: `maior = valores[0]`. Depois percorra a lista comparando.
:::dica
Dentro do `for`, se o valor da vez for maior que `maior`, guarde esse valor em `maior`. O `return maior` fica depois do laço, fora dele.
:::dica
Não comece com `maior = 0`. Em uma lista só de números negativos, o zero ganharia de todos, e ele nem está na lista.
:::solucao
```python
def maior_valor(valores):
    """Devolve o maior número da lista."""
    maior = valores[0]
    for valor in valores:
        if valor > maior:
            maior = valor
    return maior
```
A variável `maior` guarda o campeão até o momento. Ela começa com o primeiro item da lista, e a cada volta o valor da vez desafia o campeão: se for maior, toma o lugar. Depois que o laço passa por todos, o `return`, fora do laço, devolve o vencedor. Começar com `valores[0]`, e não com zero, é o que faz a função funcionar com números negativos.
:::teste Maior no meio da lista
```chamada
maior_valor([120, 85, 300, 42])
```
```esperado
300
```
:::teste Só números negativos
```chamada
maior_valor([-5, -2, -9])
```
```esperado
-2
```
:::teste Lista com um item
```chamada
maior_valor([7])
```
```esperado
7
```
:::teste Maior no fim, com decimais
```chamada
maior_valor([3.5, 3.25, 3.75])
```
```esperado
3.75
```
:::fim

:::exercicio contar-vogais
titulo: Contador de vogais

Crie a função `contar_vogais`, que recebe um texto e devolve quantas vogais ele tem. Maiúsculas e minúsculas contam, e vogais acentuadas também. A variável `VOGAIS`, que já está no código, tem todas as vogais minúsculas do português.

- `contar_vogais("Brasil")` devolve `2`
- `contar_vogais("Açaí")` devolve `3`

:::inicial
```python
VOGAIS = "aeiouáàâãéêíóôõú"

def contar_vogais(texto):
    """Devolve a quantidade de vogais do texto."""
    pass
```
:::dica
Percorra o texto com `for letra in texto.lower():`. O `lower()` passa tudo para minúsculas, assim `A` e `a` são tratados do mesmo jeito.
:::dica
Para saber se a letra é vogal, pergunte se ela está dentro do texto das vogais: `if letra in VOGAIS:`. Quando estiver, some 1 em um contador que começou em zero.
:::solucao
```python
VOGAIS = "aeiouáàâãéêíóôõú"

def contar_vogais(texto):
    """Devolve a quantidade de vogais do texto."""
    quantidade = 0
    for letra in texto.lower():
        if letra in VOGAIS:
            quantidade = quantidade + 1
    return quantidade
```
É o padrão de contador dentro de uma função: começa em zero, cresce quando a letra passa no teste e é devolvido depois do laço. O operador `in` pergunta se a letra aparece no texto `VOGAIS`. A função lê a variável `VOGAIS`, que é global. Tudo bem nesse caso: ela é um valor fixo, que nenhuma parte do programa altera. O costume é escrever esses valores fixos com o nome todo em maiúsculas.
:::teste Brasil
```chamada
contar_vogais("Brasil")
```
```esperado
2
```
:::teste Vogais com acento
```chamada
contar_vogais("Açaí")
```
```esperado
3
```
:::teste Frase com maiúsculas e espaços
```chamada
contar_vogais("O Rato Roeu A Roupa")
```
```esperado
10
```
:::teste Texto sem vogais e texto vazio
```chamada
[contar_vogais("rtmp 123"), contar_vogais("")]
```
```esperado
[0, 0]
```
:::fim

:::exercicio lista-de-aprovados
titulo: Só os aprovados

Crie a função `filtrar_aprovados`, que recebe uma lista de notas e devolve uma **nova lista** só com as notas maiores ou iguais a 7, na mesma ordem. Se ninguém foi aprovado, ela devolve uma lista vazia.

- `filtrar_aprovados([7.5, 4, 9, 6.5])` devolve `[7.5, 9]`
- `filtrar_aprovados([3, 5])` devolve `[]`

:::inicial
```python
def filtrar_aprovados(notas):
    """Devolve uma nova lista com as notas a partir de 7."""
    pass
```
:::dica
Crie uma lista vazia antes do laço: `aprovados = []`. Ela vai receber as notas que passarem no teste.
:::dica
Dentro do `for`, se a nota for maior ou igual a 7, use `aprovados.append(nota)`. No fim, fora do laço, `return aprovados`.
:::solucao
```python
def filtrar_aprovados(notas):
    """Devolve uma nova lista com as notas a partir de 7."""
    aprovados = []
    for nota in notas:
        if nota >= 7:
            aprovados.append(nota)
    return aprovados
```
A lista `aprovados` nasce vazia e recebe, com `append()`, só as notas que passam no teste. O `>=` garante que o 7 exato entra. Se nenhuma nota passar, o laço termina sem nenhum `append()` e a função devolve a lista vazia, que é a resposta certa para esse caso. A lista original não é alterada, porque a função só lê as notas dela.
:::teste Dois aprovados
```chamada
filtrar_aprovados([7.5, 4, 9, 6.5])
```
```esperado
[7.5, 9]
```
:::teste Ninguém aprovado
```chamada
filtrar_aprovados([3, 5])
```
```esperado
[]
```
:::teste Nota 7 exata entra
```chamada
filtrar_aprovados([7, 6.9, 10, 7])
```
```esperado
[7, 10, 7]
```
:::teste Lista vazia
```chamada
filtrar_aprovados([])
```
```esperado
[]
```
:::fim

:::exercicio senha-valida
titulo: Validador de senha

Um site só aceita senhas que cumprem três regras: ter pelo menos 8 caracteres, ter pelo menos um número e ter pelo menos uma letra maiúscula. Divida o problema em três funções:

- `tem_numero(texto)`: devolve `True` se o texto tem pelo menos um dígito.
- `tem_maiuscula(texto)`: devolve `True` se o texto tem pelo menos uma letra maiúscula.
- `senha_valida(senha)`: devolve `True` se a senha cumpre as três regras. Ela deve **chamar** as outras duas.

Exemplos:

- `senha_valida("Abacaxi2024")` devolve `True`
- `senha_valida("abacaxi2024")` devolve `False` (falta maiúscula)
- `senha_valida("Aba1")` devolve `False` (curta demais)

Lembrete: `caractere.isdigit()` diz se um caractere é um dígito, e `caractere.isupper()` diz se é uma letra maiúscula.

:::inicial
```python
def tem_numero(texto):
    """Devolve True se o texto tem pelo menos um dígito."""
    pass


def tem_maiuscula(texto):
    """Devolve True se o texto tem pelo menos uma letra maiúscula."""
    pass


def senha_valida(senha):
    """Devolve True se a senha cumpre as três regras."""
    pass
```
:::dica
Em `tem_numero`, percorra o texto. No momento em que achar um dígito, já pode responder: `return True` dentro do `if`. O `return False` fica depois do laço, para o caso de nenhum caractere ter passado.
:::dica
`tem_maiuscula` é a mesma ideia, trocando `isdigit()` por `isupper()`.
:::dica
`senha_valida` junta as três regras com `and`: `return len(senha) >= 8 and tem_numero(senha) and tem_maiuscula(senha)`.
:::solucao
```python
def tem_numero(texto):
    """Devolve True se o texto tem pelo menos um dígito."""
    for caractere in texto:
        if caractere.isdigit():
            return True
    return False


def tem_maiuscula(texto):
    """Devolve True se o texto tem pelo menos uma letra maiúscula."""
    for caractere in texto:
        if caractere.isupper():
            return True
    return False


def senha_valida(senha):
    """Devolve True se a senha cumpre as três regras."""
    return len(senha) >= 8 and tem_numero(senha) and tem_maiuscula(senha)
```
Cada função responde uma pergunta só. Em `tem_numero`, o `return True` dentro do laço encerra a função no primeiro dígito encontrado: não há por que olhar o resto. O `return False` só é alcançado quando o laço termina sem achar nada, e por isso fica **fora** do laço. Colocar esse `return False` em um `else` dentro do laço é o erro clássico: a função desistiria logo no primeiro caractere. Com as duas peças prontas, `senha_valida` vira uma linha que se lê como a regra do enunciado. Se o site passar a exigir também um símbolo, basta criar `tem_simbolo` e acrescentar mais um `and`.
:::teste Senha que cumpre tudo
```chamada
senha_valida("Abacaxi2024")
```
```esperado
True
```
:::teste Sem letra maiúscula
```chamada
senha_valida("abacaxi2024")
```
```esperado
False
```
:::teste Sem número e curta demais
```chamada
[senha_valida("AbacaxiDoce"), senha_valida("Aba1")]
```
```esperado
[False, False]
```
:::teste tem_numero sozinha
```chamada
[tem_numero("rua 7"), tem_numero("rua sete"), tem_numero("")]
```
```esperado
[True, False, False]
```
:::teste tem_maiuscula sozinha
```chamada
[tem_maiuscula("são Paulo"), tem_maiuscula("são paulo 10")]
```
```esperado
[True, False]
```
:::fim

:::quiz
? Qual é um bom primeiro passo para um problema grande?
- Escrever tudo em uma função só, para não se perder
+ Escrever o programa principal usando nomes de funções e depois criar cada função
- Começar pela parte mais difícil e deixar o plano para o fim
= Dividir primeiro transforma um problema grande em vários pequenos, que você resolve e testa um por vez.

? Em uma função que percorre uma lista para somar os itens, onde fica o `return` do resultado?
- Dentro do laço, recuado junto com a soma
+ Depois do laço, alinhado com o `for`
- Antes do laço
= Dentro do laço, o return encerraria a função na primeira volta. O resultado só está pronto quando o laço termina.

? Uma função recebe uma lista e faz `lista.append(0)`, sem `return`. A lista de quem chamou muda?
+ Sim, porque a função recebe a própria lista, não uma cópia
- Não, porque tudo dentro da função é local
- Só se a função tiver return
= O nome do parâmetro é local, mas ele aponta para a mesma lista. Mudanças feitas com métodos como append aparecem do lado de fora.

? O que é uma docstring?
- Um comentário que começa com o sinal de cerquilha
- Um tipo especial de return
+ Um texto entre três aspas, no começo do corpo, que explica o que a função faz
= A docstring documenta a função. Ela aparece no help() e nos editores de código.
:::fim
