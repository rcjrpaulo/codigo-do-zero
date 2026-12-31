---
titulo: Escrevendo arquivos de texto
descricao: Grave dados em arquivos de texto com os modos w e a, escreva várias linhas e salve listas e dicionários de um jeito simples.
minutos: 30
status: completo
objetivos:
  - Criar e escrever em um arquivo com o modo w
  - Acrescentar linhas com o modo a
  - Escrever várias linhas a partir de uma lista
  - Ler de volta o que foi gravado
---

## Guardando para depois

Ler arquivos é metade da história. A outra metade é o programa **gravar** o que produziu: a lista que a pessoa digitou, o resultado de uma conta, os contatos de uma agenda. Assim o trabalho não se perde quando o programa termina.

O comando é o mesmo `open()` da aula passada, com uma letra a mais dizendo o que você quer fazer com o arquivo. Essa letra é o **modo**.

## Modo w: criar e escrever

```python
with open("lembretes.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("Pagar a conta de luz\n")
    arquivo.write("Ligar para a vó\n")

with open("lembretes.txt", encoding="utf-8") as arquivo:
    print(arquivo.read())
```

O primeiro bloco grava. O segundo lê de volta, só para conferir. Olhe o primeiro:

- O `"w"` vem de *write*, "escrever". Se o arquivo não existe, ele é **criado**.
- `arquivo.write(texto)` grava o texto no arquivo.
- O `with` fecha o arquivo no fim do bloco. Na escrita isso é ainda mais importante: é ao fechar que o Python garante que tudo foi gravado de verdade.

## O write não pula linha

O `print()` termina cada linha sozinho. O `write()` não: ele grava exatamente o que recebeu. Sem o `\n`, tudo fica grudado:

```python
with open("lembretes.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("Pagar a conta de luz")
    arquivo.write("Ligar para a vó")

with open("lembretes.txt", encoding="utf-8") as arquivo:
    print(arquivo.read())
```

Cada linha que você grava precisa terminar com `\n`, a quebra de linha.

## Cuidado: o modo w apaga o que havia

Se o arquivo **já existe**, abrir com `"w"` apaga todo o conteúdo antigo, na hora, sem perguntar:

```python
with open("lembretes.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("Pagar a conta de luz\n")

with open("lembretes.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("Comprar pão\n")

with open("lembretes.txt", encoding="utf-8") as arquivo:
    print(arquivo.read())
```

A conta de luz sumiu. O segundo `open()` com `"w"` começou o arquivo do zero.

> [!atencao] No computador, isso vale para qualquer arquivo. Um programa que abre com `"w"` um arquivo importante apaga o conteúdo dele, e não existe lixeira para isso. Confira o nome do arquivo antes de rodar.

## Modo a: acrescentar no fim

Para manter o que já existe e escrever depois, use o modo `"a"`, de *append*, "acrescentar". Se o arquivo não existir, ele também é criado.

```python
with open("lembretes.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("Pagar a conta de luz\n")

with open("lembretes.txt", "a", encoding="utf-8") as arquivo:
    arquivo.write("Comprar pão\n")

with open("lembretes.txt", encoding="utf-8") as arquivo:
    print(arquivo.read())
```

Os três modos, lado a lado:

| Modo | O que faz | Se o arquivo não existe | Se o arquivo já existe |
|---|---|---|---|
| `"r"` (o padrão) | Lê | Dá `FileNotFoundError` | Lê o conteúdo |
| `"w"` | Escreve | Cria | Apaga tudo e escreve do zero |
| `"a"` | Acrescenta | Cria | Mantém e escreve no fim |

## Gravando uma lista

Para gravar vários itens, percorra a lista e escreva um por linha:

```python
compras = ["arroz", "feijão", "café", "farinha de mandioca"]

with open("compras.txt", "w", encoding="utf-8") as arquivo:
    for item in compras:
        arquivo.write(item + "\n")

with open("compras.txt", encoding="utf-8") as arquivo:
    print(arquivo.read())
```

Existe um atalho que muita gente acha mais confortável: o `print()` aceita o argumento `file`, e aí escreve no arquivo em vez da tela, já com a quebra de linha no fim.

```python
compras = ["arroz", "feijão", "café"]

with open("compras.txt", "w", encoding="utf-8") as arquivo:
    for item in compras:
        print(item, file=arquivo)

with open("compras.txt", encoding="utf-8") as arquivo:
    print(arquivo.read())
```

## O write só aceita texto

Tentar gravar um número direto dá erro:

```python erro=TypeError
total = 164.4

with open("total.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write(total)
```

Monte o texto antes, com uma f-string. De quebra, você controla o formato:

```python
total = 164.4

with open("total.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write(f"Total do mês: R$ {total:.2f}\n")

with open("total.txt", encoding="utf-8") as arquivo:
    print(arquivo.read())
```

## Gravando um dicionário e lendo de volta

Para guardar pares, como nome e telefone, use o formato da aula passada: um registro por linha, com um separador entre os dados. Gravar e ler são operações espelhadas:

```python
telefones = {"Ana": "11 91234-0001", "Bruno": "21 99876-0002"}

# Gravar: um par por linha, separado por ponto e vírgula
with open("telefones.txt", "w", encoding="utf-8") as arquivo:
    for nome, telefone in telefones.items():
        arquivo.write(f"{nome};{telefone}\n")

# Ler de volta e remontar o dicionário
lidos = {}
with open("telefones.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        nome, telefone = linha.strip().split(";")
        lidos[nome] = telefone

print(lidos)
print(lidos == telefones)
```

Lembrete: `telefones.items()` entrega os pares de chave e valor, e `nome, telefone = ...` desempacota a lista de dois itens em duas variáveis.

O dicionário que saiu do arquivo é igual ao que entrou. Esse vai e volta é a base do projeto da agenda de contatos, daqui a algumas aulas.

## No site e no computador

Vale repetir o aviso da aula passada. Aqui no site, os arquivos que o seu programa cria ficam em uma pasta temporária, **apagada no fim de cada execução**. Se você rodar de novo, o arquivo não está mais lá. Por isso os exemplos gravam e leem no mesmo programa.

No computador:

- o arquivo aparece na pasta de onde o programa foi executado, e você pode abrir com o Bloco de Notas;
- ele continua lá depois que o programa termina, e é esse o objetivo;
- o modo `"a"` vai acumulando linhas a cada execução, e o modo `"w"` recomeça do zero.

## Erros comuns

- **Esquecer o `\n`**: todas as linhas ficam grudadas em uma só.
- **Usar `"w"` querendo acrescentar**: o conteúdo antigo é apagado. Para acrescentar, o modo é `"a"`.
- **Gravar número sem converter**: `write()` só aceita texto. Use f-string ou `str()`.
- **Esquecer o modo**: `open("dados.txt")` abre só para leitura, e o `write()` dá erro.
- **Acrescentar em arquivo que não termina com quebra de linha**: a linha nova gruda na última. Termine sempre cada linha com `\n`, inclusive a última.

## Resumo

- `open(nome, "w", encoding="utf-8")` cria o arquivo ou apaga o conteúdo antigo, e escreve do zero.
- `open(nome, "a", encoding="utf-8")` mantém o conteúdo e escreve no fim.
- `arquivo.write(texto)` não pula linha: termine cada linha com `\n`. `print(texto, file=arquivo)` pula sozinho.
- O `write()` só aceita texto. Números entram por f-string.
- Para listas e dicionários, grave um registro por linha, com um separador, e leia de volta com `strip()` e `split()`.
- No site os arquivos são temporários. No computador, eles ficam.

:::exercicio gravar-lista-de-compras
titulo: Lista de compras no arquivo

Leia itens de compra, um por linha, até a pessoa digitar `fim`. Grave os itens no arquivo `compras.txt`, um por linha, na ordem em que foram digitados (o `fim` não entra). Depois mostre quantos itens foram gravados.

Para as entradas `arroz`, `feijão`, `café` e `fim`, o programa mostra:

```saida
Itens gravados: 3
```

e o arquivo `compras.txt` fica com:

```
arroz
feijão
café
```

A correção confere a saída e também o conteúdo do arquivo.

:::inicial
```python
itens = []

item = input("Item: ")
while item != "fim":
    itens.append(item)
    item = input("Item: ")

# Grave os itens em compras.txt, um por linha

print(f"Itens gravados: {len(itens)}")
```
:::dica
A leitura já está pronta e deixa tudo na lista `itens`. Falta abrir o arquivo para escrita: `with open("compras.txt", "w", encoding="utf-8") as arquivo:`.
:::dica
Dentro do `with`, percorra a lista e grave cada item com a quebra de linha: `arquivo.write(item + "\n")`.
:::solucao
```python
itens = []

item = input("Item: ")
while item != "fim":
    itens.append(item)
    item = input("Item: ")

with open("compras.txt", "w", encoding="utf-8") as arquivo:
    for item in itens:
        arquivo.write(item + "\n")

print(f"Itens gravados: {len(itens)}")
```
O programa tem três partes separadas: ler, gravar e avisar. O modo `"w"` cria o arquivo, e o `for` grava um item por linha, cada um com o seu `\n`. Mesmo quando a pessoa digita `fim` logo de cara, o arquivo é criado, vazio: basta abrir com `"w"` para ele existir. Com `print(item, file=arquivo)` no lugar do `write()`, o resultado seria o mesmo.
:::teste Três itens
```entrada
arroz
feijão
café
fim
```
```saida
Itens gravados: 3
```
```arquivo-esperado compras.txt
arroz
feijão
café
```
:::teste Um item com espaço
```entrada
farinha de trigo
fim
```
```saida
Itens gravados: 1
```
```arquivo-esperado compras.txt
farinha de trigo
```
:::teste Nenhum item: o arquivo é criado vazio
```entrada
fim
```
```saida
Itens gravados: 0
```
```arquivo-esperado compras.txt
```
:::fim

