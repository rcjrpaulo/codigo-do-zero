---
title: "ModuleNotFoundError: No module named no Python"
description: "ModuleNotFoundError: No module named aparece quando o import não encontra o módulo. Veja as causas: nome errado, biblioteca não instalada e arquivo fora da pasta."
error: ModuleNotFoundError
summary: "O import não encontrou o módulo pedido: nome digitado errado, biblioteca que precisa ser instalada com pip ou arquivo seu em outra pasta."
order: 10
---

## O que é o ModuleNotFoundError

`ModuleNotFoundError` quer dizer **erro de módulo não encontrado**. Um módulo é um arquivo com código pronto que você traz para o seu programa com a palavra `import`. O erro aparece quando o Python procura o módulo pedido e não acha.

Existem três origens de módulos:

- **A biblioteca padrão**, que já vem com o Python: `math`, `random`, `datetime`, `json` e muitos outros.
- **Bibliotecas de terceiros**, feitas pela comunidade, que precisam ser instaladas antes de usar: `requests`, `pandas`, `numpy` e milhares de outras.
- **Os seus próprios arquivos** `.py`, quando você divide um programa em partes.

Para cada origem, o motivo do erro é diferente.

## Como é a mensagem

```
Traceback (most recent call last):
  File "programa.py", line 1, in <module>
    import requests
ModuleNotFoundError: No module named 'requests'
```

`No module named 'requests'` significa "não há nenhum módulo chamado 'requests'". O nome entre aspas simples é exatamente o que o Python procurou. Comece conferindo esse nome.

## Causas mais comuns

### 1. Nome do módulo digitado errado

Uma letra trocada basta. O módulo de sorteios se chama `random`.

```python error=ModuleNotFoundError
import ramdom

print(ramdom.randint(1, 6))
```

```python
import random

print(random.randint(1, 6))
```

Maiúsculas também contam: os módulos da biblioteca padrão são escritos em minúsculas.

```python error=ModuleNotFoundError
import Math

print(Math.pi)
```

```python
import math

print(math.pi)
```

### 2. A biblioteca precisa ser instalada

`requests` é uma biblioteca muito usada para acessar páginas e serviços da internet, mas ela não vem com o Python.

```python error=ModuleNotFoundError
import requests

print("Biblioteca carregada")
```

**No seu computador**, a solução é instalar a biblioteca com o `pip`, o instalador de pacotes que acompanha o Python. Abra o terminal e digite:

```
python -m pip install requests
```

No macOS e no Linux, o comando costuma ser `python3` no lugar de `python`. Depois de instalar, rode o programa de novo.

**Aqui no site**, o Python roda dentro do navegador e só a biblioteca padrão está disponível. Não há como instalar bibliotecas. Para estudar, quase sempre existe um módulo padrão que resolve:

```python
import math
import datetime

print("Raiz quadrada de 144:", math.sqrt(144))
print("Dias em uma semana:", datetime.timedelta(weeks=1).days)
```

### 3. Nome de instalação diferente do nome de importação

Algumas bibliotecas são instaladas com um nome e importadas com outro. A biblioteca de imagens Pillow, por exemplo, é instalada com `pip install pillow` e importada com `import PIL`. Na dúvida, consulte a documentação da biblioteca: ela sempre mostra os dois comandos.

O contrário também acontece: tentar importar o nome de instalação e receber o erro, mesmo com tudo instalado.

### 4. Instalou em um Python e rodou em outro

Um computador pode ter mais de uma instalação do Python. Se o `pip` instalou a biblioteca em uma delas e o seu programa está rodando em outra, o módulo não é encontrado.

O jeito mais seguro de evitar isso é chamar o `pip` pelo próprio Python que você usa para rodar o programa:

```
python -m pip install requests
python meu_programa.py
```

