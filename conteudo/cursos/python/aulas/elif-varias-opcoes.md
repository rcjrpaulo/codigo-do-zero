---
titulo: "elif: escolhendo entre várias opções"
descricao: Quando existem mais de dois caminhos, use elif. Aprenda a montar uma sequência de condições e a ordem certa para testar faixas de valores.
minutos: 30
status: completo
objetivos:
  - Usar elif para testar várias condições em sequência
  - Entender que só o primeiro bloco verdadeiro roda
  - Ordenar as condições ao testar faixas de valores
  - Usar else como caso que sobra
---

## Mais de dois caminhos

Com `if` e `else` o programa escolhe entre dois caminhos. Só que muita decisão do dia a dia tem três, quatro ou mais opções: bom dia, boa tarde ou boa noite. Ouro, prata ou bronze.

Para isso existe o `elif`, uma abreviação de *else if*: "senão, se". Ele entra entre o `if` e o `else` e traz uma **nova condição**.

```python entradas=14
hora = int(input("Que horas são (0 a 23)? "))

if hora < 12:
    print("Bom dia!")
elif hora < 18:
    print("Boa tarde!")
else:
    print("Boa noite!")
```

Leia assim: "se a hora for menor que 12, bom dia. Senão, se for menor que 18, boa tarde. Senão, boa noite".

Veja o que acontece com 21 horas:

```python entradas=21
hora = int(input("Que horas são (0 a 23)? "))

if hora < 12:
    print("Bom dia!")
elif hora < 18:
    print("Boa tarde!")
else:
    print("Boa noite!")
```

## Como o Python lê a sequência

O Python testa as condições **de cima para baixo** e para na **primeira** que for verdadeira. Ele roda o bloco dela e pula todo o resto, sem nem olhar as condições seguintes.

- O `if` vem sempre primeiro, uma vez só.
- Depois podem vir quantos `elif` você quiser, cada um com a sua condição e os seus dois-pontos.
- O `else` vem por último, sem condição. Ele pega tudo o que não passou em nenhum teste. É opcional.

De toda a sequência, **no máximo um bloco roda**.

Com vários `elif` dá para montar um menu:

```python entradas=2
opcao = input("Escolha 1, 2 ou 3: ")

if opcao == "1":
    print("Você escolheu suco.")
elif opcao == "2":
    print("Você escolheu água.")
elif opcao == "3":
    print("Você escolheu café.")
else:
    print("Opção inválida.")
```

Repare que a opção foi comparada como texto, com aspas, porque o `input()` devolve texto e aqui não há conta para fazer. Troque a entrada por `7` e veja o `else` trabalhar.

## A ordem importa nas faixas

Como o Python para na primeira condição verdadeira, a **ordem** das condições muda o resultado. Este programa deveria dar ouro para 90 pontos ou mais, prata para 80 ou mais e bronze para 50 ou mais:

```python
pontos = 95

if pontos >= 50:
    print("Bronze")
elif pontos >= 80:
    print("Prata")
elif pontos >= 90:
    print("Ouro")
```

Quem fez 95 pontos ficou com bronze. O motivo: 95 também é maior que 50, a primeira condição já deu verdadeiro e o Python nem chegou nas outras. É um erro de lógica, daqueles que não dão mensagem.

O conserto é testar primeiro a faixa **mais exigente**:

```python
pontos = 95

if pontos >= 90:
    print("Ouro")
elif pontos >= 80:
    print("Prata")
elif pontos >= 50:
    print("Bronze")
else:
    print("Sem medalha")
```

Quando o programa chega em `pontos >= 80`, você já sabe que os pontos são menores que 90: se não fossem, ele teria parado na linha de cima. Cada `elif` conta com o que os testes anteriores já descartaram.

> [!dica] Em faixas com `>=`, vá do maior valor para o menor. Em faixas com `<`, como no exemplo das horas, vá do menor para o maior.

## elif não é o mesmo que vários if

Trocar os `elif` por `if` parece dar na mesma, mas não dá. Cada `if` solto é uma decisão **independente**, testada sempre:

```python
pontos = 95

if pontos >= 90:
    print("Ouro")
if pontos >= 80:
    print("Prata")
if pontos >= 50:
    print("Bronze")
```

Saíram as três medalhas, porque as três condições são verdadeiras para 95. Use `elif` quando as opções forem **alternativas**: só uma delas pode valer.

## Erros comuns com elif

Escrever `else if`, separado. No Python é uma palavra só, `elif`:

```python erro=SyntaxError
hora = 15

if hora < 12:
    print("Bom dia!")
else if hora < 18:
    print("Boa tarde!")
```

Colocar um `elif` depois do `else`. O `else` é sempre o último:

```python erro=SyntaxError
hora = 15

if hora < 12:
    print("Bom dia!")
else:
    print("Boa noite!")
elif hora < 18:
    print("Boa tarde!")
```

## Resumo

