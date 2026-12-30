---
titulo: "and, or e not: juntando condições"
descricao: Combine condições com and, or e not, teste faixas de valores e escreva ifs dentro de ifs sem se perder no recuo.
minutos: 35
status: completo
objetivos:
  - Combinar condições com and e or
  - Inverter uma condição com not
  - Testar se um valor está dentro de uma faixa
  - Escrever um if dentro de outro
---

## Uma pergunta só nem sempre basta

Muitas regras do dia a dia dependem de mais de uma coisa. Para ir na montanha-russa é preciso ter idade **e** altura. O ingresso é mais barato para criança **ou** para idoso. A loja abre se **não** for feriado.

Esse "e", esse "ou" e esse "não" existem no Python. São os **operadores lógicos**: `and`, `or` e `not`. Eles juntam comparações, e o resultado continua sendo `True` ou `False`.

## and: as duas precisam ser verdadeiras

O `and` ("e") só dá `True` quando as condições dos **dois lados** são verdadeiras.

```python
idade = 14
altura = 1.35

print(idade >= 12)
print(altura >= 1.40)
print(idade >= 12 and altura >= 1.40)
```

A idade passou, a altura não. Como o `and` exige as duas, o resultado final é `False`. Dentro de um `if`, fica assim:

```python entradas=14|1.52
idade = int(input("Idade: "))
altura = float(input("Altura em metros: "))

if idade >= 12 and altura >= 1.40:
    print("Pode ir na montanha-russa.")
else:
    print("Ainda não pode.")
```

## or: basta uma

O `or` ("ou") dá `True` quando **pelo menos uma** das condições é verdadeira. Só dá `False` quando as duas são falsas.

```python entradas=domingo
dia = input("Que dia é hoje? ")

if dia == "sábado" or dia == "domingo":
    print("Fim de semana!")
else:
    print("Dia de semana.")
```

A tabela abaixo resume os dois operadores:

| A | B | `A and B` | `A or B` |
|---|---|---|---|
| `True` | `True` | `True` | `True` |
| `True` | `False` | `False` | `True` |
| `False` | `True` | `False` | `True` |
| `False` | `False` | `False` | `False` |

> [!atencao] Cada lado do `and` e do `or` precisa ser uma comparação **completa**. Em português a gente fala "se o dia for sábado ou domingo", mas no Python é preciso repetir a variável: `dia == "sábado" or dia == "domingo"`.

Veja o que acontece quando a comparação fica pela metade. O programa não dá erro, mas responde errado:

```python
dia = "terça"

if dia == "sábado" or "domingo":
    print("Fim de semana!")
```

Era terça e saiu "Fim de semana!". O Python não entende `"domingo"` sozinho como uma pergunta sobre o dia, e a condição acaba valendo sempre.

## not: o contrário

O `not` ("não") vai na frente de uma condição e inverte o resultado: `True` vira `False`, e `False` vira `True`.

```python
print(not True)
print(not 5 > 3)
```

Ele combina muito bem com variáveis do tipo `bool`, porque a linha fica parecida com uma frase:

```python
feriado = False

if not feriado:
    print("A loja está aberta.")
```

## Testando uma faixa de valores

"A nota está entre 0 e 10" são, na verdade, duas condições: a nota é maior ou igual a 0 **e** menor ou igual a 10. Dá para escrever com `and`, e o Python também aceita a forma da matemática, com a variável no meio:

```python
nota = 8.5

print(nota >= 0 and nota <= 10)
print(0 <= nota <= 10)
```

As duas linhas fazem a mesma pergunta. Use a que você achar mais fácil de ler.

## Misturando and e or

Quando `and` e `or` aparecem na mesma condição, o Python resolve **primeiro o `and`**, do mesmo jeito que a multiplicação vem antes da soma. Para mudar a ordem, ou só para deixar claro, use parênteses.

Uma loja dá desconto para quem tem cupom e, além disso, é menor de 18 anos ou estudante. Esta pessoa tem 15 anos e não tem cupom:

```python
idade = 15
estudante = False
tem_cupom = False

print(idade < 18 or estudante and tem_cupom)
print((idade < 18 or estudante) and tem_cupom)
```

Sem parênteses, o Python juntou `estudante and tem_cupom` primeiro, e a regra virou outra: bastou ser menor de 18. Com parênteses, o cupom passou a ser exigido de todo mundo, que era a intenção.

> [!dica] Misturou `and` com `or`? Coloque parênteses. Ninguém precisa decorar a ordem, e quem lê entende na hora.

## Um if dentro de outro

O bloco de um `if` pode ter qualquer comando, inclusive outro `if`. Isso é útil quando você quer dar uma **resposta diferente para cada motivo**.

```python entradas=14|1.30
idade = int(input("Idade: "))
altura = float(input("Altura em metros: "))

if idade >= 12:
    if altura >= 1.40:
        print("Pode ir na montanha-russa.")
    else:
        print("Você tem idade, mas falta altura.")
else:
    print("Você ainda não tem idade.")
```

O `if` de dentro só é testado quando o de fora deu verdadeiro. Repare no recuo: o bloco do `if` de dentro tem 8 espaços, 4 de cada nível. E cada `else` pertence ao `if` que está **alinhado com ele**.

Quando a resposta é uma só, o `and` resolve em uma linha e fica mais simples. Quando cada situação pede uma mensagem, o `if` dentro do outro é o caminho.

## Um erro comum de escrita

Assim como no `or`, não dá para deixar a comparação pela metade no `and`. Aqui o Python acusa o erro:

```python erro=SyntaxError
idade = 30

if idade >= 18 and < 60:
    print("Adulto")
```

O certo é `idade >= 18 and idade < 60`, ou então `18 <= idade < 60`.

## Resumo

- `and`: verdadeiro só quando as duas condições são verdadeiras.
- `or`: verdadeiro quando pelo menos uma é verdadeira.
- `not`: inverte o resultado da condição.
- Cada lado do `and` e do `or` é uma comparação completa, com a variável repetida.
- Faixa de valores: `x >= 1 and x <= 10` ou `1 <= x <= 10`.
- O `and` é resolvido antes do `or`. Na dúvida, parênteses.
- Um `if` pode ficar dentro de outro, com um nível a mais de recuo.

:::exercicio numero-na-faixa
titulo: Entre 1 e 10

Leia um número inteiro. Se ele estiver entre 1 e 10 (o 1 e o 10 também valem), mostre `Dentro da faixa`. Senão, mostre `Fora da faixa`.

Para a entrada `7`, a saída é:

```saida
Dentro da faixa
```

Para a entrada `11`, a saída é:

```saida
Fora da faixa
```

:::inicial
```python
numero = int(input("Digite um número: "))

```
:::dica
Estar entre 1 e 10 são duas condições ao mesmo tempo: ser maior ou igual a 1 **e** menor ou igual a 10.
:::dica
Junte as duas com `and`: `if numero >= 1 and numero <= 10:`. Também vale a forma `if 1 <= numero <= 10:`.
:::solucao
```python
numero = int(input("Digite um número: "))

if numero >= 1 and numero <= 10:
    print("Dentro da faixa")
else:
    print("Fora da faixa")
```
O número precisa passar nos dois testes, por isso o `and`: se ele for menor que 1 ou maior que 10, uma das comparações dá falso e o programa vai para o `else`. Os operadores `>=` e `<=` incluem as pontas da faixa. A variável aparece nos dois lados do `and`, porque cada lado é uma comparação completa. A condição `1 <= numero <= 10` faz exatamente a mesma coisa.
:::teste O número 7
```entrada
7
```
```saida
Dentro da faixa
```
:::teste O 1 vale
```entrada
1
```
```saida
Dentro da faixa
```
:::teste O 10 vale
```entrada
10
```
```saida
Dentro da faixa
```
:::teste O zero fica de fora
```entrada
0
```
```saida
Fora da faixa
```
:::teste O 11 fica de fora
```entrada
11
```
```saida
Fora da faixa
```
:::fim

