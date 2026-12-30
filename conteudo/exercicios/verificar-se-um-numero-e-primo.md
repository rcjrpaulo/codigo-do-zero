---
titulo: Verificar se um número é primo
descricao: Exercício resolvido de Python com for, break e resto da divisão. Leia um número inteiro e descubra se ele é primo, tratando os casos do 0, do 1 e do 2.
assunto: repeticoes
nivel: dificil
---

Um número primo é um inteiro maior que 1 que só pode ser dividido, sem sobrar resto, por 1 e por ele mesmo. Os primeiros primos são 2, 3, 5, 7, 11 e 13.

O número 9 não é primo, porque também pode ser dividido por 3. Os números 0 e 1 não são primos.

Faça um programa que leia um número inteiro (zero ou maior) e mostre `Primo` ou `Não é primo`.

Exemplo: para a entrada `7`, a saída é:

```saida
Primo
```

Para a entrada `9`, a saída é:

```saida
Não é primo
```

:::inicial
```python
numero = int(input("Digite um número inteiro: "))

```
:::dica
A ideia é procurar um divisor "intruso": algum número entre 2 e o número menos 1 que divida sem deixar resto. Se existir pelo menos um, o número não é primo.
:::dica
Para testar todos os candidatos, use `for divisor in range(2, numero):`. O teste de cada um é `numero % divisor == 0`.
:::dica
Guarde a resposta em uma variável: comece com `eh_primo = numero > 1` (assim 0 e 1 já ficam de fora). Dentro do laço, se achar um divisor, troque para `False` e pare com `break`. Só depois do laço, use um `if` para mostrar a resposta.
:::solucao
```python
numero = int(input("Digite um número inteiro: "))

# 0 e 1 não são primos; os outros são "primos até que se prove o contrário"
eh_primo = numero > 1

for divisor in range(2, numero):
    if numero % divisor == 0:
        eh_primo = False  # achou um divisor: não é primo
        break             # não precisa testar os outros

if eh_primo:
    print("Primo")
else:
    print("Não é primo")
```
O programa faz uma investigação. Ele parte do palpite de que o número é primo e tenta derrubar esse palpite, procurando um divisor entre 2 e o número menos 1.

A variável `eh_primo` guarda `True` ou `False`. A comparação `numero > 1` já resolve os casos especiais: para 0 e 1 ela dá `False`, e para os demais dá `True`.

O `for` testa os candidatos um por um. O operador `%` calcula o resto da divisão: resto zero quer dizer que a divisão é exata. Quando isso acontece, o palpite cai. A variável vira `False`, e o `break` encerra o laço na hora, porque um divisor já basta.

Acompanhe com 9. O laço testa o 2: o resto de 9 por 2 é 1, então segue. Testa o 3: o resto é 0. A variável vira `False` e o laço para. Com 7, nenhum número de 2 a 6 divide sem resto, o laço termina sozinho e a variável continua `True`.

O 2 merece atenção: `range(2, 2)` não entrega nenhum número. O laço não roda, e o 2 fica como primo, que é o certo.

Dois erros comuns que esta solução evita:

- Colocar o `print()` dentro do laço. O programa mostraria uma resposta para cada divisor testado. A resposta só pode sair depois que o laço termina.
- Usar `else` dentro do laço para mostrar `Primo` logo no primeiro teste. Com 9, o programa diria "Primo" ao ver que o 2 não divide, antes de chegar ao 3.

Dá para deixar a busca mais rápida. Se um número tem um divisor grande, ele também tem um pequeno fazendo par com ele: 36 é 4 × 9, e também 6 × 6. Por isso basta testar enquanto o divisor vezes ele mesmo não passar do número:

```python
numero = 97

eh_primo = numero > 1
divisor = 2

while divisor * divisor <= numero:
    if numero % divisor == 0:
        eh_primo = False
        break
    divisor = divisor + 1

print(eh_primo)
```

Para 97, essa versão testa só os divisores de 2 a 9, em vez de 2 a 96. Em números pequenos não faz diferença. Em números com muitos dígitos, faz muita.
:::teste 7 é primo
```entrada
7
```
```saida
Primo
```
:::teste 12 não é primo
```entrada
12
```
```saida
Não é primo
```
:::teste 1 não é primo
```entrada
1
```
```saida
Não é primo
```
:::teste 2 é o menor primo
```entrada
2
```
```saida
Primo
```
:::teste 49 só divide por 7
```entrada
49
```
```saida
Não é primo
```
