---
titulo: "Variáveis: guardando valores"
descricao: Aprenda a guardar valores em variáveis no Python, a dar bons nomes a elas e a mudar o valor guardado ao longo do programa.
minutos: 25
status: completo
objetivos:
  - Criar variáveis com o sinal de igual
  - Usar o valor de uma variável em contas e no print()
  - Trocar e atualizar o valor de uma variável
  - Escolher nomes válidos e fáceis de entender
---

## Por que guardar valores

Até aqui, todo número e todo texto era escrito direto dentro do `print()`. Funciona, mas tem um problema: o programa não **lembra** de nada. Se o preço de um produto aparece em cinco linhas e o preço muda, você precisa consertar as cinco.

A solução é dar um **nome** ao valor. Esse nome com um valor guardado se chama **variável**.

Pense em uma caixa com uma etiqueta colada. A etiqueta é o nome, e dentro da caixa fica o valor. Quando você precisa do valor, basta dizer o nome da etiqueta.

## Criando uma variável

Para criar uma variável, escreva o nome, o sinal de igual e o valor:

```python
idade = 15
print(idade)
```

A primeira linha guarda o número 15 com o nome `idade`. A segunda mostra o que está guardado.

O sinal `=` aqui não é o "igual" da matemática. Ele é uma ordem: **guarde o valor da direita no nome da esquerda**. Uma boa forma de ler `idade = 15` é "idade recebe 15".

Repare que o nome da variável vai **sem aspas**. Com aspas, vira um texto comum:

```python
idade = 15
print("idade")
print(idade)
```

A primeira saída é a palavra idade. A segunda é o valor guardado.

Variáveis também guardam textos:

```python
nome = "Lia"
cidade = "Belém"
print(nome, "mora em", cidade)
```

## Usando variáveis em contas

Uma variável pode entrar em qualquer conta, no lugar do número que ela guarda.

```python
preco = 12
quantidade = 3
total = preco * quantidade
print("Total da compra:", total)
```

Na terceira linha, o Python primeiro calcula o lado direito (`12 * 3`) e só depois guarda o resultado em `total`.

A vantagem aparece na hora de mudar. Toque em **Editar**, troque o preço para 20 e rode de novo: você mexe em uma linha só e o resto do programa acompanha.

## Trocando o valor

O nome já diz: o valor de uma variável pode variar. Se você guardar outro valor no mesmo nome, o antigo é jogado fora.

```python
pontos = 10
print(pontos)
pontos = 25
print(pontos)
```

Também dá para calcular o valor novo a partir do valor atual:

```python
pontos = 10
pontos = pontos + 5
print(pontos)
```

Na matemática, `pontos = pontos + 5` não faria sentido. No Python faz, porque o lado direito é resolvido primeiro: `10 + 5` dá 15, e então o 15 é guardado em `pontos`, no lugar do 10.

### A variável guarda o valor, não a conta

Tente prever a saída antes de rodar:

```python
preco = 10
dobro = preco * 2
preco = 50
print(dobro)
```

Saiu 20, e não 100. Quando a linha 2 rodou, o preço era 10, então `dobro` guardou o número 20. Mudar `preco` depois não refaz a conta.

## A variável precisa existir antes de ser usada

O Python lê de cima para baixo. Se você usar um nome que ainda não foi criado, ele não sabe do que se trata:

```python erro=NameError
print(saldo)
saldo = 100
```

O mesmo erro aparece quando o nome é digitado de um jeito na criação e de outro no uso:

```python erro=NameError
quantidade = 4
print(quantidde)
```

Maiúsculas e minúsculas também contam: `nome`, `Nome` e `NOME` são três nomes diferentes.

> [!dica] Deu `NameError`? Compare, letra por letra, o nome que aparece na mensagem com o nome que você usou ao criar a variável.

## Regras para os nomes

O Python tem poucas regras para nomes de variáveis:

- Só letras, números e o sublinhado `_`.
- Não pode começar com número.
- Não pode ter espaço.

Quando o nome tem mais de uma palavra, o costume no Python é escrever tudo em minúsculas e separar com sublinhado: `nota_final`, `preco_do_produto`. E, por costume, os nomes ficam sem acento e sem cedilha: `preco` em vez de `preço`.

```python
nota_final = 8
aluno_1 = "Bruno"
print(aluno_1, "tirou", nota_final)
```

Nome com espaço é erro de escrita:

```python erro=SyntaxError
nota final = 8
```