:::exercicio meia-entrada
titulo: Quem paga meia-entrada

Em um cinema, paga meia-entrada quem tem menos de 12 anos, quem tem 60 anos ou mais e quem é estudante, com qualquer idade.

Leia a idade (número inteiro) e, na linha seguinte, a resposta para a pergunta "É estudante?", que vem como `s` (sim) ou `n` (não). Mostre `Meia-entrada` ou `Inteira`.

Para as entradas `25` e `s`, a saída é:

```saida
Meia-entrada
```

Para as entradas `25` e `n`, a saída é:

```saida
Inteira
```

:::inicial
```python
idade = int(input("Idade: "))
estudante = input("É estudante? (s/n) ")

```
:::dica
Basta **uma** das três situações para pagar meia. Qual operador dá verdadeiro quando pelo menos uma condição é verdadeira?
:::dica
São três comparações completas ligadas por `or`: a idade menor que 12, a idade maior ou igual a 60, e a resposta igual a `"s"`.
:::dica
A linha fica assim: `if idade < 12 or idade >= 60 or estudante == "s":`.
:::solucao
```python
idade = int(input("Idade: "))
estudante = input("É estudante? (s/n) ")

if idade < 12 or idade >= 60 or estudante == "s":
    print("Meia-entrada")
else:
    print("Inteira")
```
O `or` pode ligar mais de duas condições: o resultado é verdadeiro se pelo menos uma delas for. Aqui cada condição é uma das regras do cinema. A resposta do estudante é comparada como texto, com aspas. Só chega no `else` quem falhou nas três: tem de 12 a 59 anos e não é estudante. Atenção às pontas: quem tem 12 anos já paga inteira (a regra é **menos de** 12), e quem tem 60 já paga meia.
:::teste Criança de 11 anos
```entrada
11
n
```
```saida
Meia-entrada
```
:::teste Com 12 anos já paga inteira
```entrada
12
n
```
```saida
Inteira
```
:::teste Com 59 anos, sem ser estudante
```entrada
59
n
```
```saida
Inteira
```
:::teste Com 60 anos
```entrada
60
n
```
```saida
Meia-entrada
```
:::teste Estudante de 25 anos
```entrada
25
s
```
```saida
Meia-entrada
```
:::fim

:::exercicio voto
titulo: O voto é obrigatório?

De forma simplificada, a regra do voto no Brasil é esta:

| Idade | Saída |
|---|---|
| menos de 16 anos | `Não vota` |
| 16 ou 17 anos | `Voto facultativo` |
| de 18 a 69 anos | `Voto obrigatório` |
| 70 anos ou mais | `Voto facultativo` |

Leia a idade (número inteiro) e mostre a situação da pessoa. Para a entrada `16`, a saída é:

```saida
Voto facultativo
```

:::inicial
```python
idade = int(input("Idade: "))

```
:::dica
São três respostas possíveis, então a estrutura é `if`, `elif` e `else`. Comece pelo caso mais simples: quem tem menos de 16 anos.
:::dica
O voto obrigatório é uma faixa: 18 anos ou mais **e** 69 anos ou menos. Use `and`, ou a forma `18 <= idade <= 69`.
:::dica
Depois de tirar quem tem menos de 16 e quem está na faixa de 18 a 69, só sobram as idades do voto facultativo (16, 17 e de 70 em diante). Elas podem ficar no `else`.
:::solucao
```python
idade = int(input("Idade: "))

if idade < 16:
    print("Não vota")
elif idade >= 18 and idade <= 69:
    print("Voto obrigatório")
else:
    print("Voto facultativo")
```
O primeiro teste separa quem ainda não vota. O segundo usa `and` para a faixa do voto obrigatório, com as pontas 18 e 69 incluídas. Quem não passou em nenhum dos dois tem 16 ou 17 anos, ou tem 70 ou mais: os dois grupos recebem a mesma resposta, e o `else` cuida deles de uma vez.