Como as duas linhas começam com o mesmo `python`, a biblioteca é instalada exatamente onde o programa vai procurar. Se você usa um editor de código, confira também qual instalação (interpretador) está selecionada nele. O mesmo cuidado vale para ambientes virtuais: a biblioteca precisa ser instalada com o ambiente ativado.

### 5. Arquivo seu que o Python não achou, ou com nome que atrapalha

Quando você escreve `import calculos`, o Python procura um arquivo `calculos.py` na **mesma pasta** do programa que está rodando. Se o arquivo está em outra pasta, tem outro nome ou ainda não foi salvo, o resultado é `No module named 'calculos'`.

O problema inverso também existe: salvar um arquivo seu com o nome de um módulo conhecido, como `random.py`, `math.py` ou `requests.py`. Nesse caso o `import` encontra o **seu** arquivo antes do módulo verdadeiro. Os sintomas variam: pode ser um `AttributeError` ou uma mensagem que termina com `is not a package` ("não é um pacote"). A solução é renomear o seu arquivo.

## Como resolver, passo a passo

1. Leia o nome entre aspas simples na mensagem e confira a escrita, letra por letra.
2. Descubra de onde vem o módulo: da biblioteca padrão, de terceiros ou de um arquivo seu.
3. Biblioteca padrão: corrija o nome. Todos são em minúsculas.
4. Biblioteca de terceiros: instale com `python -m pip install nome` e confira, na documentação, o nome usado no `import`.
5. Já instalou e o erro continua? Confira se o Python que roda o programa é o mesmo em que a biblioteca foi instalada.
6. Arquivo seu: confira se ele está na mesma pasta, com o mesmo nome do `import` e com a extensão `.py`.
7. Verifique se nenhum arquivo da pasta tem o nome de um módulo que você está importando.

## Como evitar

- Deixe os `import` no começo do arquivo. Assim o erro aparece logo, e não no meio da execução.
- Instale bibliotecas sempre com `python -m pip install`, usando o mesmo comando `python` com que você roda os programas.
- Não dê aos seus arquivos nomes de módulos existentes.
- Ao seguir um tutorial, veja se ele pede alguma instalação antes do código.

## Para continuar

- O [mapa do curso](/python/) mostra em qual módulo entram os módulos e o `import`.
- Para usar bibliotecas de terceiros, você vai precisar do Python no computador: veja o guia [Como instalar o Python](/guias/como-instalar-o-python/).
- O `import` funcionou, mas o que vem depois do ponto não existe? Veja [AttributeError](/erros-do-python/attributeerror/).
- Esqueceu a linha do `import` e usou o módulo direto? O erro é [NameError](/erros-do-python/nameerror/).
- Para testar o que existe na biblioteca padrão, use o [interpretador Python online](/interpretador-python-online/).

:::faq
Q: Como resolver No module named?
A: Primeiro confira se o nome do módulo está escrito certo. Se for uma biblioteca de terceiros, instale no seu computador com python -m pip install seguido do nome da biblioteca. Se for um arquivo seu, coloque-o na mesma pasta do programa.

Q: Instalei a biblioteca com pip e o erro continua. Por quê?
A: O mais provável é que existam duas instalações do Python no computador: a biblioteca foi para uma, e o programa roda na outra. Instale com python -m pip install, usando o mesmo comando python que executa o seu programa, e confira qual interpretador está selecionado no editor.

Q: Dá para usar pandas, numpy ou requests aqui no site?
A: Não. O site roda o Python dentro do navegador, só com a biblioteca padrão. Ela é suficiente para todo o curso. Para usar bibliotecas de terceiros, instale o Python no seu computador.

Q: Qual é a diferença entre ModuleNotFoundError e ImportError?
A: O ModuleNotFoundError é um tipo específico de ImportError: o módulo inteiro não foi encontrado. O ImportError mais geral aparece, por exemplo, quando o módulo existe, mas o nome pedido em from modulo import nome não existe dentro dele.
:::end
