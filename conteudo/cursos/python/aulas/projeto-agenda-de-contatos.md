---
titulo: "Projeto: agenda de contatos"
descricao: "Construa uma agenda de contatos em Python com menu, dicionário e arquivo: adicionar, procurar, listar e remover contatos, guardando tudo em um arquivo."
minutos: 50
status: completo
objetivos:
  - Modelar dados com dicionário
  - Construir um menu de opções com laço
  - Separar o programa em funções
  - Guardar e carregar os contatos em arquivo
---

## O que você vai construir

Este é o projeto mais completo do curso: uma agenda de contatos com menu, que guarda os dados em um arquivo. Uma sessão de uso fica assim:

```
=== Agenda ===
1 - Adicionar
2 - Procurar
3 - Listar
4 - Remover
5 - Sair
Opção: 1
Nome: Ana
Telefone: 11 91234-0001
Contato salvo.

=== Agenda ===
(o menu aparece de novo)
Opção: 3
Ana: 11 91234-0001
Bruno: 21 99876-0002
```

É o formato de muitos programas de verdade: carregar os dados, mostrar um menu, fazer o que a pessoa pediu, repetir, e salvar na saída. Um cadastro de alunos, um controle de estoque e uma lista de tarefas têm esse mesmo esqueleto.

## Os requisitos

1. Adicionar um contato, com nome e telefone.
2. Procurar o telefone de um contato pelo nome.
3. Listar todos os contatos em ordem alfabética.
4. Remover um contato.
5. Guardar os contatos em um arquivo, para a agenda não começar vazia toda vez.

## Como guardar os dados na memória

Antes de escrever qualquer função, decida a **estrutura de dados**. A operação mais comum da agenda é "dado um nome, me diga o telefone". Isso é exatamente o que um dicionário faz, com o nome como chave e o telefone como valor.

Uma revisão de um minuto do que você vai usar:

```python
agenda = {"Ana": "11 91234-0001", "Bruno": "21 99876-0002"}

agenda["Carla"] = "31 98888-0003"   # adiciona (ou troca, se a chave já existe)
print(agenda["Bruno"])              # consulta
print(agenda.get("Zeca"))           # get devolve None se a chave não existe
print("Ana" in agenda)              # a chave existe?

del agenda["Bruno"]                 # remove

for nome in sorted(agenda):         # chaves em ordem alfabética
    print(nome, agenda[nome])
```

O telefone é guardado como **texto**, e não como número. Ninguém faz conta com telefone, e um número perderia o zero da frente, os espaços e o traço.

## Como guardar os dados no arquivo

Para o arquivo, o formato da aula de escrita: um contato por linha, com ponto e vírgula entre o nome e o telefone.

```
Ana;11 91234-0001
Bruno;21 99876-0002
```

## Funções primeiro, menu depois

A tentação é começar pelo menu, que é a parte que aparece. Resista. O menu só **chama** funções, e é muito mais fácil testar cada função sozinha do que testar tudo junto, digitando opções.

| Etapa | O que você escreve | Como é testada |
|---|---|---|
| 1 | `adicionar(agenda, nome, telefone)` | Um programa curto mostra o dicionário |
| 2 | `procurar(agenda, nome)` e `remover(agenda, nome)` | O site chama as funções |
| 3 | `listar(agenda)` | O site chama a função |
| 4 | `salvar(agenda, nome_do_arquivo)` e `carregar(nome_do_arquivo)` | O site confere o arquivo |
| 5 | O menu, que junta tudo | Sessões completas de uso |

Repare em uma escolha: quase todas as funções **devolvem** valores em vez de mostrar na tela. `procurar` devolve o telefone, `listar` devolve as linhas prontas. Quem fala com a pessoa é só o menu. Funções que devolvem são fáceis de testar e podem ser reaproveitadas em outro programa, com outra cara.

A partir da etapa 2, o código inicial de cada exercício já traz as funções das etapas anteriores. Se você pulou uma etapa, consegue continuar.

## A agenda aqui no site e no computador

O objetivo do arquivo é a agenda **lembrar** dos contatos entre uma execução e outra. Aqui no site isso não chega a acontecer: a pasta do programa é temporária e é apagada no fim de cada execução. Ao tocar em **Rodar**, a agenda sempre começa vazia.

Os testes simulam o uso real: alguns criam o arquivo `agenda.txt` antes de rodar o seu programa, como se fosse de uma execução anterior, e todos conferem o arquivo que o programa deixou no fim.

