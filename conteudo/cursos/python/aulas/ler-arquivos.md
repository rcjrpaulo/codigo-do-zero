---
titulo: Lendo arquivos de texto
descricao: Abra e leia arquivos de texto com open() e with, percorra as linhas de um arquivo e transforme o conteúdo em dados para o seu programa.
minutos: 30
status: completo
objetivos:
  - Abrir um arquivo com open() e with
  - Ler o conteúdo inteiro ou linha por linha
  - Limpar as quebras de linha com strip
  - Tratar o erro de arquivo que não existe
---

## Dados que não somem

Até agora, tudo o que os seus programas sabiam estava escrito no código ou era digitado na hora. Quando o programa terminava, os dados iam embora. **Arquivos** resolvem isso: uma lista de compras, as notas de uma turma ou os contatos de uma agenda ficam guardados e podem ser lidos amanhã, por este programa ou por outro.

Nesta aula você aprende a **ler**. Na próxima, a escrever.

## Arquivos aqui no site e no seu computador

Antes de começar, um aviso honesto sobre como isso funciona aqui.

O Python deste site roda dentro da página, no navegador. Por segurança, ele **não enxerga os arquivos do seu celular ou computador**. O programa trabalha em uma pasta temporária, que começa **vazia a cada execução** e é apagada no fim.

Por isso, nesta aula:

- cada exemplo começa com um trecho marcado como **Preparação**, que cria o arquivo. Esse trecho usa a escrita, assunto da próxima aula. Por enquanto, olhe só para a parte marcada como **Leitura**;
- nos exercícios, o site cria o arquivo antes de rodar o seu programa. O conteúdo aparece na lista de testes.

No computador, com o Python instalado, é mais simples: o arquivo já existe, criado no Bloco de Notas ou em qualquer editor de texto, salvo na mesma pasta do programa. O código de leitura é exatamente o mesmo, e o arquivo continua lá depois que o programa termina.

## Abrindo e lendo tudo de uma vez

```python
# Preparação: cria o arquivo de exemplo (no computador ele já existiria)
with open("recado.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("Reunião de pais na sexta, às 19h.\n")
    arquivo.write("Levar o caderno de matemática.\n")

# Leitura
with open("recado.txt", encoding="utf-8") as arquivo:
    conteudo = arquivo.read()

print(conteudo)
```

A parte da leitura tem três peças:

- `open("recado.txt", encoding="utf-8")` abre o arquivo com esse nome. O `encoding="utf-8"` diz como as letras estão gravadas, e é o que faz os **acentos** aparecerem certos. Use sempre.
- `with ... as arquivo:` dá um nome ao arquivo aberto e garante que ele será **fechado** quando o bloco recuado terminar, mesmo que aconteça um erro no meio.
- `arquivo.read()` devolve o conteúdo inteiro como um texto só, com as quebras de linha dentro.

Depois do `with`, o arquivo já está fechado, mas a variável `conteudo` continua com o texto.

## Lendo linha por linha

Na maioria das vezes você quer tratar cada linha separadamente. O arquivo aberto pode ser percorrido com `for`, e cada volta entrega uma linha:

```python
# Preparação
with open("compras.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("arroz\nfeijão\ncafé\n")

# Leitura
with open("compras.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        print(linha)
```

Apareceu uma linha em branco entre os itens. O motivo: cada linha do arquivo termina com um caractere invisível de **quebra de linha**, o `\n`. Ele vem junto na variável `linha`. O `print()` coloca mais uma quebra, e ficam duas.

O conserto é o `strip()`, que tira espaços e quebras de linha das pontas do texto:

```python
# Preparação
with open("compras.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("arroz\nfeijão\ncafé\n")

# Leitura
with open("compras.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        item = linha.strip()
        print(f"Comprar: {item}")
```

> [!dica] Crie o hábito: ao ler uma linha de arquivo, a primeira coisa é passar o `strip()`. Sem ele, comparações como `linha == "café"` dão falso, porque a linha na verdade é `"café\n"`.

## Do arquivo para uma lista

O que foi lido pode ir para uma lista, e daí em diante você trabalha como sempre:

```python
# Preparação
with open("convidados.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("Marina\nJoão\nTeresa\nCaio\n")

# Leitura
convidados = []
with open("convidados.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        convidados.append(linha.strip())

print(convidados)
print(f"Total de convidados: {len(convidados)}")
print("Teresa" in convidados)
```