:::exercicio diario-de-estudos
titulo: Diário de estudos

O arquivo `diario.txt` guarda uma anotação por linha, e todas as linhas terminam com quebra de linha. Leia uma anotação nova e **acrescente** no fim do arquivo, sem apagar o que já existe. Se o arquivo ainda não existir, ele deve ser criado com a anotação.

Se o arquivo tem `Segunda: estudei funções` e a entrada é `Terça: estudei arquivos`, o arquivo fica com:

```
Segunda: estudei funções
Terça: estudei arquivos
```

O programa não mostra nada na tela. A correção confere o conteúdo do arquivo.

:::inicial
```python
anotacao = input("O que você estudou hoje? ")

with open("diario.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write(anotacao)
```
:::dica
O código inicial usa o modo `"w"`, que apaga o conteúdo antigo. O modo que mantém o que existe e escreve no fim é o `"a"`.
:::dica
A anotação precisa terminar com quebra de linha, para a próxima não grudar nela: `arquivo.write(anotacao + "\n")`.
:::solucao
```python
anotacao = input("O que você estudou hoje? ")

with open("diario.txt", "a", encoding="utf-8") as arquivo:
    arquivo.write(anotacao + "\n")
```
Duas mudanças pequenas e importantes. O modo `"a"` preserva as anotações antigas e posiciona a escrita no fim do arquivo. Se o arquivo não existir, ele é criado, então a primeira anotação também funciona. E o `\n` no fim deixa o arquivo pronto para a próxima vez: sem ele, a anotação de amanhã ficaria grudada na de hoje, na mesma linha.
:::teste Arquivo com uma anotação
```arquivo diario.txt
Segunda: estudei funções

```
```entrada
Terça: estudei arquivos
```
```arquivo-esperado diario.txt
Segunda: estudei funções
Terça: estudei arquivos
```
:::teste Arquivo com duas anotações
```arquivo diario.txt
Dia 1: variáveis
Dia 2: condições

```
```entrada
Dia 3: laços
```
```arquivo-esperado diario.txt
Dia 1: variáveis
Dia 2: condições
Dia 3: laços
```
:::teste O arquivo ainda não existe
```entrada
Primeiro dia de estudo
```
```arquivo-esperado diario.txt
Primeiro dia de estudo
```
:::fim

:::exercicio recado-em-maiusculas
titulo: Cópia em maiúsculas

O arquivo `recado.txt` tem um recado de uma ou mais linhas. Crie o arquivo `recado_maiusculo.txt` com o mesmo conteúdo, todo em letras maiúsculas. O arquivo original não muda.

Se `recado.txt` tem:

```
Reunião amanhã às 9h
Não se atrase
```

então `recado_maiusculo.txt` fica com:

```
REUNIÃO AMANHÃ ÀS 9H
NÃO SE ATRASE
```

Como na aula passada, o botão **Rodar** não tem o arquivo `recado.txt` e mostra `FileNotFoundError`. Use o **Verificar**, que cria o arquivo de cada teste.

:::inicial
```python
with open("recado.txt", encoding="utf-8") as arquivo:
    conteudo = arquivo.read()

print(conteudo)
```
:::dica
A leitura já está feita. O método `upper()` devolve o texto em maiúsculas: `conteudo.upper()`.
:::dica
Abra o segundo arquivo com outro `with`, no modo `"w"`, e grave o texto transformado: `arquivo.write(conteudo.upper())`.
:::solucao
```python
with open("recado.txt", encoding="utf-8") as arquivo:
    conteudo = arquivo.read()

with open("recado_maiusculo.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write(conteudo.upper())
```
É o roteiro clássico de quem trabalha com arquivos: ler, transformar, gravar. O `read()` traz o texto inteiro, com as quebras de linha, e o `upper()` devolve uma versão nova em maiúsculas, com as quebras no mesmo lugar. Como o destino é outro arquivo, o original fica intacto. São dois blocos `with` separados: o primeiro arquivo já está fechado quando o segundo é aberto.
:::teste Recado de duas linhas
```arquivo recado.txt
Reunião amanhã às 9h
Não se atrase
```
```arquivo-esperado recado_maiusculo.txt
REUNIÃO AMANHÃ ÀS 9H
NÃO SE ATRASE
```
:::teste Recado de uma linha
```arquivo recado.txt
Feliz aniversário, tia Cida!
```
```arquivo-esperado recado_maiusculo.txt
FELIZ ANIVERSÁRIO, TIA CIDA!
```
:::fim