No computador, o programa funciona de verdade: você fecha, abre no dia seguinte, e os contatos estão lá, em um arquivo `agenda.txt` que dá para abrir no Bloco de Notas. Vale a pena levar este projeto para lá quando terminar.

Para experimentar o menu aqui, escreva a sessão inteira no campo **Entradas**, uma resposta por linha, terminando com a opção de sair. Por exemplo: `1`, `Ana`, `11 91234-0001`, `3`, `5`.

## Depois de terminar

Ideias para deixar a agenda mais sua:

- Procurar sem diferenciar maiúsculas de minúsculas, ou por parte do nome.
- Guardar também o e-mail (o valor do dicionário pode ser outro dicionário).
- Pedir confirmação antes de remover.
- Validar o telefone: só dígitos, espaços e traço.
- Salvar logo depois de cada mudança, e não só na saída.

## Resumo

- Escolha a estrutura de dados pela operação mais comum. Para procurar por nome, dicionário.
- Escreva e teste as funções antes do menu.
- Deixe as funções devolverem valores. O menu é quem lê e mostra.
- Um registro por linha, com separador, é o formato mais simples para guardar em arquivo.
- O esqueleto carregar, menu em laço, salvar serve para muitos programas.

:::exercicio etapa-1-adicionar
titulo: "Etapa 1: adicionar um contato"

Crie a função `adicionar`, que recebe a agenda (um dicionário), um nome e um telefone, e guarda o telefone na agenda usando o nome como chave. Se o nome já existir, o telefone antigo é substituído. A função não precisa de `return`: ela altera o dicionário que recebeu.

O código inicial tem um pequeno programa de teste, que começa com uma agenda de um contato, lê um nome e um telefone, chama a sua função e mostra o dicionário. Para as entradas `Ana` e `11 91234-0001`, a saída é:

```saida
{'Bia': '11 98888-0002', 'Ana': '11 91234-0001'}
```

:::inicial
```python
def adicionar(agenda, nome, telefone):
    """Guarda o telefone na agenda, usando o nome como chave."""
    pass


# Programa de teste da etapa: não precisa mudar daqui para baixo
agenda = {"Bia": "11 98888-0002"}
nome = input("Nome: ")
telefone = input("Telefone: ")
adicionar(agenda, nome, telefone)
print(agenda)
```
:::dica
Para guardar um valor em um dicionário, use colchetes com a chave: `dicionario[chave] = valor`.
:::dica
O corpo da função é uma linha: `agenda[nome] = telefone`. Não é preciso testar se o nome já existe: a mesma linha cria a chave ou troca o valor.
:::solucao
```python
def adicionar(agenda, nome, telefone):
    """Guarda o telefone na agenda, usando o nome como chave."""
    agenda[nome] = telefone


# Programa de teste da etapa: não precisa mudar daqui para baixo
agenda = {"Bia": "11 98888-0002"}
nome = input("Nome: ")
telefone = input("Telefone: ")
adicionar(agenda, nome, telefone)
print(agenda)
```
A função tem uma linha só, e mesmo assim vale a pena ela existir: o resto do programa passa a dizer `adicionar(...)`, e se um dia a regra mudar (por exemplo, padronizar o nome), a mudança fica em um lugar. Lembre do que você viu em funções na prática: a função recebe o **próprio** dicionário, não uma cópia. Por isso a alteração feita lá dentro aparece na `agenda` do programa principal, sem `return`. Quando a chave já existe, a atribuição troca o valor, e é assim que se atualiza um telefone.
:::teste Contato novo
```entrada
Ana
11 91234-0001
```
```saida
{'Bia': '11 98888-0002', 'Ana': '11 91234-0001'}
```
:::teste Nome que já existe: o telefone é trocado
```entrada
Bia
21 97777-0009
```
```saida
{'Bia': '21 97777-0009'}
```
:::teste Nome com espaços
```entrada
Padaria do Zé
85 3333-0003
```
```saida
{'Bia': '11 98888-0002', 'Padaria do Zé': '85 3333-0003'}
```
:::fim

:::exercicio etapa-2-procurar-e-remover
titulo: "Etapa 2: procurar e remover"

Crie duas funções:

- `procurar(agenda, nome)`: devolve o telefone do contato, ou `None` se o nome não está na agenda.
- `remover(agenda, nome)`: se o nome está na agenda, apaga o contato e devolve `True`. Se não está, não mexe em nada e devolve `False`.

Exemplos, com `agenda = {"Ana": "11 91234-0001"}`:

- `procurar(agenda, "Ana")` devolve `"11 91234-0001"`
- `procurar(agenda, "Zeca")` devolve `None`
- `remover(agenda, "Zeca")` devolve `False`

Nenhuma das duas pode dar erro quando o nome não existe.

:::inicial
```python
def adicionar(agenda, nome, telefone):
    """Guarda o telefone na agenda, usando o nome como chave."""
    agenda[nome] = telefone


def procurar(agenda, nome):
    """Devolve o telefone do contato, ou None se ele não existe."""
    pass


def remover(agenda, nome):
    """Apaga o contato e devolve True. Devolve False se ele não existe."""
    pass
```
:::dica
`agenda[nome]` dá `KeyError` quando a chave não existe. O método `get` não dá erro: `agenda.get(nome)` devolve o valor ou `None`.
:::dica
Em `remover`, teste primeiro com `if nome in agenda:`. Dentro do `if`, apague com `del agenda[nome]` e devolva `True`. Depois do `if`, devolva `False`.
:::solucao
```python
def adicionar(agenda, nome, telefone):
    """Guarda o telefone na agenda, usando o nome como chave."""
    agenda[nome] = telefone


def procurar(agenda, nome):
    """Devolve o telefone do contato, ou None se ele não existe."""
    return agenda.get(nome)


def remover(agenda, nome):
    """Apaga o contato e devolve True. Devolve False se ele não existe."""
    if nome in agenda:
        del agenda[nome]
        return True
    return False
```
`procurar` aproveita o `get()`, que já tem o comportamento pedido: o valor quando a chave existe, `None` quando não existe. `remover` precisa do teste com `in`, porque `del` em chave que não existe dá `KeyError`. O `True` ou `False` devolvido não é enfeite: é com ele que o menu vai escolher entre "Contato removido." e "Contato não encontrado.". Nenhuma das funções usa `print()`. Elas informam o resultado, e quem chamou decide o que dizer à pessoa.
:::teste Procurar um contato que existe
```chamada
procurar({"Ana": "11 91234-0001", "Bruno": "21 99876-0002"}, "Bruno")
```
```esperado
"21 99876-0002"
```
:::teste Procurar um contato que não existe
```chamada
procurar({"Ana": "11 91234-0001"}, "Zeca")
```
```esperado
None
```
:::teste Remover um contato que existe
```chamada
remover({"Ana": "11 91234-0001", "Bruno": "21 99876-0002"}, "Ana")
```
```esperado
True
```
:::teste Remover um contato que não existe
```chamada
remover({"Ana": "11 91234-0001"}, "Zeca")
```
```esperado
False
```
:::teste Procurar e remover em agenda vazia
```chamada
[procurar({}, "Ana"), remover({}, "Ana")]
```
```esperado
[None, False]
```
:::fim

:::exercicio etapa-3-listar
titulo: "Etapa 3: listar em ordem alfabética"

Crie a função `listar`, que recebe a agenda e devolve uma **lista de textos**, um para cada contato, no formato `nome: telefone`, em ordem alfabética de nome. Para uma agenda vazia, ela devolve uma lista vazia.

Exemplo: `listar({"Bruno": "21 99876-0002", "Ana": "11 91234-0001"})` devolve:

```
["Ana: 11 91234-0001", "Bruno: 21 99876-0002"]
```

A função não mostra nada. Quem vai mostrar as linhas é o menu, na última etapa.

