---
titulo: "EOFError no Python: EOF when reading a line"
descricao: "EOFError aparece quando o input() tenta ler e não há mais nada para ler. Veja por que isso acontece aqui no site, em corretores automáticos e no terminal."
erro: EOFError
resumo: "O programa chamou input() e não havia mais nada para ler: faltaram linhas no campo Entradas ou a entrada terminou antes da hora."
ordem: 12
---

## O que é o EOFError

EOF é a sigla de *end of file*, que quer dizer "fim do arquivo". O `EOFError` aparece quando o programa chama `input()` para ler alguma coisa e a entrada **já acabou**: não há mais nenhuma linha esperando para ser lida.

Quando você roda um programa no terminal do computador e digita as respostas, a entrada nunca "acaba": o programa fica parado esperando você digitar. Por isso muita gente só conhece este erro ao usar sites que rodam código, como este, ou corretores automáticos de exercícios. Neles as entradas são preparadas **antes** de o programa rodar e têm um fim.

## Como é a mensagem

Em um computador com Python instalado, a mensagem é:

```
Traceback (most recent call last):
  File "programa.py", line 2, in <module>
    cidade = input("Cidade: ")
EOFError: EOF when reading a line
```

`EOF when reading a line` significa "fim da entrada ao tentar ler uma linha".

Aqui no site, o tipo do erro é o mesmo (`EOFError`), e o motivo aparece em português: o programa pediu mais uma entrada com `input()`, mas não há mais linhas no campo Entradas.

## Causas mais comuns

### 1. O campo Entradas está vazio

Aqui no site, o programa não para para esperar você digitar. Ele lê as respostas do campo **Entradas**, que fica junto do editor: cada `input()` consome uma linha, na ordem. Se o campo está vazio, o primeiro `input()` já não tem o que ler.

```python erro=EOFError
nome = input("Qual é o seu nome? ")
print("Olá,", nome)
```

O conserto não é no código. É escrever a resposta no campo Entradas antes de rodar:

```python entradas=Marina
nome = input("Qual é o seu nome? ")
print("Olá,", nome)
```

### 2. Mais input() do que linhas de entrada

O programa abaixo faz três perguntas, mas só recebeu duas respostas. As duas primeiras leituras funcionam. A terceira dá o erro.

```python erro=EOFError entradas=Bia|Natal
nome = input("Nome: ")
cidade = input("Cidade: ")
idade = input("Idade: ")
print(nome, "tem", idade, "anos e mora em", cidade)
```

Conte os `input()` e escreva uma linha para cada um:

```python entradas=Bia|Natal|31
nome = input("Nome: ")
cidade = input("Cidade: ")
idade = input("Idade: ")
print(nome, "tem", idade, "anos e mora em", cidade)
```

> [!dica] A linha indicada na mensagem de erro mostra qual `input()` ficou sem resposta. Os anteriores foram atendidos.

### 3. Um laço que nunca para de ler

Quando o `input()` está dentro de um laço, ele é chamado a cada volta. Se o laço não tem uma condição de parada que funcione, ele consome todas as entradas e continua pedindo.

```python erro=EOFError entradas=10|25|5
total = 0
while True:
    valor = int(input("Valor: "))
    total = total + valor
print("Total:", total)
```

O `while True` repete para sempre, e a última linha nunca é alcançada. Uma solução comum é combinar um valor que significa "acabou". No exemplo, o zero:

```python entradas=10|25|5|0
total = 0
while True:
    valor = int(input("Valor: "))
    if valor == 0:
        break
    total = total + valor
print("Total:", total)
```

### 4. Corretores automáticos e juízes online

Sites de maratona de programação e corretores automáticos de cursos funcionam de modo parecido com o campo Entradas: o programa recebe um arquivo com os dados de teste. Se o programa tenta ler mais linhas do que o arquivo tem, o resultado é `EOFError: EOF when reading a line`.

As causas mais frequentes nesses sites:

- Ler um dado que o enunciado não fornece (por exemplo, um `input()` a mais para a quantidade de itens).
- Esperar dois valores em linhas separadas quando eles vêm na mesma linha, separados por espaço. Nesse caso, leia a linha inteira e separe com `split()`.
- O enunciado diz "leia até o fim da entrada", sem informar quantas linhas virão.