:::exercicio gravar-contatos
titulo: Contatos com separador

Leia a quantidade de contatos e, para cada um, o nome e o telefone (um em cada linha). Grave tudo no arquivo `contatos.txt`, um contato por linha, no formato `nome;telefone`. No fim, mostre quantos contatos foram gravados.

Para as entradas `2`, `Ana`, `11 91234-0001`, `Bruno` e `21 99876-0002`, o programa mostra:

```saida
Contatos gravados: 2
```

e o arquivo `contatos.txt` fica com:

```
Ana;11 91234-0001
Bruno;21 99876-0002
```

:::inicial
```python
quantidade = int(input("Quantos contatos? "))

```
:::dica
Abra o arquivo no modo `"w"` **antes** do laço, uma vez só. O `for` com `range(quantidade)` fica dentro do `with`.
:::dica
A cada volta, leia o nome e o telefone com dois `input()` e grave com uma f-string: `arquivo.write(f"{nome};{telefone}\n")`.
:::dica
O `print()` final fica fora do `with`, na margem: `print(f"Contatos gravados: {quantidade}")`.
:::solucao
```python
quantidade = int(input("Quantos contatos? "))

with open("contatos.txt", "w", encoding="utf-8") as arquivo:
    for vez in range(quantidade):
        nome = input("Nome: ")
        telefone = input("Telefone: ")
        arquivo.write(f"{nome};{telefone}\n")

print(f"Contatos gravados: {quantidade}")
```
O arquivo é aberto uma única vez e fica aberto durante o laço inteiro. Se o `open()` com `"w"` ficasse dentro do `for`, cada volta apagaria o que a anterior gravou, e sobraria só o último contato. A f-string monta a linha no formato combinado, com o ponto e vírgula entre os dados e o `\n` no fim. Esse mesmo formato pode ser lido de volta com `split(";")`, como você viu na aula.
:::teste Dois contatos
```entrada
2
Ana
11 91234-0001
Bruno
21 99876-0002
```
```saida
Contatos gravados: 2
```
```arquivo-esperado contatos.txt
Ana;11 91234-0001
Bruno;21 99876-0002
```
:::teste Um contato
```entrada
1
Padaria do Zé
85 3333-0003
```
```saida
Contatos gravados: 1
```
```arquivo-esperado contatos.txt
Padaria do Zé;85 3333-0003
```
:::teste Três contatos
```entrada
3
Carla
31 98888-0004
Davi
71 97777-0005
Elisa
41 96666-0006
```
```saida
Contatos gravados: 3
```
```arquivo-esperado contatos.txt
Carla;31 98888-0004
Davi;71 97777-0005
Elisa;41 96666-0006
```
:::fim

:::quiz
? O arquivo `notas.txt` já existe e tem dez linhas. O que acontece ao abrir com `open("notas.txt", "w")`?
- As dez linhas são mantidas e a escrita começa no fim
+ O conteúdo é apagado na hora, e a escrita começa do zero
- Dá `FileNotFoundError`
= O modo w sempre começa o arquivo do zero. Para manter o conteúdo, use o modo a.

? Qual é a diferença entre `arquivo.write("oi")` e `print("oi")` quanto à quebra de linha?
- Nenhuma, os dois pulam linha
+ O write não coloca quebra de linha, e o print coloca
- O write coloca duas quebras de linha
= O write grava exatamente o texto recebido. Para pular linha, inclua a quebra de linha no fim do texto.

? Como gravar o número guardado em `total` com o `write()`?
- `arquivo.write(total)`
+ `arquivo.write(f"{total}\n")`
- `arquivo.write(int(total))`
= O write só aceita texto. A f-string transforma o número em texto e ainda permite formatar.

? Você rodou no site um programa que cria `dados.txt` e, em seguida, rodou outro programa que tenta ler esse arquivo. O que acontece?
- O segundo programa lê o arquivo normalmente
+ O segundo programa não encontra o arquivo, porque a pasta do site é apagada a cada execução
- O site pergunta se você quer manter o arquivo
= Aqui os arquivos são temporários. No computador, o arquivo continuaria na pasta.
:::fim