:::inicial
```python
def listar(agenda):
    """Devolve uma lista de textos "nome: telefone", em ordem alfabética."""
    pass
```
:::dica
`sorted(agenda)` devolve as chaves do dicionário, ou seja, os nomes, em ordem alfabética. Percorra com `for nome in sorted(agenda):`.
:::dica
Comece com `linhas = []`. Dentro do laço, monte o texto com f-string e guarde: `linhas.append(f"{nome}: {agenda[nome]}")`. No fim, fora do laço, `return linhas`.
:::solucao
```python
def listar(agenda):
    """Devolve uma lista de textos "nome: telefone", em ordem alfabética."""
    linhas = []
    for nome in sorted(agenda):
        linhas.append(f"{nome}: {agenda[nome]}")
    return linhas
```
É o padrão de montar uma lista dentro da função: começa vazia, cresce com `append()` e é devolvida depois do laço. O `sorted()` cuida da ordem sem alterar o dicionário. Com a agenda vazia, o laço não dá nenhuma volta e a função devolve `[]`, que é o que o menu precisa para avisar que não há contatos. Uma limitação para você conhecer: essa ordenação simples compara os caracteres pelo código de cada um, então nomes começados com minúscula ou com letra acentuada vão para o fim da lista. Resolver isso é uma boa melhoria para depois.
:::teste Dois contatos fora de ordem
```chamada
listar({"Bruno": "21 99876-0002", "Ana": "11 91234-0001"})
```
```esperado
["Ana: 11 91234-0001", "Bruno: 21 99876-0002"]
```
:::teste Agenda vazia
```chamada
listar({})
```
```esperado
[]
```
:::teste Quatro contatos
```chamada
listar({"Vera": "4", "Caio": "1", "Marta": "3", "Davi": "2"})
```
```esperado
["Caio: 1", "Davi: 2", "Marta: 3", "Vera: 4"]
```
:::fim

:::exercicio etapa-4-salvar-e-carregar
titulo: "Etapa 4: salvar e carregar"

Agora a agenda ganha memória. Crie duas funções:

- `salvar(agenda, nome_do_arquivo)`: grava a agenda no arquivo, um contato por linha, no formato `nome;telefone`, em ordem alfabética de nome. O conteúdo antigo do arquivo é substituído.
- `carregar(nome_do_arquivo)`: lê o arquivo e devolve um dicionário com os contatos. Se o arquivo não existir, devolve um dicionário vazio, sem dar erro.

O programa de teste no fim do código inicial carrega a agenda, adiciona um contato lido do teclado e salva. Se `agenda.txt` já tem Ana e Carla e as entradas são `Bruno` e `21 99876-0002`, o programa mostra:

```saida
Contatos carregados: 2
Contatos salvos: 3
```

e o arquivo `agenda.txt` fica com:

```
Ana;11 91234-0001
Bruno;21 99876-0002
Carla;31 98888-0003
```