Além das regras, vale o bom senso: escolha nomes que digam o que está guardado. `preco` é melhor que `p`, e `total_da_compra` é melhor que `x`. O programa roda igual, mas quem lê entende muito mais rápido.

> [!atencao] Não use como nome de variável uma palavra que o Python já usa, como `print`. Se você escrever `print = 5`, o comando `print()` para de funcionar no resto do programa.

## Resumo

- Uma variável é um nome que guarda um valor: `idade = 15`.
- O `=` quer dizer "recebe": o lado direito é calculado e guardado no nome da esquerda.
- O nome da variável vai sem aspas. Com aspas é um texto comum.
- Guardar outro valor no mesmo nome substitui o anterior. `pontos = pontos + 5` atualiza o valor.
- A variável precisa ser criada antes de ser usada, com o nome escrito exatamente igual.
- Nomes: letras, números e `_`, sem espaço e sem começar com número. Prefira nomes claros.

:::exercicio ficha-do-produto
titulo: Ficha do produto

Uma papelaria vende um caderno por 18 reais, e um cliente levou 3.

O programa já tem as variáveis `produto` e `preco`. Complete:

1. Crie a variável `quantidade` com o valor 3.
2. Crie a variável `total` com o preço vezes a quantidade (use as variáveis, não os números).
3. Mostre a ficha exatamente assim:

```saida
Produto: Caderno
Preço: 18
Quantidade: 3
Total: 54
```

:::inicial
```python
produto = "Caderno"
preco = 18

# Crie as variáveis quantidade e total

# Mostre as quatro linhas da ficha
print("Produto:", produto)
```
:::dica
Para criar uma variável, escreva o nome, o sinal `=` e o valor. A conta do total usa as outras duas variáveis: `preco * quantidade`.
:::dica
Cada linha da ficha é um `print()` com um texto e uma variável separados por vírgula, como o que já está pronto: `print("Preço:", preco)`.
:::solucao
```python
produto = "Caderno"
preco = 18
quantidade = 3
total = preco * quantidade

print("Produto:", produto)
print("Preço:", preco)
print("Quantidade:", quantidade)
print("Total:", total)
```
O `total` não foi escrito como 54: ele é calculado a partir de `preco` e `quantidade`. Se amanhã o preço mudar, basta trocar uma linha e o total sai certo sozinho. Repare também que, no `print()`, o texto `"Preço:"` vai entre aspas (pode ter acento, é só um texto) e a variável `preco` vai sem aspas.
:::teste Mostra a ficha completa
```saida
Produto: Caderno
Preço: 18
Quantidade: 3
Total: 54
```
:::teste A variável quantidade vale 3
```chamada
quantidade
```
```esperado
3
```
:::teste A variável total vale 54
```chamada
total
```
```esperado
54
```
:::fim

:::exercicio placar-do-jogo
titulo: Conserte o placar

O programa abaixo deveria mostrar os pontos de um jogo, mas tem dois problemas com variáveis. Rode, leia a mensagem de erro e conserte um de cada vez.

A saída certa é:

```saida
Pontos no início: 50
Total de pontos: 75
```

:::inicial
```python
print("Pontos no início:", pontos)
pontos = 50
bonus = 25
print("Total de pontos:", pontos + bonnus)
```
:::dica
O primeiro erro é de ordem: a linha 1 usa a variável `pontos`, mas ela só é criada na linha 2. O Python lê de cima para baixo.
:::dica
Depois de subir a linha `pontos = 50` para o começo, rode de novo. O próximo `NameError` mostra um nome que foi digitado diferente do nome criado: compare `bonus` com `bonnus`.
:::solucao
```python
pontos = 50
print("Pontos no início:", pontos)
bonus = 25
print("Total de pontos:", pontos + bonus)
```
Os dois erros eram `NameError`, por motivos diferentes. No primeiro, a variável era usada antes de existir: criar `pontos` uma linha depois não adianta, porque o Python executa na ordem. No segundo, o nome `bonnus` nunca foi criado: a variável se chama `bonus`. Para o Python, uma letra a mais já é outro nome.
:::teste Mostra as duas linhas do placar
```saida
Pontos no início: 50
Total de pontos: 75
```
:::fim

:::exercicio cofrinho
titulo: O cofrinho

Você tinha 20 reais no cofrinho. Ganhou 15 reais de mesada e, depois, gastou 8 reais em um lanche.

Use **uma única variável**, chamada `cofrinho`, e atualize o valor dela a cada passo. Mostre o valor depois de cada mudança:

```saida
Começo: 20
Depois da mesada: 35
Depois do lanche: 27
```

:::inicial
```python
cofrinho = 20
print("Começo:", cofrinho)

# Some 15 ao cofrinho e mostre

# Tire 8 do cofrinho e mostre
```
:::dica
Para atualizar uma variável a partir do valor que ela já tem, use o próprio nome dos dois lados: `cofrinho = cofrinho + 15`.
:::dica
Depois de cada atualização vem um `print()`. Para o lanche, a conta é de subtração: `cofrinho = cofrinho - 8`.
:::solucao
```python
cofrinho = 20
print("Começo:", cofrinho)

cofrinho = cofrinho + 15
print("Depois da mesada:", cofrinho)

cofrinho = cofrinho - 8
print("Depois do lanche:", cofrinho)
```
Em `cofrinho = cofrinho + 15`, o Python calcula primeiro o lado direito (20 + 15) e guarda o 35 no mesmo nome, no lugar do 20. A ordem das linhas é o que faz cada `print()` mostrar um valor diferente da mesma variável. Um erro comum é escrever só `cofrinho + 15`, sem o `cofrinho =` na frente: a conta é feita, mas o resultado não é guardado em lugar nenhum.
:::teste Mostra os três valores
```saida
Começo: 20
Depois da mesada: 35
Depois do lanche: 27
```
:::teste No fim, cofrinho vale 27
```chamada
cofrinho
```
```esperado
27
```
:::fim

:::exercicio troca-de-copos
titulo: Troca de copos

O copo A está com suco e o copo B está com leite. Troque o conteúdo dos dois **usando as variáveis**, sem escrever as palavras suco e leite de novo.

A saída deve ser:

```saida
Copo A: leite
Copo B: suco
```

Pense na vida real: para trocar o conteúdo de dois copos cheios, você precisa de um terceiro copo vazio.

:::inicial
```python
copo_a = "suco"
copo_b = "leite"

# Faça a troca aqui

print("Copo A:", copo_a)
print("Copo B:", copo_b)
```
:::dica
Se você escrever `copo_a = copo_b` logo de cara, o suco é perdido: os dois copos ficam com leite. Antes disso, guarde o suco em outro lugar.
:::dica
Crie uma terceira variável, por exemplo `copo_extra = copo_a`. Agora o suco está a salvo e você pode fazer `copo_a = copo_b`.
:::dica
O último passo é colocar no copo B o que ficou guardado: `copo_b = copo_extra`.
:::solucao
```python
copo_a = "suco"
copo_b = "leite"

copo_extra = copo_a
copo_a = copo_b
copo_b = copo_extra

print("Copo A:", copo_a)
print("Copo B:", copo_b)
```
Guardar um valor novo em uma variável apaga o antigo. Por isso a troca direta não funciona: depois de `copo_a = copo_b`, não sobra suco em lugar nenhum. A variável `copo_extra` segura o suco enquanto o copo A recebe o leite, e no fim devolve o suco para o copo B. Trocar dois valores com uma variável auxiliar é um dos movimentos mais clássicos da programação.
:::teste Mostra os copos trocados
```saida
Copo A: leite
Copo B: suco
```
:::teste copo_a ficou com leite
```chamada
copo_a
```
```esperado
"leite"
```
:::teste copo_b ficou com suco
```chamada
copo_b
```
```esperado
"suco"
```
:::fim

:::quiz
? Depois das linhas `x = 5` e `x = x + 2`, quanto vale `x`?
- 5
+ 7
- 2
- Dá erro, porque x não pode ser igual a x + 2
= O lado direito é calculado primeiro (5 + 2) e o resultado, 7, é guardado em x no lugar do 5.

? Qual destes é um nome de variável válido no Python?
- `2nota`
- `nota final`
+ `nota_final`
- `nota-final`
= Nomes não podem começar com número nem ter espaço ou hífen. O sublinhado é o jeito de separar palavras.

? Um programa tem, nesta ordem, as linhas `preco = 10`, `dobro = preco * 2` e `preco = 30`. Quanto vale `dobro` no fim?
+ 20
- 60
- 30
= A conta foi feita quando o preço era 10, e dobro guardou o resultado, 20. Mudar preco depois não refaz a conta.

? O que acontece quando o programa usa uma variável que ainda não foi criada?
- O Python cria a variável com o valor 0
- O Python mostra uma linha em branco
+ O Python para e mostra um NameError
= O Python não adivinha valores. Um nome que ainda não existe causa NameError.
:::fim
