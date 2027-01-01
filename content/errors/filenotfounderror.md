---
title: "FileNotFoundError no Python: No such file or directory"
description: "FileNotFoundError: No such file or directory aparece quando o programa tenta abrir um arquivo que não existe naquele caminho. Veja as causas e como resolver."
error: FileNotFoundError
summary: "O programa tentou abrir um arquivo que não existe naquele lugar: nome errado, extensão faltando ou arquivo em outra pasta."
order: 11
---

## O que é o FileNotFoundError

`FileNotFoundError` quer dizer **erro de arquivo não encontrado**. Ele aparece quando o programa pede para abrir um arquivo e o Python não acha nada com aquele nome, naquele lugar.

A parte "naquele lugar" é importante. Muitas vezes o arquivo existe no computador, só que em outra pasta. Para o Python, se não está no caminho indicado, não existe.

## Como é a mensagem

```
Traceback (most recent call last):
  File "programa.py", line 1, in <module>
    arquivo = open("notas.txt")
FileNotFoundError: [Errno 2] No such file or directory: 'notas.txt'
```

`No such file or directory: 'notas.txt'` significa "não existe esse arquivo ou pasta: 'notas.txt'". O texto entre aspas simples é o caminho exato que o Python tentou abrir. O número entre colchetes (`[Errno 2]`) é um código do sistema e pode mudar de um ambiente para outro. Aqui no site, por exemplo, aparece outro número. Pode ignorar.

## Causas mais comuns

### 1. O arquivo ainda não existe

Abrir um arquivo para **leitura** exige que ele já exista. A função `open()`, quando recebe só o nome, abre para leitura.

```python error=FileNotFoundError
arquivo = open("notas.txt")
print(arquivo.read())
```

Aqui no site, cada execução começa com a pasta vazia, então o arquivo precisa ser criado pelo próprio programa. O modo `"w"` (de *write*, escrever) cria o arquivo. Depois disso, a leitura funciona:

```python
with open("notas.txt", "w") as arquivo:
    arquivo.write("Ana: 8\n")
    arquivo.write("Leo: 7\n")

with open("notas.txt") as arquivo:
    print(arquivo.read())
```

O `with` cuida de fechar o arquivo quando o bloco termina.

### 2. Nome escrito diferente

O nome precisa ser idêntico, incluindo a extensão (`.txt`, `.csv`). Em muitos sistemas, maiúsculas e minúsculas também fazem diferença.

```python error=FileNotFoundError
with open("compras.txt", "w") as arquivo:
    arquivo.write("arroz\nfeijão\n")

with open("Compras.txt") as arquivo:
    print(arquivo.read())
```

O arquivo criado foi `compras.txt`, com "c" minúsculo. A leitura pediu `Compras.txt`.

```python
with open("compras.txt", "w") as arquivo:
    arquivo.write("arroz\nfeijão\n")

with open("compras.txt") as arquivo:
    print(arquivo.read())
```

Esquecer a extensão dá o mesmo erro: `open("compras")` procura um arquivo chamado só "compras".

> [!tip] No Windows, o explorador de arquivos pode esconder as extensões. Um arquivo que aparece como "notas.txt" pode se chamar, de verdade, "notas.txt.txt". Ative a exibição das extensões para conferir.

### 3. O arquivo está em outra pasta

Quando você passa só o nome, o Python procura na **pasta de trabalho**: a pasta em que o programa está sendo executado. Ela nem sempre é a pasta onde o arquivo `.py` está salvo. Depende de onde o terminal ou o editor estava quando o programa foi iniciado.

No seu computador, estas duas linhas mostram onde o Python está procurando e o que ele enxerga lá:

```python
import os

print(os.getcwd())
print(os.listdir())
```

A primeira mostra a pasta de trabalho. A segunda lista os arquivos que estão nela. Se o seu arquivo não aparece na lista, você tem duas saídas: mover o arquivo para essa pasta ou passar o caminho completo no `open()`.

### 4. A pasta do caminho não existe

O modo `"w"` cria o arquivo, mas **não cria pastas**. Se o caminho passa por uma pasta que não existe, o erro aparece mesmo na escrita.

