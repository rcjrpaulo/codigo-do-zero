---
title: "SyntaxError no Python: o que é e como resolver"
description: "Entenda o SyntaxError do Python: parêntese ou aspas sem fechar, dois-pontos faltando, = no lugar de == e outras causas, com exemplos para rodar e consertar."
error: SyntaxError
summary: "O código foi escrito fora das regras da linguagem: faltou fechar aspas ou parênteses, faltou dois-pontos ou sobrou um símbolo."
order: 1
---

## O que é o SyntaxError

`SyntaxError` quer dizer **erro de sintaxe**. A sintaxe é a gramática da linguagem: as regras de como o código precisa ser escrito. Quando uma linha foge dessas regras, o Python não consegue nem começar a entender o programa.

É o erro mais comum de quem está começando, e quase sempre é coisa pequena: um parêntese, uma aspa, um dois-pontos.

Um detalhe importante: o Python confere a escrita do programa **inteiro** antes de rodar a primeira linha. Por isso, quando existe um `SyntaxError`, nada é executado, nem as linhas que estão certas.

## Como é a mensagem

A mensagem mostra a linha, um sinal `^` apontando para o trecho suspeito e, na última linha, o motivo em inglês:

```
  File "programa.py", line 1
    print("Oi"
         ^
SyntaxError: '(' was never closed
```

Aqui, `'(' was never closed` significa "o parêntese nunca foi fechado". Outras mensagens comuns:

| Mensagem em inglês | Tradução |
|---|---|
| `'(' was never closed` | um parêntese foi aberto e não foi fechado |
| `unterminated string literal` | um texto começou com aspas e não terminou |
| `expected ':'` | era esperado um dois-pontos |
| `invalid syntax` | sintaxe inválida (o Python não entendeu a linha) |
| `Perhaps you forgot a comma?` | talvez você tenha esquecido uma vírgula |
| `unmatched ')'` | sobrou um parêntese fechando |

## Causas mais comuns

### 1. Parêntese, colchete ou aspas sem fechar

Tudo o que abre precisa fechar. Rode o exemplo:

```python error=SyntaxError
print("Total da compra:", (12 + 8) * 2
```

Foram abertos dois parênteses e fechado só um. O conserto é fechar o que faltou:

```python
print("Total da compra:", (12 + 8) * 2)
```

Com aspas acontece a mesma coisa. A mensagem muda para `unterminated string literal`, que quer dizer "texto sem terminar":

```python error=SyntaxError
print("Bom dia)
```

```python
print("Bom dia")
```

> [!tip] Quando falta fechar um parêntese, o Python às vezes só percebe na linha seguinte. Se a linha indicada parece certa, olhe a linha de cima.

### 2. Faltou o dois-pontos

Linhas que começam com `if`, `elif`, `else`, `for`, `while` e `def` terminam com dois-pontos. Sem ele, a mensagem é `expected ':'`.

```python error=SyntaxError
idade = 20
if idade >= 18
    print("Pode tirar a carteira de motorista")
```

```python
idade = 20
if idade >= 18:
    print("Pode tirar a carteira de motorista")
```

### 3. Um sinal de igual onde deveriam ser dois

Um `=` guarda um valor em uma variável. Para perguntar "é igual?", o Python usa `==`. Trocar um pelo outro dentro de um `if` dá `SyntaxError`, e a própria mensagem sugere a correção (`Maybe you meant '=='`, "talvez você quisesse dizer `==`").

```python error=SyntaxError
senha = "abacaxi"
if senha = "abacaxi":
    print("Acesso liberado")
```

```python
senha = "abacaxi"
if senha == "abacaxi":
    print("Acesso liberado")
```

### 4. Faltou uma vírgula (ou as aspas)

Quando duas coisas aparecem seguidas sem nada entre elas, o Python não sabe o que fazer. A mensagem costuma terminar com `Perhaps you forgot a comma?`.

```python error=SyntaxError
print("Preço do café:" 6)
```

```python
print("Preço do café:", 6)
```