Outra solução válida é testar o voto facultativo com `or`, escrevendo `elif idade <= 17 or idade >= 70:`, e deixar o obrigatório para o `else`.
:::teste 15 anos
```entrada
15
```
```saida
Não vota
```
:::teste 16 anos
```entrada
16
```
```saida
Voto facultativo
```
:::teste 18 anos
```entrada
18
```
```saida
Voto obrigatório
```
:::teste 69 anos
```entrada
69
```
```saida
Voto obrigatório
```
:::teste 70 anos
```entrada
70
```
```saida
Voto facultativo
```
:::fim

:::exercicio login-e-senha
titulo: Login com dois avisos

Um sistema tem um único usuário cadastrado: o usuário é `admin` e a senha é `segredo123`.

Leia o usuário e, na linha seguinte, a senha. Mostre:

- `Usuário não encontrado` se o usuário não for `admin` (nesse caso a senha nem importa);
- `Senha incorreta` se o usuário estiver certo e a senha estiver errada;
- `Bem-vindo, admin!` se os dois estiverem certos.

Para as entradas `admin` e `1234`, a saída é:

```saida
Senha incorreta
```

:::inicial
```python
usuario = input("Usuário: ")
senha = input("Senha: ")

```
:::dica
Um `and` sozinho só diz se os dois estão certos, e aqui cada problema tem um aviso diferente. Pense em duas perguntas, uma depois da outra.
:::dica
Primeiro pergunte pelo usuário: `if usuario == "admin":`. A pergunta da senha só faz sentido **dentro** desse bloco.
:::dica
Dentro do primeiro `if`, com 8 espaços de recuo nos `print()`, vai um `if senha == "segredo123":` com o seu `else`. O `else` do `if` de fora, encostado na margem, mostra `Usuário não encontrado`.
:::solucao
```python
usuario = input("Usuário: ")
senha = input("Senha: ")

if usuario == "admin":
    if senha == "segredo123":
        print("Bem-vindo, admin!")
    else:
        print("Senha incorreta")
else:
    print("Usuário não encontrado")
```
O `if` de fora confere o usuário. Só quando ele está certo o programa entra no bloco e faz a segunda pergunta, sobre a senha. Cada `else` pertence ao `if` alinhado com ele: o de dentro (4 espaços) responde pela senha errada, e o de fora (na margem) responde pelo usuário errado. Por isso, quando o usuário não existe, a senha nem chega a ser comparada.

Também dá para resolver sem aninhar, com `if usuario != "admin":`, depois `elif senha != "segredo123":` e o `else` para o caso certo.
:::teste Usuário e senha certos
```entrada
admin
segredo123
```
```saida
Bem-vindo, admin!
```
:::teste Senha errada
```entrada
admin
1234
```
```saida
Senha incorreta
```
:::teste Usuário errado com a senha certa
```entrada
maria
segredo123
```
```saida
Usuário não encontrado
```
:::teste Tudo errado
```entrada
visitante
abc
```
```saida
Usuário não encontrado
```
:::fim

:::quiz
? Qual é o resultado de `5 > 3 and 2 > 8`?
- `True`
+ `False`
- Dá erro
= O and exige que as duas comparações sejam verdadeiras. A segunda é falsa, então o resultado é falso.

? Qual é o resultado de `5 > 3 or 2 > 8`?
+ `True`
- `False`
- Dá erro
= Para o or basta uma comparação verdadeira, e a primeira é.

? A variável `chovendo` vale `False`. Qual é o resultado de `not chovendo`?
+ `True`
- `False`
- `None`
= O not inverte o valor: o que era falso vira verdadeiro.

? Qual condição testa corretamente se `idade` está entre 18 e 30, incluindo as pontas?
- `idade >= 18 and <= 30`
- `idade >= 18 or idade <= 30`
+ `idade >= 18 and idade <= 30`
= As duas comparações precisam ser completas e valer ao mesmo tempo, por isso o and. Com or, qualquer idade passaria.
:::fim