Repare que só a leitura fica dentro do `with`. Com a lista pronta, o arquivo não é mais necessário.

## Tudo o que vem do arquivo é texto

Igual ao `input()`: o que é lido chega como `str`. Para fazer contas, converta com `int()` ou `float()`.

```python
# Preparação
with open("gastos.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("35.90\n120\n8.50\n")

# Leitura
total = 0
with open("gastos.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        total = total + float(linha.strip())

print(f"Total gasto: R$ {total:.2f}")
```

## Mais de um dado por linha

É comum cada linha trazer vários dados, separados por um sinal combinado. No Brasil, o ponto e vírgula é muito usado, porque a vírgula já aparece nos números. O `split(";")` corta a linha nesse sinal e devolve uma lista com os pedaços:

```python
# Preparação
with open("precos.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("pão francês;0.80\nleite;5.49\nmanteiga;12.90\n")

# Leitura
with open("precos.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        partes = linha.strip().split(";")
        produto = partes[0]
        preco = float(partes[1])
        print(f"{produto}: R$ {preco:.2f}")
```

## Quando o arquivo não existe

Abrir para leitura um arquivo que não existe levanta `FileNotFoundError`:

```python erro=FileNotFoundError
with open("agenda.txt", encoding="utf-8") as arquivo:
    print(arquivo.read())
```

Esse é um erro esperado: na primeira vez que alguém usa um programa de agenda, o arquivo ainda não foi criado. Trate com `try` e `except`:

```python
try:
    with open("agenda.txt", encoding="utf-8") as arquivo:
        conteudo = arquivo.read()
    print(conteudo)
except FileNotFoundError:
    print("Ainda não existe nenhuma agenda salva.")
```

No computador, esse erro também aparece quando o nome foi digitado diferente ou o arquivo está em outra pasta. A página do [FileNotFoundError](/erros-do-python/filenotfounderror/) mostra como conferir.

## Erros comuns

### Linha em branco no meio dos números

Arquivos feitos à mão costumam ter uma linha vazia sobrando. O `float("")` não consegue converter um texto vazio:

```python erro=ValueError
# Preparação
with open("gastos.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("35.90\n\n8.50\n")

# Leitura
total = 0
with open("gastos.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        total = total + float(linha.strip())

print(total)
```

Pule as linhas vazias antes de converter:

```python
# Preparação
with open("gastos.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("35.90\n\n8.50\n")

# Leitura
total = 0
with open("gastos.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        texto = linha.strip()
        if texto == "":
            continue
        total = total + float(texto)

print(f"{total:.2f}")
```

### Usar o arquivo depois que o with terminou

Fora do bloco do `with`, o arquivo já foi fechado. Leia tudo o que precisa **dentro** do bloco:

```python erro=ValueError
# Preparação
with open("recado.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("Volto às 15h.\n")

# Leitura
with open("recado.txt", encoding="utf-8") as arquivo:
    print("Arquivo aberto.")

print(arquivo.read())
```

### Ler duas vezes o mesmo arquivo aberto

A leitura anda para a frente, como um marcador de página. Depois de um `read()`, o marcador está no fim, e um segundo `read()` devolve um texto vazio. Guarde o conteúdo em uma variável na primeira leitura e use a variável.

## Resumo

- `with open("nome.txt", encoding="utf-8") as arquivo:` abre para leitura e fecha sozinho no fim do bloco.
- `arquivo.read()` devolve tudo em um texto só. `for linha in arquivo:` entrega uma linha por volta.
- Cada linha vem com `\n` no fim: use `linha.strip()`.
- O conteúdo é sempre texto. Converta com `int()` ou `float()` e separe dados com `split()`.
- Arquivo que não existe dá `FileNotFoundError`, que você trata com `try` e `except`.
- Aqui no site os arquivos são temporários. No computador, eles ficam na pasta do programa.

:::exercicio mostrar-o-recado
titulo: Mostre o recado

Existe um arquivo chamado `recado.txt` (o site cria esse arquivo antes de rodar o seu programa). Abra o arquivo e mostre o conteúdo dele, exatamente como está, sem linhas em branco a mais.

Se o arquivo tiver estas duas linhas, a saída é igual:

```saida
Fui ao mercado.
Volto às 18h.
```