:::inicial
```python
def adicionar(agenda, nome, telefone):
    """Guarda o telefone na agenda, usando o nome como chave."""
    agenda[nome] = telefone


def salvar(agenda, nome_do_arquivo):
    """Grava a agenda no arquivo, uma linha "nome;telefone" por contato."""
    pass


def carregar(nome_do_arquivo):
    """Lê o arquivo e devolve o dicionário de contatos."""
    return {}


# Programa de teste da etapa: não precisa mudar daqui para baixo
agenda = carregar("agenda.txt")
print(f"Contatos carregados: {len(agenda)}")

nome = input("Nome: ")
telefone = input("Telefone: ")
adicionar(agenda, nome, telefone)

salvar(agenda, "agenda.txt")
print(f"Contatos salvos: {len(agenda)}")
```
:::dica
Em `salvar`, abra com `with open(nome_do_arquivo, "w", encoding="utf-8") as arquivo:`. Percorra os nomes com `for nome in sorted(agenda):` e grave cada linha com `arquivo.write(f"{nome};{agenda[nome]}\n")`.
:::dica
Em `carregar`, comece com `agenda = {}`. Dentro do `with`, para cada linha: limpe com `strip()`, pule se ficou vazia, corte com `split(";")` e guarde o par no dicionário. No fim, `return agenda`.
:::dica
Para o arquivo que não existe, envolva a leitura de `carregar` em um `try:` com `except FileNotFoundError:`. Nesse caso não há nada a fazer além de seguir em frente: a agenda continua vazia e é devolvida no fim. Um bloco que não faz nada se escreve com `pass`.
:::solucao
```python
def adicionar(agenda, nome, telefone):
    """Guarda o telefone na agenda, usando o nome como chave."""
    agenda[nome] = telefone


def salvar(agenda, nome_do_arquivo):
    """Grava a agenda no arquivo, uma linha "nome;telefone" por contato."""
    with open(nome_do_arquivo, "w", encoding="utf-8") as arquivo:
        for nome in sorted(agenda):
            arquivo.write(f"{nome};{agenda[nome]}\n")


def carregar(nome_do_arquivo):
    """Lê o arquivo e devolve o dicionário de contatos."""
    agenda = {}
    try:
        with open(nome_do_arquivo, encoding="utf-8") as arquivo:
            for linha in arquivo:
                texto = linha.strip()
                if texto == "":
                    continue
                nome, telefone = texto.split(";")
                agenda[nome] = telefone
    except FileNotFoundError:
        pass  # primeira vez: ainda não existe arquivo, a agenda começa vazia
    return agenda


# Programa de teste da etapa: não precisa mudar daqui para baixo
agenda = carregar("agenda.txt")
print(f"Contatos carregados: {len(agenda)}")

nome = input("Nome: ")
telefone = input("Telefone: ")
adicionar(agenda, nome, telefone)

salvar(agenda, "agenda.txt")
print(f"Contatos salvos: {len(agenda)}")
```
As duas funções são espelhos. `salvar` transforma cada par do dicionário em uma linha `nome;telefone`, e o modo `"w"` regrava o arquivo inteiro com o estado atual da agenda: é o comportamento certo aqui, porque o dicionário na memória tem todos os contatos. `carregar` faz o caminho de volta: `strip()` tira a quebra de linha, `split(";")` separa as duas partes, e o desempacotamento guarda cada uma em uma variável. O `try` trata a situação mais normal do mundo, que é a primeira execução, quando o arquivo ainda não existe. Esse é um dos poucos casos em que um `except` com `pass` é aceitável, porque o tipo do erro é específico e o comentário explica o motivo. O nome do arquivo entra por parâmetro, e assim as funções servem para qualquer arquivo.
:::teste Arquivo com dois contatos recebe mais um
```arquivo agenda.txt
Ana;11 91234-0001
Carla;31 98888-0003
```
```entrada
Bruno
21 99876-0002
```
```saida
Contatos carregados: 2
Contatos salvos: 3
```
```arquivo-esperado agenda.txt
Ana;11 91234-0001
Bruno;21 99876-0002
Carla;31 98888-0003
```
:::teste Primeira execução: o arquivo não existe
```entrada
Dona Lúcia
71 97777-0005
```
```saida
Contatos carregados: 0
Contatos salvos: 1
```
```arquivo-esperado agenda.txt
Dona Lúcia;71 97777-0005
```
:::teste Atualiza o telefone de quem já está no arquivo
```arquivo agenda.txt
Ana;11 91234-0001
Carla;31 98888-0003
```
```entrada
Carla
31 95555-0008
```
```saida
Contatos carregados: 2
Contatos salvos: 2
```
```arquivo-esperado agenda.txt
Ana;11 91234-0001
Carla;31 95555-0008
```
:::fim

:::exercicio etapa-5-menu
titulo: "Etapa 5: o menu"

Hora de montar a agenda. O código inicial tem as cinco funções prontas, a função que mostra o menu e um laço que só sabe sair. Complete o laço:

| Opção | O que o programa faz | O que mostra |
|---|---|---|
| `1` | Lê o nome e o telefone e adiciona | `Contato salvo.` |
| `2` | Lê o nome e procura | `Telefone de Ana: 11 91234-0001` ou `Contato não encontrado.` |
| `3` | Lista os contatos | Uma linha por contato, ou `A agenda está vazia.` |
| `4` | Lê o nome e remove | `Contato removido.` ou `Contato não encontrado.` |
| `5` | Salva a agenda no arquivo e termina | `Agenda salva. Até logo!` |
| outra | Nada | `Opção inválida.` |

A agenda é carregada de `agenda.txt` no começo e salva no mesmo arquivo na opção 5.

Os testes simulam sessões completas de uso. Eles conferem se as mensagens da tabela aparecem na ordem certa e como ficou o arquivo no final. O texto do menu e as perguntas do `input()` ficam por sua conta.

