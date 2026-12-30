---
titulo: Área e perímetro de um retângulo
descricao: Exercício resolvido de Python com variáveis. Calcule a área e o perímetro de um retângulo a partir da largura e da altura guardadas em variáveis.
assunto: variaveis-e-tipos
nivel: facil
---

Um terreno retangular tem 8 metros de largura e 5 metros de altura. O código inicial já guarda essas medidas nas variáveis `largura` e `altura`.

Crie mais duas variáveis, **com estes nomes**, e mostre o valor delas:

- `area`: a largura vezes a altura;
- `perimetro`: a soma dos quatro lados (a volta completa no terreno).

A saída deve ser:

```saida
Área: 40
Perímetro: 26
```

As contas devem usar as variáveis `largura` e `altura`, e não os números 8 e 5 escritos de novo.

:::inicial
```python
largura = 8
altura = 5

# Crie as variáveis area e perimetro

# Mostre os dois resultados
```
:::dica
Uma variável pode guardar o resultado de uma conta feita com outras variáveis: `area = largura * altura`.
:::dica
O retângulo tem dois lados com a medida da largura e dois com a medida da altura. O perímetro é `2 * largura + 2 * altura`.
:::dica
Para mostrar, use o `print()` com vírgula: `print("Área:", area)`. O nome da variável vai sem aspas e sem acento.
:::solucao
```python
largura = 8
altura = 5

area = largura * altura
perimetro = 2 * largura + 2 * altura

print("Área:", area)
print("Perímetro:", perimetro)
```
Quando o Python encontra `largura * altura`, ele troca cada nome pelo valor guardado (8 e 5), faz a conta e guarda o 40 em `area`. No perímetro, as duas multiplicações são feitas antes da soma: 16 mais 10. Outra forma de escrever a mesma conta é `2 * (largura + altura)`.

A vantagem de usar as variáveis nas contas: para calcular outro terreno, basta trocar os números das duas primeiras linhas. O resto do programa continua igual.

Repare que o nome da variável é `area`, sem acento, e o texto mostrado é `Área:`, com acento. Dentro das aspas o texto é livre. Nos nomes de variáveis, o costume é não usar acentos.
:::teste Mostra a área e o perímetro
```saida
Área: 40
Perímetro: 26
```
:::teste A variável area vale 40
```chamada
area
```
```esperado
40
```
:::teste A variável perimetro vale 26
```chamada
perimetro
```
```esperado
26
```