O mesmo erro aparece quando um texto fica sem aspas, como em `print(Bom dia)`: o Python lê duas palavras soltas, uma depois da outra.

### 5. Nome que o Python não aceita

Nome de variável não pode ter espaço, não pode começar com número e não pode ser uma palavra reservada da linguagem (`class`, `for`, `if`, `while` e outras).

```python error=SyntaxError
1a_nota = 8
print(1a_nota)
```

```python
nota_1 = 8
print(nota_1)
```

### 6. Código copiado com símbolos diferentes

Texto copiado de mensagens de celular, de PDF ou de editores de texto pode trazer aspas curvas (“ ”) no lugar das aspas retas. Para o Python, são caracteres desconhecidos, e a mensagem é `invalid character`.

```python error=SyntaxError
print(“Olá”)
```

```python
print("Olá")
```

Outro caso de código copiado: exemplos muito antigos, de Python 2, usam `print "Olá"` sem parênteses. No Python atual, `print` é uma função e precisa deles.

## Como resolver, passo a passo

1. Leia a última linha da mensagem. Ela diz o que o Python esperava encontrar.
2. Vá até a linha indicada (`line 3`, por exemplo) e olhe onde o sinal `^` está apontando.
3. Não achou nada errado ali? Olhe a linha de cima. Parêntese ou colchete aberto costuma ser cobrado na linha seguinte.
4. Conte os pares: cada `(` com seu `)`, cada `[` com seu `]`, cada aspa de abertura com a de fechamento.
5. Confira o fim das linhas com `if`, `else`, `for`, `while` e `def`: tem dois-pontos?
6. Conserte **uma coisa** e rode de novo. Se aparecer outro erro em outra linha, é progresso: o primeiro foi resolvido.

## Como evitar

- Ao abrir parêntese, colchete ou aspas, feche logo em seguida e só depois escreva o que vai dentro.
- Rode o programa com frequência, a cada duas ou três linhas novas. Assim você sabe onde o erro entrou.
- Digite os exemplos em vez de copiar e colar de outros lugares.
- Use um editor que colore o código. Quando um texto fica sem fechar, as cores das linhas seguintes mudam e o erro salta aos olhos.

## Para continuar

- A aula [Erros são normais](/python/erros-sao-normais/) ensina a ler qualquer mensagem de erro, com exercícios de consertar código.
- As regras de escrita aparecem aos poucos em [Seu primeiro programa em Python](/python/seu-primeiro-programa/) e em [if: a primeira decisão do programa](/python/if-primeira-decisao/).
- Se o problema for o recuo no começo da linha, veja [IndentationError](/erros-do-python/indentationerror/).
- Se a escrita está certa, mas o Python não reconhece uma palavra, veja [NameError](/erros-do-python/nameerror/).
- Para testar uma linha isolada, use o [interpretador Python online](/interpretador-python-online/).

:::faq
Q: Por que nenhuma linha do meu programa rodou, nem as que estavam certas?
A: Porque o Python confere a escrita do programa inteiro antes de executar. Se existir um erro de sintaxe em qualquer linha, ele para antes de começar. Os outros erros (como NameError e ZeroDivisionError) só aparecem com o programa já rodando.

Q: A mensagem aponta para uma linha que está certa. E agora?
A: Olhe a linha anterior. O caso mais comum é um parêntese, colchete ou chave que foi aberto e não foi fechado: o Python só percebe o problema quando chega na linha seguinte.

Q: O que significa invalid syntax sem mais nenhuma explicação?
A: É a mensagem genérica: o Python não entendeu a linha e não conseguiu adivinhar o motivo. Procure palavras do Python escritas errado (esle no lugar de else), nomes de variável com espaço, símbolos sobrando e vírgulas ou aspas faltando.

Q: Corrigi o erro e apareceu outro SyntaxError. Fiz algo errado?
A: Não. O Python mostra um erro de sintaxe por vez, sempre o primeiro que encontra. Conserte um, rode de novo e repita até o programa rodar.
:::end