:::inicial
```python
ARQUIVO = "agenda.txt"


def adicionar(agenda, nome, telefone):
    """Guarda o telefone na agenda, usando o nome como chave."""
    agenda[nome] = telefone


def procurar(agenda, nome):
    """Devolve o telefone do contato, ou None se ele não existe."""
    return agenda.get(nome)


def remover(agenda, nome):
    """Apaga o contato e devolve True. Devolve False se ele não existe."""
    if nome in agenda:
        del agenda[nome]
        return True
    return False


def listar(agenda):
    """Devolve uma lista de textos "nome: telefone", em ordem alfabética."""
    linhas = []
    for nome in sorted(agenda):
        linhas.append(f"{nome}: {agenda[nome]}")
    return linhas


def salvar(agenda, nome_do_arquivo):
    """Grava a agenda no arquivo, uma linha "nome;telefone" por contato."""
    with open(nome_do_arquivo, "w", encoding="utf-8") as arquivo:
        for nome in sorted(agenda):
            arquivo.write(f"{nome};{agenda[nome]}\n")


def carregar(nome_do_arquivo):
    """Lê o arquivo e devolve o dicionário de contatos."""
    agenda = {}
    try:
        with open(nome_do_arquivo, encoding="utf-8") as arquivo:
            for linha in arquivo:
                texto = linha.strip()
                if texto == "":
                    continue
                nome, telefone = texto.split(";")
                agenda[nome] = telefone
    except FileNotFoundError:
        pass  # primeira vez: ainda não existe arquivo, a agenda começa vazia
    return agenda


def mostrar_menu():
    print()
    print("=== Agenda ===")
    print("1 - Adicionar")
    print("2 - Procurar")
    print("3 - Listar")
    print("4 - Remover")
    print("5 - Sair")


agenda = carregar(ARQUIVO)

while True:
    mostrar_menu()
    opcao = input("Opção: ").strip()

    # Complete as opções 1, 2, 3 e 4, e faça a opção 5 salvar antes de sair
    if opcao == "5":
        print("Até logo!")
        break
    else:
        print("Opção inválida.")
```
:::dica
O laço é uma sequência `if`, `elif`, `elif`... com um caso para cada opção, comparando textos: `if opcao == "1":`. O `else` final continua cuidando da opção inválida.
:::dica
Na opção 2, guarde o resultado: `telefone = procurar(agenda, nome)`. Se `telefone is None`, o contato não existe. Na opção 4, `remover` devolve `True` ou `False`, e pode ir direto no `if`: `if remover(agenda, nome):`.
:::dica
Na opção 3, guarde `linhas = listar(agenda)`. Se `len(linhas) == 0`, mostre o aviso de agenda vazia. Senão, um `for` mostra cada linha. Na opção 5, chame `salvar(agenda, ARQUIVO)` antes do `print()` e do `break`.
:::solucao
```python
ARQUIVO = "agenda.txt"


def adicionar(agenda, nome, telefone):
    """Guarda o telefone na agenda, usando o nome como chave."""
    agenda[nome] = telefone


def procurar(agenda, nome):
    """Devolve o telefone do contato, ou None se ele não existe."""
    return agenda.get(nome)


def remover(agenda, nome):
    """Apaga o contato e devolve True. Devolve False se ele não existe."""
    if nome in agenda:
        del agenda[nome]
        return True
    return False


def listar(agenda):
    """Devolve uma lista de textos "nome: telefone", em ordem alfabética."""
    linhas = []
    for nome in sorted(agenda):
        linhas.append(f"{nome}: {agenda[nome]}")
    return linhas


def salvar(agenda, nome_do_arquivo):
    """Grava a agenda no arquivo, uma linha "nome;telefone" por contato."""
    with open(nome_do_arquivo, "w", encoding="utf-8") as arquivo:
        for nome in sorted(agenda):
            arquivo.write(f"{nome};{agenda[nome]}\n")


def carregar(nome_do_arquivo):
    """Lê o arquivo e devolve o dicionário de contatos."""
    agenda = {}
    try:
        with open(nome_do_arquivo, encoding="utf-8") as arquivo:
            for linha in arquivo:
                texto = linha.strip()
                if texto == "":
                    continue
                nome, telefone = texto.split(";")
                agenda[nome] = telefone
    except FileNotFoundError:
        pass  # primeira vez: ainda não existe arquivo, a agenda começa vazia
    return agenda


def mostrar_menu():
    print()
    print("=== Agenda ===")
    print("1 - Adicionar")
    print("2 - Procurar")
    print("3 - Listar")
    print("4 - Remover")
    print("5 - Sair")


agenda = carregar(ARQUIVO)

while True:
    mostrar_menu()
    opcao = input("Opção: ").strip()

    if opcao == "1":
        nome = input("Nome: ").strip()
        telefone = input("Telefone: ").strip()
        adicionar(agenda, nome, telefone)
        print("Contato salvo.")
    elif opcao == "2":
        nome = input("Nome: ").strip()
        telefone = procurar(agenda, nome)
        if telefone is None:
            print("Contato não encontrado.")
        else:
            print(f"Telefone de {nome}: {telefone}")
    elif opcao == "3":
        linhas = listar(agenda)
        if len(linhas) == 0:
            print("A agenda está vazia.")
        for linha in linhas:
            print(linha)
    elif opcao == "4":
        nome = input("Nome: ").strip()
        if remover(agenda, nome):
            print("Contato removido.")
        else:
            print("Contato não encontrado.")
    elif opcao == "5":
        salvar(agenda, ARQUIVO)
        print("Agenda salva. Até logo!")
        break
    else:
        print("Opção inválida.")
```
Olhe o tamanho de cada caso do menu: poucas linhas, quase todas de conversa com a pessoa. O trabalho de verdade está nas funções, que você escreveu e testou antes. É essa a recompensa de dividir o problema: o menu se lê como a tabela do enunciado. O programa inteiro tem três momentos: `carregar` uma vez no começo, o laço que atende quantos pedidos a pessoa quiser, e `salvar` na saída. As opções são comparadas como texto, então uma resposta como `abc` cai no `else` sem risco de erro de conversão. O `strip()` nas leituras evita que um espaço digitado sem querer crie um contato diferente. Se você acompanhou desde a etapa 1, parabéns: este é um programa completo, com dados, regras, interface e armazenamento.
:::teste Adicionar, procurar, listar e sair
modo: contem
```entrada
1
Ana
11 91234-0001
2
Ana
2
Zeca
3
5
```
```saida
Contato salvo.
Telefone de Ana: 11 91234-0001
Contato não encontrado.
Ana: 11 91234-0001
Agenda salva. Até logo!
```
```arquivo-esperado agenda.txt
Ana;11 91234-0001
```
:::teste Remover de uma agenda que já estava no arquivo
modo: contem
```arquivo agenda.txt
Ana;11 91234-0001
Bruno;21 99876-0002
Carla;31 98888-0003
```
```entrada
4
Bruno
4
Bruno
3
9
5
```
```saida
Contato removido.
Contato não encontrado.
Ana: 11 91234-0001
Carla: 31 98888-0003
Opção inválida.
Agenda salva. Até logo!
```
```arquivo-esperado agenda.txt
Ana;11 91234-0001
Carla;31 98888-0003
```
:::teste Agenda vazia
modo: contem
```entrada
3
5
```
```saida
A agenda está vazia.
Agenda salva. Até logo!
```
```arquivo-esperado agenda.txt
```
:::teste Dois contatos novos em uma agenda existente
modo: contem
```arquivo agenda.txt
Marta;41 96666-0006
```
```entrada
1
Davi
71 97777-0005
1
Bia
11 98888-0002
3
5
```
```saida
Contato salvo.
Contato salvo.
Bia: 11 98888-0002
Davi: 71 97777-0005
Marta: 41 96666-0006
Agenda salva. Até logo!
```
```arquivo-esperado agenda.txt
Bia;11 98888-0002
Davi;71 97777-0005
Marta;41 96666-0006
```
:::fim