Um aviso: nos exercícios desta aula, o botão **Rodar** já deixa na pasta do programa o arquivo de um dos testes (o nome aparece logo acima do botão). O **Verificar** vai além: cria o arquivo de cada teste antes de rodar o seu programa, inclusive o caso em que o arquivo não existe.

:::inicial
```python
# Abra o arquivo recado.txt e mostre o conteúdo

```
:::dica
Abra com `with open("recado.txt", encoding="utf-8") as arquivo:`. Dentro do bloco, `arquivo.read()` devolve o conteúdo inteiro.
:::dica
Guarde o resultado de `arquivo.read()` em uma variável e mostre com um único `print()`. Se preferir ler linha por linha com `for`, lembre do `strip()` para não sair uma linha em branco entre as linhas.
:::solucao
```python
with open("recado.txt", encoding="utf-8") as arquivo:
    conteudo = arquivo.read()

print(conteudo)
```
O `open()` com o nome do arquivo abre para leitura, e o `with` fecha o arquivo quando o bloco termina. O `read()` traz o conteúdo inteiro, com as quebras de linha que já estavam lá, e por isso um único `print()` mostra tudo no formato original. O `encoding="utf-8"` garante os acentos. O `print()` fica fora do `with`: o arquivo já foi fechado, mas o texto está guardado na variável.
:::teste Recado de duas linhas
```arquivo recado.txt
Fui ao mercado.
Volto às 18h.
```
```saida
Fui ao mercado.
Volto às 18h.
```
:::teste Recado de três linhas
```arquivo recado.txt
Regar as plantas
Dar comida para o gato
Trancar o portão
```
```saida
Regar as plantas
Dar comida para o gato
Trancar o portão
```
:::fim

:::exercicio contar-convidados
titulo: Quantos convidados?

O arquivo `convidados.txt` tem o nome de um convidado por linha. Mostre quantos convidados há na lista. Linhas em branco não contam.

Para um arquivo com quatro nomes, a saída é:

```saida
Convidados: 4
```

:::inicial
```python
quantidade = 0

# Abra convidados.txt e conte as linhas que têm um nome

print(f"Convidados: {quantidade}")
```
:::dica
Percorra o arquivo com `for linha in arquivo:`, dentro do `with`. A cada linha com conteúdo, some 1 em `quantidade`.
:::dica
Para saber se a linha tem conteúdo, limpe com `strip()` e compare com o texto vazio: `if linha.strip() != "":`.
:::solucao
```python
quantidade = 0

with open("convidados.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        if linha.strip() != "":
            quantidade = quantidade + 1

print(f"Convidados: {quantidade}")
```
É um contador, como os da aula de laços, só que as voltas vêm das linhas do arquivo. Uma linha em branco não é um texto vazio de cara: ela chega como `"\n"`. Depois do `strip()`, vira `""`, e aí o `if` consegue reconhecer e deixar de fora. O `print()` final fica fora do `with` e do `for`, na margem, para rodar uma vez só.
:::teste Quatro convidados
```arquivo convidados.txt
Marina
João
Teresa
Caio
```
```saida
Convidados: 4
```
:::teste Um convidado
```arquivo convidados.txt
Dona Neusa
```
```saida
Convidados: 1
```
:::teste Arquivo com linhas em branco
```arquivo convidados.txt
Rafael

Bianca

Otávio
```
```saida
Convidados: 3
```
:::fim

:::exercicio somar-os-gastos
titulo: Some os gastos do mês

O arquivo `gastos.txt` tem um valor por linha, com ponto nas casas decimais. Mostre a soma com duas casas. Se o arquivo não existir, mostre `Nenhum gasto registrado.` em vez de deixar o programa quebrar.

Para um arquivo com `35.90`, `120` e `8.50`, a saída é:

```saida
Total: R$ 164.40
```

Quando o arquivo não existe:

```saida
Nenhum gasto registrado.
```

