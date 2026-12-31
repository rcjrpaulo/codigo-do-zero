---
titulo: Desafio final e próximos passos
descricao: "Revise o curso com um desafio final e veja o caminho para continuar: instalar o Python no computador, escolher uma área e seguir praticando."
minutos: 40
status: completo
objetivos:
  - Revisar os principais assuntos do curso
  - Resolver um desafio que junta vários temas
  - Saber como instalar o Python e um editor no computador
  - Conhecer os caminhos de estudo depois do básico
---

## Você chegou à última aula

Na primeira aula, o seu programa mostrava uma frase na tela. Agora você constrói jogos, agendas que guardam dados em arquivo e analisadores de texto. Esta aula tem duas partes: quatro desafios, que misturam os assuntos do curso sem avisar qual usar, e uma conversa franca sobre o que estudar depois.

## O que você já sabe fazer

| Módulo | O que ficou na sua caixa de ferramentas |
|---|---|
| Primeiros passos | `print()`, contas, comentários, ler mensagens de erro |
| Variáveis e tipos | Variáveis, `int`, `float`, `str`, `bool`, conversões |
| Entrada e saída | `input()`, f-strings, formatação com `:.2f` |
| Condições | `if`, `elif`, `else`, `and`, `or`, `not` |
| Repetições | `while`, `for`, `range()`, contadores, `break` e `continue` |
| Listas | Criar, alterar, percorrer, fatiar e ordenar |
| Textos | Posições, fatias e métodos como `strip()`, `split()` e `replace()` |
| Tuplas, dicionários e conjuntos | Chave e valor, contagem, itens sem repetição |
| Funções | `def`, parâmetros, `return`, escopo, valores padrão |
| Erros e exceções | `try`, `except`, validação de entradas, `raise` |
| Arquivos e módulos | `import`, `math`, `random`, `datetime`, ler e escrever arquivos |
| Projetos | Planejar em etapas e juntar tudo em um programa completo |

Tudo isso cabe em um programa pequeno. Leia este com calma e veja quantas ideias do curso você reconhece:

```python
def calcular_media(notas):
    """Devolve a média de uma lista de notas."""
    return sum(notas) / len(notas)

def situacao(media):
    if media >= 7:
        return "aprovado"
    return "em recuperação"

turma = {"Marina": [8.5, 9.0, 7.5], "Caio": [5.0, 6.5, 6.0], "Teresa": [7.0, 7.0]}

for nome in sorted(turma):
    media = calcular_media(turma[nome])
    print(f"{nome}: média {media:.1f}, {situacao(media)}")
```

Funções, dicionário com listas dentro, laço, ordenação, condição e f-string, em doze linhas. Se você leu sem travar, o curso cumpriu o papel dele.

## Como encarar um desafio

Os desafios desta aula são maiores do que os exercícios comuns. O jeito de trabalhar é o dos projetos:

1. **Leia o enunciado inteiro** e refaça um dos exemplos à mão, no papel. Se você não consegue resolver à mão, ainda não é hora de programar.
2. **Divida.** Que funções pequenas resolveriam partes do problema?
3. **Comece pela versão mais simples** que passa em um teste. Depois cuide dos casos especiais.
4. **Pense nos casos de borda**: zero, lista vazia, texto com espaço, valor repetido.
5. **Travou?** Abra uma dica, e só uma. Releia a aula do assunto. Dê uma volta e retome depois: funciona mais do que parece.

Olhar a solução também é estudar, desde que você volte no dia seguinte e escreva de novo sem olhar.

## Próximos passos

Aqui vai a parte franca. Este curso ensinou os **fundamentos** da programação, e ensinou de verdade. Ele não ensinou tudo, e nenhum curso sozinho transforma alguém em profissional. O que vem a seguir depende de prática e do rumo que você escolher.

### 1. Leve o Python para o computador

O navegador foi ótimo para começar. Para continuar, você precisa do Python instalado: arquivos que ficam guardados, programas que esperam você digitar, projetos com mais de um arquivo. O Python é gratuito, e o guia [Como instalar o Python](/guias/como-instalar-o-python/) mostra o passo a passo, incluindo o IDLE, o editor simples que já vem junto. Existem outros editores gratuitos, e o guia comenta alguns.