:::quiz
? Por que a agenda usa um dicionário, e não uma lista de nomes e outra de telefones?
- Porque dicionários ocupam menos espaço no arquivo
+ Porque a operação mais comum é achar o telefone a partir do nome, e é isso que o dicionário faz
- Porque listas não aceitam textos com espaços
= A estrutura de dados é escolhida pelo uso. Com o nome como chave, a consulta é direta.

? Por que as funções da agenda devolvem valores em vez de usar `print()`?
+ Porque assim são fáceis de testar e o menu decide o que mostrar
- Porque `print()` não funciona dentro de funções
- Porque o `return` deixa o programa mais rápido
= Separar o cálculo da conversa com a pessoa deixa cada parte simples e reaproveitável.

? O que `carregar` devolve quando o arquivo da agenda ainda não existe?
- Dá `FileNotFoundError` e o programa para
- `None`
+ Um dicionário vazio
= Na primeira execução é normal não haver arquivo. A função trata o erro e a agenda começa vazia.

? Aqui no site, você adiciona um contato, sai pelo menu e toca em Rodar de novo. O contato aparece?
- Sim, porque o arquivo foi salvo
+ Não, porque a pasta do programa no site é apagada a cada execução
- Só se o nome não tiver acento
= No site os arquivos são temporários. No computador, o arquivo fica na pasta e a agenda lembra dos contatos.
:::fim