:::inicial
```python
total = 0

with open("gastos.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        total = total + linha

print(f"Total: R$ {total:.2f}")
```
:::dica
O código inicial tenta somar um número com um texto. Cada linha precisa ser limpa e convertida: `float(linha.strip())`.
:::dica
Para o caso do arquivo que não existe, coloque tudo dentro de um `try:` (o `with`, o laço e o `print()` do total) e acrescente `except FileNotFoundError:` com o aviso.
:::solucao
```python
try:
    total = 0
    with open("gastos.txt", encoding="utf-8") as arquivo:
        for linha in arquivo:
            total = total + float(linha.strip())
    print(f"Total: R$ {total:.2f}")
except FileNotFoundError:
    print("Nenhum gasto registrado.")
```
O que vem do arquivo é texto, então cada linha passa por `strip()`, para tirar a quebra de linha, e por `float()`, para virar número. O `print()` do total está dentro do `try`, porque só faz sentido mostrar o total se o arquivo foi lido. Quando o `open()` não encontra o arquivo, o Python pula direto para o `except`, e a pessoa vê uma frase que dá para entender, em vez de uma mensagem de erro.
:::teste Três gastos
```arquivo gastos.txt
35.90
120
8.50
```
```saida
Total: R$ 164.40
```
:::teste Um gasto só
```arquivo gastos.txt
49.99
```
```saida
Total: R$ 49.99
```
:::teste O arquivo não existe
```saida
Nenhum gasto registrado.
```
:::fim

:::exercicio notas-da-turma
titulo: Notas da turma

O arquivo `notas.txt` tem um aluno por linha, no formato `nome;nota`. Mostre cada aluno com a nota (uma casa decimal) e, no fim, a média da turma com duas casas.

Para este arquivo:

```
Ana;8.5
Bruno;6
Carla;9.5
```

a saída é:

```saida
Ana: 8.5
Bruno: 6.0
Carla: 9.5
Média da turma: 8.00
```

:::inicial
```python
soma = 0
quantidade = 0

with open("notas.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        print(linha)
```
:::dica
Limpe a linha e corte no ponto e vírgula: `partes = linha.strip().split(";")`. O nome é `partes[0]` e a nota é `float(partes[1])`.
:::dica
Dentro do laço, mostre o aluno com `print(f"{nome}: {nota:.1f}")`, some a nota em `soma` e some 1 em `quantidade`.
:::dica
Depois do laço, fora do `with`, a média é `soma / quantidade`, mostrada com `:.2f`.
:::solucao
```python
soma = 0
quantidade = 0

with open("notas.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        partes = linha.strip().split(";")
        nome = partes[0]
        nota = float(partes[1])
        print(f"{nome}: {nota:.1f}")
        soma = soma + nota
        quantidade = quantidade + 1

media = soma / quantidade
print(f"Média da turma: {media:.2f}")
```
Cada linha passa por três etapas: `strip()` tira a quebra de linha, `split(";")` separa em uma lista de dois textos e `float()` transforma o segundo em número. O nome continua texto. Um acumulador soma as notas e um contador conta os alunos, e a média é calculada uma vez, depois do laço. Com esse formato de uma linha por registro e um separador, um arquivo de texto simples já funciona como uma pequena tabela.
:::teste Três alunos
```arquivo notas.txt
Ana;8.5
Bruno;6
Carla;9.5
```
```saida
Ana: 8.5
Bruno: 6.0
Carla: 9.5
Média da turma: 8.00
```
:::teste Dois alunos
```arquivo notas.txt
Seu Jorge;10
Dona Lúcia;7.5
```
```saida
Seu Jorge: 10.0
Dona Lúcia: 7.5
Média da turma: 8.75
```
:::teste Um aluno
```arquivo notas.txt
Miguel;4.5
```
```saida
Miguel: 4.5
Média da turma: 4.50
```
:::fim

:::quiz
? O que o `with` faz por você ao abrir um arquivo?
- Cria o arquivo se ele não existir
+ Fecha o arquivo quando o bloco termina, mesmo que dê erro
- Converte o conteúdo para números
= O with cuida de fechar o arquivo. Sem ele, você teria de lembrar de chamar o fechamento em todos os caminhos do programa.

? Ao percorrer um arquivo com `for linha in arquivo:` e usar `print(linha)`, por que aparecem linhas em branco?
- Porque o arquivo está com defeito
- Porque o for lê cada linha duas vezes
+ Porque cada linha já vem com uma quebra de linha no fim, e o print coloca outra
= A linha lida termina com o caractere de quebra de linha. O strip() remove.

? O arquivo tem a linha `25`. Qual é o tipo do valor lido?
+ `str`
- `int`
- `float`
= Tudo o que vem de um arquivo de texto é texto. Para fazer contas, converta com int() ou float().

? Qual erro acontece ao abrir para leitura um arquivo que não existe?
- `NameError`
- `ValueError`
+ `FileNotFoundError`
= É o erro de arquivo não encontrado. Como é um erro esperado, vale tratar com try e except.
:::fim