O primeiro exercício no computador pode ser refazer lá os três projetos do curso. A agenda, por exemplo, finalmente vai lembrar dos contatos de um dia para o outro.

### 2. Pratique com problemas seus

Ler sobre programação não substitui programar. Algumas fontes de prática:

- os [exercícios resolvidos](/exercicios-de-python-resolvidos/) do site, que não fazem parte das aulas;
- as ideias de melhoria no fim de cada projeto;
- principalmente, problemas da sua vida: dividir as contas da casa, sortear o amigo secreto, organizar uma lista de tarefas, somar os gastos do mês a partir de um arquivo.

Um programa pequeno que resolve um problema seu ensina mais do que dez exercícios copiados.

### 3. O que este curso não cobriu

Para você saber os nomes quando encontrar:

- **Classes e orientação a objetos**: um jeito de criar os seus próprios tipos de dado. É o próximo grande assunto da linguagem.
- **Mais recursos do Python**: compreensões de lista, funções `lambda`, os módulos `json` e `csv`, e a divisão de um programa em vários arquivos.
- **Pacotes de terceiros**: instalar bibliotecas com o `pip` e usar ambientes virtuais.
- **Testes automatizados**: escrever código que confere o seu código, como a correção deste site faz com os seus exercícios.
- **Git**: a ferramenta que guarda o histórico de um projeto, usada em quase todo trabalho em equipe.

Não é para aprender tudo de uma vez. A ordem que costuma funcionar é: instalar o Python, praticar o que você já sabe, e então estudar classes.