- `elif` quer dizer "senão, se": uma nova condição, testada só quando as anteriores deram falso.
- A ordem é `if`, depois os `elif`, e o `else` no fim (opcional).
- O Python para na primeira condição verdadeira. No máximo um bloco roda.
- Em faixas de valores, a ordem das condições muda o resultado: comece pela mais exigente.
- Vários `if` soltos são decisões independentes. `if` com `elif` é uma escolha só.

:::exercicio semaforo
titulo: O semáforo

Leia a cor de um semáforo, escrita em letras minúsculas, e mostre o que o motorista deve fazer:

| Entrada | Saída |
|---|---|
| `verde` | `Siga` |
| `amarelo` | `Atenção` |
| `vermelho` | `Pare` |
| qualquer outra coisa | `Cor inválida` |

Para a entrada `amarelo`, a saída é:

```saida
Atenção
```

:::inicial
```python
cor = input("Cor do semáforo: ")

```
:::dica
São quatro caminhos: um `if`, dois `elif` e um `else`. As cores são textos, então compare com `==` e aspas.
:::dica
Comece com `if cor == "verde":` e siga com `elif cor == "amarelo":`. O `else`, sem condição, cuida de qualquer outro texto.
:::solucao
```python
cor = input("Cor do semáforo: ")

if cor == "verde":
    print("Siga")
elif cor == "amarelo":
    print("Atenção")
elif cor == "vermelho":
    print("Pare")
else:
    print("Cor inválida")
```
Cada condição compara o texto digitado com uma cor. O Python testa de cima para baixo e roda só o bloco da primeira comparação verdadeira. Se nenhuma for, sobra o `else`, que não tem condição e por isso serve para qualquer outro texto, como `azul` ou até `Verde` com maiúscula (para o Python, é um texto diferente de `verde`).
:::teste Verde
```entrada
verde
```
```saida
Siga
```
:::teste Amarelo
```entrada
amarelo
```
```saida
Atenção
```
:::teste Vermelho
```entrada
vermelho
```
```saida
Pare
```
:::teste Uma cor que não existe no semáforo
```entrada
azul
```
```saida
Cor inválida
```
:::fim

:::exercicio conceito-da-nota
titulo: Da nota para o conceito

Uma escola transforma a nota (de 0 a 10, pode ter casas decimais) em um conceito:

| Nota | Conceito |
|---|---|
| 9 ou mais | A |
| de 7 até menos de 9 | B |
| de 5 até menos de 7 | C |
| menos de 5 | D |

Leia a nota e mostre o conceito. Para a entrada `7.5`, a saída é:

```saida
Conceito: B
```

:::inicial
```python
nota = float(input("Nota: "))

```
:::dica
Teste as faixas da mais alta para a mais baixa, sempre com `>=`: primeiro 9, depois 7, depois 5.
:::dica
Você não precisa escrever "menor que 9" no segundo teste. Se o programa chegou no `elif nota >= 7:`, é porque a nota não passou no `if nota >= 9:`.
:::dica
O conceito D não precisa de condição: é o `else`.
:::solucao
```python
nota = float(input("Nota: "))

if nota >= 9:
    print("Conceito: A")
elif nota >= 7:
    print("Conceito: B")
elif nota >= 5:
    print("Conceito: C")
else:
    print("Conceito: D")
```
As condições vão da faixa mais exigente para a menos exigente. Como o Python para na primeira que for verdadeira, uma nota 9.5 fica com A e nem chega a ser testada contra o 7. Cada `elif` aproveita o que os testes de cima já descartaram, e por isso basta uma comparação por linha. O `>=` coloca as notas exatas 9, 7 e 5 na faixa de cima.

Outra forma de resolver é guardar a letra em uma variável dentro de cada bloco e fazer um único `print(f"Conceito: {conceito}")` no fim.
:::teste Nota 9 já é A
```entrada
9
```
```saida
Conceito: A
```
:::teste Nota 8.9 ainda é B
```entrada
8.9
```
```saida
Conceito: B
```
:::teste Nota 7 é B
```entrada
7
```
```saida
Conceito: B
```
:::teste Nota 5 é C
```entrada
5
```
```saida
Conceito: C
```
:::teste Nota 4.9 é D
```entrada
4.9
```
```saida
Conceito: D
```
:::fim

:::exercicio faixa-etaria
titulo: Conserte a faixa etária

Este programa deveria classificar a pessoa pela idade:

| Idade | Saída |
|---|---|
| até 11 anos | `Criança` |
| de 12 a 17 anos | `Adolescente` |
| de 18 a 59 anos | `Adulto` |
| 60 anos ou mais | `Idoso` |

Ele roda sem dar erro, mas responde errado para muita gente: quem tem 30 anos aparece como adolescente. Descubra o erro de lógica e conserte.

Para a entrada `30`, a saída certa é:

```saida
Adulto
```