```python error=FileNotFoundError
with open("relatorios/janeiro.txt", "w") as arquivo:
    arquivo.write("Vendas: 120\n")
```

Crie a pasta antes, com `os.makedirs()`:

```python
import os

os.makedirs("relatorios", exist_ok=True)
with open("relatorios/janeiro.txt", "w") as arquivo:
    arquivo.write("Vendas: 120\n")

print(os.listdir("relatorios"))
```

### 5. Barras invertidas no caminho do Windows

No Windows, os caminhos usam a barra invertida: `C:\Users\ana\notas.txt`. Dentro de um texto do Python, a barra invertida tem função especial (`\n` é quebra de linha, `\t` é tabulação), e o caminho pode sair diferente do que você escreveu.

Há duas formas simples de evitar o problema. O Python aceita barras normais nos caminhos, mesmo no Windows, e aceita também um texto "cru", com a letra `r` antes das aspas:

```python static
arquivo = open("C:/Users/ana/notas.txt")
arquivo = open(r"C:\Users\ana\notas.txt")
```

## Como resolver, passo a passo

1. Leia o caminho entre aspas simples na mensagem. É exatamente isso que o Python procurou.
2. Confira o nome letra por letra: maiúsculas, acentos, espaços e a extensão.
3. Descubra a pasta de trabalho com `print(os.getcwd())` e veja o que há nela com `print(os.listdir())`.
4. Se o arquivo não está nessa pasta, mova o arquivo para lá ou use o caminho completo.
5. Se o caminho inclui pastas, confira se todas existem.
6. Se a ideia era criar o arquivo, abra com o modo `"w"` (cria ou substitui) ou `"a"` (cria ou acrescenta no fim).

## Como evitar

- Guarde os arquivos de dados na mesma pasta do programa e rode o programa a partir dela.
- Use nomes simples para arquivos: minúsculas, sem espaços e sem acentos.
- Antes de ler, você pode perguntar se o arquivo existe com `os.path.exists("notas.txt")`, que devolve `True` ou `False`.
- Em programas maiores, trate o erro com `try` e `except FileNotFoundError` para mostrar um aviso amigável.

```python
import os

if os.path.exists("notas.txt"):
    print("Arquivo encontrado")
else:
    print("O arquivo notas.txt ainda não existe")
```

## Para continuar

- O [mapa do curso](/python/) mostra em qual módulo entram a leitura e a escrita de arquivos.
- Para trabalhar com os arquivos do seu computador, o Python precisa estar instalado nele: veja [Como instalar o Python](/guias/como-instalar-o-python/).
- Se o que não foi encontrado é um módulo no `import`, o erro é [ModuleNotFoundError](/erros-do-python/modulenotfounderror/).
- Se o arquivo abriu, mas a conversão do conteúdo falhou, veja [ValueError](/erros-do-python/valueerror/).

:::faq
Q: O arquivo existe no meu computador. Por que o Python não encontra?
A: Porque ele procura na pasta de trabalho, que é a pasta de onde o programa foi executado, e não no computador inteiro. Mostre essa pasta com print(os.getcwd()) e mova o arquivo para lá, ou passe o caminho completo no open().

Q: Como criar o arquivo se ele não existir?
A: Abra com o modo "w" ou "a". O modo "w" cria o arquivo e, se ele já existir, apaga o conteúdo anterior. O modo "a" cria o arquivo e, se ele já existir, acrescenta o novo conteúdo no fim.

Q: Por que deu FileNotFoundError mesmo abrindo com o modo "w"?
A: Porque o modo "w" cria o arquivo, mas não cria as pastas do caminho. Se você pediu relatorios/janeiro.txt e a pasta relatorios não existe, o erro aparece. Crie a pasta antes com os.makedirs().

Q: Dá para abrir arquivos do meu computador aqui no site?
A: Não. O site roda o Python dentro do navegador, em uma pasta temporária que começa vazia a cada execução. O programa pode criar arquivos e ler o que criou, mas não enxerga os arquivos do seu aparelho.
:::end