O [tutorial oficial do Python](https://docs.python.org/pt-br/3/tutorial/), gratuito e em português, cobre vários desses assuntos. Ele é mais seco do que este curso, mas agora você tem base para acompanhar.

### 4. Escolha uma direção

Depois da base, os caminhos se separam. Os mais comuns com Python:

- **Automação de tarefas**: programas que renomeiam arquivos, preenchem planilhas, juntam relatórios. É o caminho mais curto a partir do que você já sabe.
- **Análise de dados**: ler tabelas grandes, calcular estatísticas e fazer gráficos.
- **Desenvolvimento web**: a parte dos sites e aplicativos que roda no servidor.
- **Jogos e projetos por diversão**: um ótimo motivo para continuar praticando.

Cada caminho tem as suas ferramentas, e nenhum dispensa os fundamentos. O guia [Python serve para quê?](/guias/python-serve-para-que/) fala mais de cada área.

### 5. Se a ideia é trabalhar com programação

Dá para chegar lá, e muita gente chega. Mas é honesto dizer: este curso é o **primeiro degrau**, não a escada. Entre terminar um curso básico e conseguir uma vaga existe um bom tempo de estudo e de projetos próprios, e esse tempo varia muito de pessoa para pessoa. Desconfie de quem promete prazo curto ou vaga garantida. O guia [Primeiro emprego em programação](/guias/primeiro-emprego-em-programacao/) trata do assunto sem promessas.

### 6. O certificado

Quando todos os exercícios das aulas estiverem resolvidos, o site libera o [certificado](/certificado/) de conclusão. Ele é de curso livre, gerado no seu navegador, e serve como registro do seu estudo. A página [Meu progresso](/progresso/) mostra o que falta.

O certificado é um papel. O que vale são os programas que você agora consegue escrever. Bons estudos, e bons programas.

## Resumo

- Você aprendeu os fundamentos: dados, decisões, repetições, coleções, funções, erros, arquivos e módulos.
- Diante de um problema grande: entenda, divida, comece simples, teste os casos de borda.
- O próximo passo prático é instalar o Python no computador e refazer os projetos lá.
- Depois da base vêm classes, pacotes de terceiros, testes e Git, sem pressa e em ordem.
- Escolha uma direção quando a base estiver firme, e pratique com problemas seus.

:::exercicio desafio-troco-em-notas
titulo: "Desafio 1: troco com menos notas"

O caixa de uma loja quer dar o troco usando a **menor quantidade** de notas e moedas. Ele tem notas de 100, 50, 20, 10, 5 e 2 reais e moedas de 1 real, à vontade.

Crie a função `notas_do_troco`, que recebe o valor do troco (um inteiro maior ou igual a zero) e devolve um dicionário. As chaves são os valores das notas **usadas**, e os valores são as quantidades. Notas que não foram usadas não entram no dicionário.

- `notas_do_troco(186)` devolve `{100: 1, 50: 1, 20: 1, 10: 1, 5: 1, 1: 1}`
- `notas_do_troco(40)` devolve `{20: 2}`
- `notas_do_troco(0)` devolve `{}`

:::inicial
```python
def notas_do_troco(valor):
    pass
```
:::dica
Resolva um exemplo à mão: para 186, você pega primeiro a maior nota que cabe. Uma de 100 (sobram 86), uma de 50 (sobram 36), uma de 20 (sobram 16), e assim por diante. O programa faz o mesmo: percorre as notas da maior para a menor.
:::dica
Para cada nota, a divisão inteira diz quantas cabem (`valor // nota`) e o resto diz quanto sobra (`valor % nota`). Use uma lista com as notas em ordem: `[100, 50, 20, 10, 5, 2, 1]`.
:::dica
Dentro do `for`, calcule a quantidade. Se ela for maior que zero, guarde no dicionário (`troco[nota] = quantidade`). Em seguida, atualize o valor com o que sobrou: `valor = valor % nota`.
:::solucao
```python
def notas_do_troco(valor):
    troco = {}
    for nota in [100, 50, 20, 10, 5, 2, 1]:
        quantidade = valor // nota
        if quantidade > 0:
            troco[nota] = quantidade
        valor = valor % nota
    return troco
```
A ideia é sempre usar a maior nota que ainda cabe. O laço percorre as notas da maior para a menor. A divisão inteira `//` conta quantas notas daquele valor cabem, e o resto `%` deixa em `valor` só o que ainda falta entregar. O `if` cumpre a regra de não registrar notas com quantidade zero. Quando o laço chega à moeda de 1, o que sobrou sempre é coberto, e o valor termina zerado. Com valor 0, nenhuma nota entra e a função devolve o dicionário vazio. Essa estratégia de pegar sempre o maior que cabe funciona para as notas do real. Com outros conjuntos de valores, ela pode não dar a menor quantidade.
:::teste Troco de 186 reais
```chamada
notas_do_troco(186)
```
```esperado
{100: 1, 50: 1, 20: 1, 10: 1, 5: 1, 1: 1}
```
:::teste Troco de 40 reais
```chamada
notas_do_troco(40)
```
```esperado
{20: 2}
```
:::teste Sem troco
```chamada
notas_do_troco(0)
```
```esperado
{}
```
:::teste Troco de 399 reais
```chamada
notas_do_troco(399)
```
```esperado
{100: 3, 50: 1, 20: 2, 5: 1, 2: 2}
```
:::teste Trocos pequenos
```chamada
[notas_do_troco(8), notas_do_troco(3)]
```
```esperado
[{5: 1, 2: 1, 1: 1}, {2: 1, 1: 1}]
```
:::fim

:::exercicio desafio-validar-cpf
titulo: "Desafio 2: os dígitos do CPF"

Os dois últimos dígitos de um CPF são **dígitos verificadores**: eles são calculados a partir dos outros, e servem para pegar erros de digitação. Você vai escrever essa conta.

**A conta de um dígito verificador.** Pegue uma sequência de dígitos. Multiplique cada um por um peso que começa em (tamanho da sequência + 1) e diminui de 1 em 1 até chegar a 2. Some tudo. Calcule o resto da divisão de (soma vezes 10) por 11. Se o resto for 10, o dígito é 0. Senão, o dígito é o próprio resto.

Exemplo com `"123456789"` (9 dígitos, pesos de 10 a 2): 1×10 + 2×9 + 3×8 + 4×7 + 5×6 + 6×5 + 7×4 + 8×3 + 9×2 = 210. Depois, 210 × 10 = 2100, e o resto da divisão de 2100 por 11 é 10. Pela regra, resto 10 vira dígito **0**.

Crie duas funções:

- `digito_verificador(numeros)`: recebe um texto só com dígitos e devolve o dígito verificador (um `int`), pela conta acima.
- `cpf_valido(cpf)`: recebe um texto e devolve `True` ou `False`. Regras:
  1. pontos e traço são ignorados, então `"123.456.789-09"` e `"12345678909"` valem o mesmo;
  2. sem eles, o texto precisa ter exatamente 11 caracteres, todos dígitos;
  3. os 11 dígitos não podem ser todos iguais, como `"111.111.111-11"`;
  4. o décimo dígito precisa ser o verificador dos 9 primeiros, e o décimo primeiro precisa ser o verificador dos 10 primeiros.

Os números usados nos testes são sequências inventadas para o exercício. E um aviso: passar nessa conta não quer dizer que o CPF existe, só que ele não tem erro de digitação.

:::inicial
```python
def digito_verificador(numeros):
    """Devolve o dígito verificador de um texto formado só por dígitos."""
    pass


def cpf_valido(cpf):
    """Devolve True se o texto tem o formato e os dígitos verificadores de um CPF."""
    pass
```
:::dica
Em `digito_verificador`, comece com `peso = len(numeros) + 1` e `soma = 0`. Percorra o texto: cada caractere vira número com `int(caractere)`, é multiplicado pelo peso e somado. Depois de cada volta, o peso diminui 1.
:::dica
Depois do laço: `resto = soma * 10 % 11`. Se o resto for 10, devolva 0. Senão, devolva o resto.
:::dica
Em `cpf_valido`, limpe primeiro: `cpf = cpf.replace(".", "").replace("-", "")`. Devolva `False` se `len(cpf) != 11` ou se `cpf.isdigit()` for falso. Para saber se todos os dígitos são iguais, um conjunto ajuda: `len(set(cpf)) == 1`.
:::dica
Os 9 primeiros dígitos são a fatia `cpf[:9]`, e os 10 primeiros são `cpf[:10]`. Compare `digito_verificador(cpf[:9])` com `int(cpf[9])`, e `digito_verificador(cpf[:10])` com `int(cpf[10])`. Os dois precisam bater.
:::solucao
```python
def digito_verificador(numeros):
    """Devolve o dígito verificador de um texto formado só por dígitos."""
    peso = len(numeros) + 1
    soma = 0
    for caractere in numeros:
        soma = soma + int(caractere) * peso
        peso = peso - 1

    resto = soma * 10 % 11
    if resto == 10:
        return 0
    return resto


def cpf_valido(cpf):
    """Devolve True se o texto tem o formato e os dígitos verificadores de um CPF."""
    cpf = cpf.replace(".", "").replace("-", "")

    if len(cpf) != 11 or not cpf.isdigit():
        return False
    if len(set(cpf)) == 1:
        return False

    primeiro = digito_verificador(cpf[:9])
    segundo = digito_verificador(cpf[:10])
    return primeiro == int(cpf[9]) and segundo == int(cpf[10])
```
O segredo é perceber que os dois dígitos usam **a mesma conta**, mudando só o tamanho da sequência. Por isso a conta virou uma função, com o peso inicial calculado a partir do `len()`: para 9 dígitos o peso começa em 10, para 10 dígitos começa em 11. Em `cpf_valido`, a ordem dos testes protege o que vem depois. Primeiro a limpeza com `replace()`. Depois o formato: só com 11 dígitos garantidos é seguro fatiar e converter com `int()`. O conjunto resolve a regra dos dígitos repetidos em uma linha, porque um conjunto não guarda repetidos: se sobrou um elemento só, todos os dígitos eram iguais. No fim, a função compara os dois verificadores calculados com os dois últimos dígitos do texto. Este desafio usou textos, fatias, laço com acumulador, conjunto, operadores lógicos e uma função chamando outra.
:::teste Conta do primeiro dígito
```chamada
digito_verificador("123456789")
```
```esperado
0
```
:::teste Conta do segundo dígito
```chamada
digito_verificador("1234567890")
```
```esperado
9
```
:::teste Sequência válida, com pontos e traço
```chamada
cpf_valido("123.456.789-09")
```
```esperado
True
```
:::teste Sequências válidas, com e sem pontuação
```chamada
[cpf_valido("11144477735"), cpf_valido("246.813.579-28"), cpf_valido("100.200.300-88")]
```
```esperado
[True, True, True]
```
:::teste Dígitos verificadores errados
```chamada
[cpf_valido("123.456.789-00"), cpf_valido("111.444.777-53")]
```
```esperado
[False, False]
```
:::teste Formato errado e dígitos todos iguais
```chamada
[cpf_valido("1234"), cpf_valido("123.456.789-0a"), cpf_valido("111.111.111-11")]
```
```esperado
[False, False, False]
```
:::fim

:::exercicio desafio-cadastro-de-notas
titulo: "Desafio 3: médias da turma"

Uma professora digita as notas conforme corrige as provas, fora de ordem, e cada aluno pode aparecer várias vezes. Escreva o programa que organiza isso.

O programa lê pares de linhas: o **nome** do aluno e, na linha seguinte, a **nota**. Quando o nome digitado for `fim`, a leitura termina. Depois, o programa mostra a média de cada aluno, com duas casas decimais, em **ordem alfabética**, e por último a quantidade de alunos.

Se a nota digitada não for um número, o programa mostra `Nota inválida, registro ignorado.` e continua a leitura com o próximo nome. Se nenhuma nota válida foi registrada, ele mostra só `Nenhuma nota registrada.`

Para as entradas `Bruno`, `6.5`, `Ana`, `8`, `Ana`, `9` e `fim`, a saída é:

```saida
Ana: 8.50
Bruno: 6.50
Alunos: 2
```

:::inicial
```python
notas_por_aluno = {}

nome = input("Aluno: ")
while nome != "fim":
    nota = float(input("Nota: "))
    # Guarde a nota na lista desse aluno

    nome = input("Aluno: ")

# Mostre a média de cada aluno em ordem alfabética
```
:::dica
A estrutura é um dicionário em que a chave é o nome e o valor é uma **lista** de notas. Se o nome ainda não está no dicionário, crie a lista vazia antes: `if nome not in notas_por_aluno:` e, dentro, `notas_por_aluno[nome] = []`. Depois, `notas_por_aluno[nome].append(nota)`.
:::dica
Para a nota inválida, envolva a conversão em `try` e trate `ValueError` mostrando o aviso. Cuidado: mesmo quando a nota é ignorada, o programa precisa ler o próximo nome, senão o laço fica preso. Um jeito seguro é guardar a nota dentro do `try` (ou no `else`) e deixar a leitura do próximo nome fora, no fim da volta.
:::dica
Depois do laço: se `len(notas_por_aluno) == 0`, mostre o aviso. Senão, percorra `sorted(notas_por_aluno)` e calcule cada média com `sum(lista) / len(lista)`. No fim, mostre `Alunos:` com o `len()` do dicionário.
:::solucao
```python
notas_por_aluno = {}

nome = input("Aluno: ")
while nome != "fim":
    try:
        nota = float(input("Nota: "))
    except ValueError:
        print("Nota inválida, registro ignorado.")
    else:
        if nome not in notas_por_aluno:
            notas_por_aluno[nome] = []
        notas_por_aluno[nome].append(nota)

    nome = input("Aluno: ")

if len(notas_por_aluno) == 0:
    print("Nenhuma nota registrada.")
else:
    for nome in sorted(notas_por_aluno):
        notas = notas_por_aluno[nome]
        media = sum(notas) / len(notas)
        print(f"{nome}: {media:.2f}")
    print(f"Alunos: {len(notas_por_aluno)}")
```
O dicionário guarda, para cada nome, a lista das notas daquele aluno. Na primeira vez que um nome aparece, a lista é criada vazia, e daí em diante cada nota entra com `append()`. O `try` protege só a conversão. O `else` do `try` roda quando a nota é válida, e é ali que o registro acontece. A leitura do próximo nome fica **fora** do `try`, no fim da volta, e por isso acontece nos dois casos: é ela que faz o laço andar e garante que ele termine. Um aluno só entra no dicionário quando tem pelo menos uma nota válida, então a divisão por `len(notas)` nunca é por zero. Na saída, `sorted()` entrega os nomes em ordem alfabética, sem alterar o dicionário.
:::teste Dois alunos, um com duas notas
```entrada
Bruno
6.5
Ana
8
Ana
9
fim
```
```saida
Ana: 8.50
Bruno: 6.50
Alunos: 2
```
:::teste Nota inválida no meio
```entrada
Carla
7
Davi
sete
Carla
10
Davi
4.5
fim
```
```saida
Nota inválida, registro ignorado.
Carla: 8.50
Davi: 4.50
Alunos: 2
```
:::teste Nenhum registro
```entrada
fim
```
```saida
Nenhuma nota registrada.
```
:::teste Só registros inválidos
```entrada
Elisa
dez
fim
```
```saida
Nota inválida, registro ignorado.
Nenhuma nota registrada.
```
:::teste Três alunos fora de ordem
```entrada
Vera
9
Marta
5
Caio
7.25
Marta
6
Vera
10
fim
```
```saida
Caio: 7.25
Marta: 5.50
Vera: 9.50
Alunos: 3
```
:::fim

:::exercicio desafio-resumo-de-vendas
titulo: "Desafio 4: resumo de vendas"

Uma mercearia anota as vendas do dia no arquivo `vendas.txt`, uma venda por linha, no formato `produto;quantidade;preço`. A quantidade é um número inteiro, e o preço unitário usa ponto nas casas decimais. O mesmo produto pode aparecer em várias linhas.

Escreva o programa que:

1. lê `vendas.txt` e soma o valor vendido de cada produto (quantidade vezes preço);
2. grava o arquivo `resumo.txt`, com uma linha `produto;total` para cada produto, em ordem alfabética, com duas casas decimais, e uma última linha `TOTAL;` com a soma geral;
3. mostra na tela `Linhas ignoradas:` e a quantidade de linhas com defeito.

Uma linha tem defeito quando não tem exatamente três partes, ou quando a quantidade ou o preço não são números. Ela é ignorada e contada. Linhas em branco são puladas e não contam como defeito.

Se `vendas.txt` não existir, o programa mostra só `Arquivo vendas.txt não encontrado.` e não cria o resumo.

Para este `vendas.txt`:

```
arroz;2;28.90
feijão;1;8.50
arroz;1;28.90
café;3;17.25
```

o programa mostra `Linhas ignoradas: 0` e o `resumo.txt` fica com:

```
arroz;86.70
café;51.75
feijão;8.50
TOTAL;146.95
```

Lembre: o botão **Rodar** usa o `vendas.txt` de um dos testes. O **Verificar** repete com o arquivo de cada teste, inclusive o caso em que ele não existe, quando o seu programa deve cair no aviso de arquivo não encontrado.

:::inicial
```python
totais = {}
ignoradas = 0

# 1. Leia vendas.txt e preencha o dicionário totais

# 2. Grave resumo.txt

# 3. Mostre as linhas ignoradas
```
:::dica
Divida em duas partes: ler (montando o dicionário `totais`, de produto para valor) e gravar. Para cada linha lida, limpe com `strip()`, pule se ficou vazia e corte com `split(";")`.
:::dica
Para as linhas com defeito, um `try` dentro do laço: `produto, quantidade, preco = texto.split(";")` seguido de `valor = int(quantidade) * float(preco)`. Tanto o desempacotamento com número errado de partes quanto as conversões levantam `ValueError`. No `except ValueError:`, some 1 em `ignoradas` e use `continue`.
:::dica
Para somar por produto, o padrão do `get`: `totais[produto] = totais.get(produto, 0) + valor`.
:::dica
Envolva a leitura em um `try` com `except FileNotFoundError:`. A gravação e o `print()` final podem ficar no `else`, para só acontecerem quando o arquivo existe. Na gravação, percorra `sorted(totais)`, grave `f"{produto};{totais[produto]:.2f}\n"` e vá somando o total geral.
:::solucao
```python
totais = {}
ignoradas = 0

try:
    with open("vendas.txt", encoding="utf-8") as arquivo:
        for linha in arquivo:
            texto = linha.strip()
            if texto == "":
                continue
            try:
                produto, quantidade, preco = texto.split(";")
                valor = int(quantidade) * float(preco)
            except ValueError:
                ignoradas = ignoradas + 1
                continue
            totais[produto] = totais.get(produto, 0) + valor
except FileNotFoundError:
    print("Arquivo vendas.txt não encontrado.")
else:
    total_geral = 0
    with open("resumo.txt", "w", encoding="utf-8") as arquivo:
        for produto in sorted(totais):
            arquivo.write(f"{produto};{totais[produto]:.2f}\n")
            total_geral = total_geral + totais[produto]
        arquivo.write(f"TOTAL;{total_geral:.2f}\n")
    print(f"Linhas ignoradas: {ignoradas}")
```
O programa tem dois `try`, cada um para um problema diferente. O de fora cuida do arquivo que não existe. O de dentro cuida de **uma linha** com defeito, e por estar dentro do laço deixa as outras linhas serem aproveitadas: um registro ruim não derruba o dia inteiro de vendas. O desempacotamento em três variáveis faz dois serviços, porque separa os dados e ainda levanta `ValueError` se a linha tiver partes de menos ou de mais. O dicionário acumula o valor por produto com `get(produto, 0)`. A gravação fica no `else` do `try` de fora, então o resumo só é criado quando a leitura aconteceu. Programas assim, que leem um arquivo, resumem e gravam outro, são o dia a dia da automação de tarefas, uma das direções que você pode seguir a partir daqui.
:::teste Vendas sem defeito
```arquivo vendas.txt
arroz;2;28.90
feijão;1;8.50
arroz;1;28.90
café;3;17.25
```
```saida
Linhas ignoradas: 0
```
```arquivo-esperado resumo.txt
arroz;86.70
café;51.75
feijão;8.50
TOTAL;146.95
```
:::teste Linhas com defeito e linha em branco
```arquivo vendas.txt
pastel;10;8.00
caldo de cana;4;6.50
pastel;dois;8.00
linha estragada

pastel;5;8.00
```
```saida
Linhas ignoradas: 2
```
```arquivo-esperado resumo.txt
caldo de cana;26.00
pastel;120.00
TOTAL;146.00
```
:::teste Uma venda só
```arquivo vendas.txt
sabão;1;3.75
```
```saida
Linhas ignoradas: 0
```
```arquivo-esperado resumo.txt
sabão;3.75
TOTAL;3.75
```
:::teste O arquivo de vendas não existe
```saida
Arquivo vendas.txt não encontrado.
```
:::fim

:::quiz
? Qual é um bom primeiro passo diante de um problema maior?
- Começar a digitar código e ver no que dá
+ Refazer um exemplo à mão e dividir o problema em partes
- Procurar um programa pronto e decorar
= Entender o problema e dividir vem antes do código. Se você resolve um exemplo no papel, já sabe o que o programa precisa fazer.

? O que é necessário para continuar estudando Python fora do site?
- Comprar uma licença do Python
+ Instalar o Python, que é gratuito, e usar um editor de código
- Ter um computador de última geração
= O Python é gratuito e roda em computadores simples. O guia de instalação do site mostra o passo a passo.

? Qual destes assuntos o curso não cobriu e é um bom próximo estudo?
- Dicionários
- Laços com `for`
+ Classes e orientação a objetos
= Classes são o próximo grande assunto da linguagem. Dicionários e laços você já praticou bastante.

? Terminar este curso garante um emprego em programação?
- Sim, o certificado basta
+ Não. O curso dá a base, e o caminho até uma vaga pede mais estudo, prática e projetos próprios
- Sim, desde que o certificado seja impresso
= O curso é o primeiro degrau. O guia sobre primeiro emprego explica o caminho sem promessas.
:::fim