Para o último caso, o próprio erro serve de sinal de parada. O programa tenta ler e, quando a entrada acaba, sai do laço com `try` e `except`:

```python entradas=4|6|10
total = 0
while True:
    try:
        linha = input()
    except EOFError:
        break
    total = total + int(linha)
print("Soma:", total)
```

### 5. Entrada encerrada no terminal ou ambiente sem teclado

No seu computador, o erro pode aparecer em três situações:

- **Você encerrou a entrada sem querer.** No terminal, o atalho <kbd>Ctrl</kbd> + <kbd>D</kbd> (Linux e macOS) ou <kbd>Ctrl</kbd> + <kbd>Z</kbd> seguido de <kbd>Enter</kbd> (Windows) avisa ao programa que a entrada acabou.
- **A entrada veio de um arquivo.** Um comando como `python programa.py < dados.txt` faz o `input()` ler do arquivo. Se o arquivo tem menos linhas do que o programa pede, a entrada acaba.
- **O ambiente não oferece teclado ao programa.** Alguns editores mostram a saída em um painel onde não é possível digitar, e certas ferramentas executam o código sem entrada nenhuma. Nesses casos, rode o programa em um terminal de verdade.

## Como resolver, passo a passo

1. Veja na mensagem em qual linha está o `input()` que falhou.
2. Conte quantas vezes o programa chama `input()` até chegar ali. Lembre que, dentro de um laço, cada volta conta.
3. Conte quantas linhas de entrada o programa recebeu (o campo Entradas aqui no site, ou o arquivo de teste em um corretor).
4. Se faltam entradas, acrescente as linhas. Se sobram `input()`, tire os que não deveriam existir.
5. Se o `input()` está em um laço, confira a condição de parada: ela acontece de verdade com as entradas que você forneceu?
6. Se a quantidade de linhas é desconhecida, leia dentro de um `try` e saia do laço no `except EOFError`.

## Como evitar

- Antes de rodar aqui no site, confira se o campo Entradas tem uma linha para cada `input()`.
- Em exercícios com correção automática, leia o enunciado com atenção ao **formato da entrada**: quantas linhas, e o que vem em cada uma.
- Em laços de leitura, defina com clareza quando parar: uma quantidade conhecida, um valor combinado ou o fim da entrada.

## Para continuar

- [input(): lendo o que o usuário digita](/python/input-lendo-dados/) explica o campo Entradas e mostra este erro acontecendo.
- [Lendo números com input()](/python/input-com-numeros/) trata da conversão do que foi lido.
- Se a entrada existe, mas não é um número válido, o erro é [ValueError](/erros-do-python/valueerror/).
- Para praticar leitura de dados, veja os [exercícios de Python resolvidos](/exercicios-de-python-resolvidos/).
- No [interpretador Python online](/interpretador-python-online/), você pode testar um programa com as entradas que quiser.

:::faq
P: O que significa EOF when reading a line?
R: Significa "fim da entrada ao tentar ler uma linha". O programa chamou input(), mas não havia mais nada para ler: as entradas acabaram antes de o programa terminar de pedir dados.

P: Por que o erro aparece aqui no site e não no meu computador?
R: No terminal do computador, o input() fica esperando você digitar, então a entrada não acaba. Aqui no site, as respostas vêm do campo Entradas, preparado antes da execução. Quando o programa pede mais linhas do que o campo tem, não há o que ler.

P: Meu código está certo e mesmo assim dá EOFError em um corretor automático. O que pode ser?
R: Normalmente é o formato da leitura. Confira se você não está lendo um dado que o enunciado não fornece e se os valores vêm um por linha ou vários na mesma linha, separados por espaço. Vários valores na mesma linha pedem um único input() seguido de split().

P: Posso tratar o EOFError com try e except?
R: Pode, e é a forma usual de ler "até o fim da entrada": coloque o input() dentro do try e saia do laço no except EOFError. Só não use isso para esconder um erro de contagem: se o programa deveria receber três valores, o certo é fornecer os três.
:::fim