:::inicial
```python
idade = int(input("Idade: "))

if idade >= 12:
    print("Adolescente")
elif idade >= 18:
    print("Adulto")
elif idade >= 60:
    print("Idoso")
else:
    print("Criança")
```
:::dica
Acompanhe o programa com a idade 30, linha por linha. Qual é a primeira condição verdadeira? O Python para nela.
:::dica
As condições estão certas, o que está errado é a **ordem**. Com `>=`, a faixa mais exigente vem primeiro.
:::dica
A ordem certa é: `idade >= 60`, depois `idade >= 18`, depois `idade >= 12`. Lembre de levar o `print()` de cada condição junto com ela.
:::solucao
```python
idade = int(input("Idade: "))

if idade >= 60:
    print("Idoso")
elif idade >= 18:
    print("Adulto")
elif idade >= 12:
    print("Adolescente")
else:
    print("Criança")
```
No programa original, o primeiro teste era `idade >= 12`. Como 30 e 70 também são maiores que 12, todo mundo com 12 anos ou mais parava ali e virava adolescente: os outros dois `elif` nunca tinham chance de rodar. Testando da maior idade para a menor, cada pessoa para na faixa certa. O `else` continua cuidando de quem não passou em nenhum teste, ou seja, de quem tem menos de 12 anos.
:::teste 11 anos
```entrada
11
```
```saida
Criança
```
:::teste 12 anos
```entrada
12
```
```saida
Adolescente
```
:::teste 18 anos
```entrada
18
```
```saida
Adulto
```
:::teste 59 anos
```entrada
59
```
```saida
Adulto
```
:::teste 60 anos
```entrada
60
```
```saida
Idoso
```
:::fim

:::exercicio valor-do-frete
titulo: O valor do frete

Uma loja virtual cobra o frete de acordo com o valor da compra:

| Valor da compra | Frete |
|---|---|
| 200 reais ou mais | grátis (0 reais) |
| de 100 até menos de 200 reais | 15 reais |
| menos de 100 reais | 25 reais |

Leia o valor da compra (pode ter centavos) e mostre o frete e o total a pagar (compra mais frete), os dois com duas casas decimais.

Para a entrada `150`, a saída é:

```saida
Frete: R$ 15.00
Total: R$ 165.00
```

:::inicial
```python
compra = float(input("Valor da compra: "))

```
:::dica
Não escreva os `print()` três vezes. Em cada bloco, só guarde o valor do frete em uma variável: `frete = 0`, `frete = 15` ou `frete = 25`.
:::dica
Teste as faixas da maior para a menor: `if compra >= 200:`, depois `elif compra >= 100:`, e o `else` para o resto.
:::dica
Depois da sequência, fora dos blocos, calcule `total = compra + frete` e mostre as duas linhas com `:.2f`.
:::solucao
```python
compra = float(input("Valor da compra: "))

if compra >= 200:
    frete = 0
elif compra >= 100:
    frete = 15
else:
    frete = 25

total = compra + frete
print(f"Frete: R$ {frete:.2f}")
print(f"Total: R$ {total:.2f}")
```
A sequência `if`, `elif`, `else` tem um único trabalho: escolher o valor do frete. Como sempre um dos três blocos roda, a variável `frete` com certeza existe quando o programa chega na conta do total. O cálculo e os dois `print()` ficam fora dos blocos e são escritos uma vez só. O `:.2f` funciona também com o frete inteiro e mostra `0.00`, `15.00` ou `25.00`.
:::teste Compra de 200 tem frete grátis
```entrada
200
```
```saida
Frete: R$ 0.00
Total: R$ 200.00
```
:::teste Compra de 199.90
```entrada
199.9
```
```saida
Frete: R$ 15.00
Total: R$ 214.90
```
:::teste Compra de 100
```entrada
100
```
```saida
Frete: R$ 15.00
Total: R$ 115.00
```
:::teste Compra de 99.99
```entrada
99.99
```
```saida
Frete: R$ 25.00
Total: R$ 124.99
```
:::teste Compra de 40
```entrada
40
```
```saida
Frete: R$ 25.00
Total: R$ 65.00
```
:::fim

:::quiz
? Em uma sequência com if, dois elif e else, quantos blocos podem rodar na mesma execução?
- Todos os que tiverem condição verdadeira
+ Só um
- Nenhum ou todos
= O Python para na primeira condição verdadeira e pula o resto. Se nenhuma for verdadeira, roda o else.

? A variável `pontos` vale 95. O programa testa `if pontos >= 50` (mostra Bronze) e depois `elif pontos >= 90` (mostra Ouro). O que aparece?
+ Bronze
- Ouro
- Bronze e Ouro
= 95 é maior que 50, então a primeira condição já é verdadeira e o elif nem é testado. Por isso a faixa mais exigente deve vir primeiro.

? Onde o else fica em uma sequência com elif?
- Logo depois do if
- Em qualquer lugar
+ Por último, depois de todos os elif
= O else é o caso que sobra. Nada pode vir depois dele na mesma sequência.

? Qual é a diferença entre usar três if soltos e usar if com dois elif?
- Nenhuma, é só outro jeito de escrever
+ Os if soltos são testados sempre, e mais de um bloco pode rodar
- Os if soltos dão erro
= Cada if solto é uma decisão independente. Com elif, as opções são alternativas e só a primeira verdadeira roda.
:::fim
