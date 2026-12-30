---
titulo: Função que converte Celsius em Fahrenheit
descricao: Exercício resolvido de Python com def, parâmetro e return. Crie a função celsius_para_fahrenheit, que recebe uma temperatura e devolve o valor convertido.
assunto: funcoes
nivel: facil
---

No Brasil, a temperatura é medida em graus Celsius. Em alguns países, como os Estados Unidos, a escala usada é a Fahrenheit. Para converter, multiplique a temperatura em Celsius por 9, divida por 5 e some 32.

Crie uma função chamada `celsius_para_fahrenheit`, que recebe uma temperatura em graus Celsius e **devolve** (com `return`) a temperatura em Fahrenheit.

- `celsius_para_fahrenheit(0)` devolve `32.0`.
- `celsius_para_fahrenheit(100)` devolve `212.0`.

Escreva só a função. Ela não deve usar `input()`, e a resposta precisa sair pelo `return`: o que a função mostrar com `print()` não é conferido. A correção chama a sua função com várias temperaturas e confere o valor devolvido.

:::inicial
```python
def celsius_para_fahrenheit(celsius):
    pass
```
:::dica
O valor que chega na função fica guardado no parâmetro `celsius`. É com ele que você faz a conta, como se fosse uma variável comum.
:::dica
A fórmula em Python é `celsius * 9 / 5 + 32`. O Python faz a multiplicação e a divisão antes da soma, então não precisa de parênteses.
:::dica
Troque o `pass` por `return celsius * 9 / 5 + 32`. O `return` é o que entrega o resultado para quem chamou a função.
:::solucao
```python
def celsius_para_fahrenheit(celsius):
    fahrenheit = celsius * 9 / 5 + 32
    return fahrenheit
```
Uma função é uma receita com nome. A linha do `def` diz o nome da receita e o que ela precisa receber. As linhas com recuo dizem o que fazer. O `return` diz o que sai no final.

O parâmetro `celsius` é uma variável que nasce com o valor passado na chamada. Em `celsius_para_fahrenheit(100)`, ele vale 100. A conta é 100 × 9, que dá 900, dividido por 5, que dá 180, mais 32: o resultado é 212.

A ordem das contas é a da matemática: multiplicação e divisão primeiro, soma depois. Por isso a fórmula funciona sem parênteses. O erro seria colocar parênteses no lugar errado, como `celsius * 9 / (5 + 32)`, que divide por 37.

A divisão com `/` sempre produz um número com casas decimais. Por isso o resultado é `32.0`, e não `32`, mesmo quando a conta é exata.

O erro mais comum deste exercício é trocar o `return` por `print()`. O valor aparece na tela, mas a função não entrega nada: quem chamou recebe `None`. A diferença aparece quando você tenta usar o resultado, guardando em uma variável ou colocando dentro de outra conta.

A variável `fahrenheit` deixa a função fácil de ler, mas não é obrigatória. Dá para devolver a conta direto: `return celsius * 9 / 5 + 32`.

Como a função devolve o valor, quem chama decide o que fazer com ele: mostrar, comparar, guardar em uma lista. O exemplo abaixo usa a mesma função para montar uma tabela de conversão:

```python
def celsius_para_fahrenheit(celsius):
    return celsius * 9 / 5 + 32

for celsius in [0, 10, 20, 30, 40]:
    fahrenheit = celsius_para_fahrenheit(celsius)
    print(f"{celsius} °C = {fahrenheit:.1f} °F")
```

A formatação com `:.1f` fica em quem mostra o valor, e não dentro da função. Assim a função devolve o número completo, e cada parte do programa escolhe quantas casas quer exibir.

Uma curiosidade para testar: -40 é a única temperatura que tem o mesmo número nas duas escalas.
:::teste Água congelando
```chamada
celsius_para_fahrenheit(0)
```
```esperado
32.0
```
:::teste Água fervendo
```chamada
celsius_para_fahrenheit(100)
```
```esperado
212.0
```
:::teste Temperatura com casa decimal
```chamada
celsius_para_fahrenheit(36.5)
```
```esperado
97.7
```
:::teste Temperatura negativa
```chamada
celsius_para_fahrenheit(-40)
```
```esperado
-40.0
```
