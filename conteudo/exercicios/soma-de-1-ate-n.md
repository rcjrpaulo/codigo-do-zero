---
titulo: Soma dos números de 1 até N
descricao: Exercício resolvido de Python com for, range() e acumulador. Leia um número N e mostre a soma de todos os inteiros de 1 até N, com explicação comentada.
assunto: repeticoes
nivel: facil
---

Faça um programa que leia um número inteiro N (zero ou maior) e mostre a soma de todos os números inteiros de 1 até N.

Mostre o resultado depois do texto `Soma:`.

Exemplo: para a entrada `5`, a conta é 1 + 2 + 3 + 4 + 5, e a saída é:

```saida
Soma: 15
```

Se N for zero, não há nada para somar, e a saída é `Soma: 0`.

:::inicial
```python
n = int(input("Somar de 1 até qual número? "))

```
:::dica
Você precisa de uma variável que guarda a soma "até agora". Ela começa em zero, antes do laço.
:::dica
Use `for numero in range(1, n + 1):` para passar por todos os números de 1 até N. O `+ 1` é necessário porque o `range()` para um antes do segundo valor.
:::dica
Dentro do laço, some o número da vez ao total: `soma = soma + numero`. O `print()` fica fora do laço, sem recuo, para mostrar só o resultado final.
:::solucao
```python
n = int(input("Somar de 1 até qual número? "))

soma = 0  # ainda não somamos nada

for numero in range(1, n + 1):
    soma = soma + numero

print(f"Soma: {soma}")
```
A variável `soma` é um **acumulador**: ela guarda o total parcial e cresce um pouco a cada volta do laço.

Acompanhe com N igual a 5. Antes do laço, `soma` vale 0. Na primeira volta, `numero` vale 1 e `soma` passa a valer 1. Na segunda, `numero` vale 2 e `soma` vai para 3. Depois 6, depois 10 e, na última volta, 15.

Na linha `soma = soma + numero`, o Python calcula primeiro o lado direito, com o valor antigo de `soma`, e só depois guarda o resultado no mesmo nome. Essa linha também pode ser escrita de forma mais curta: `soma += numero`.

Três erros aparecem muito neste exercício:

- Criar `soma = 0` dentro do laço. Assim o total volta para zero a cada volta.
- Escrever `range(1, n)`. O laço para em N menos 1, e o último número fica de fora.
- Deixar o `print()` com recuo, dentro do laço. O programa mostra todas as somas parciais em vez de uma linha só.

Quando N é zero, `range(1, 1)` não entrega nenhum número. O laço não roda nenhuma vez, e `soma` continua valendo 0, que é a resposta certa.

O Python tem uma função pronta para somar uma sequência de números, a `sum()`. Com ela, o laço some. E existe uma fórmula da matemática que chega ao mesmo resultado sem somar número por número:

```python
n = 100

print(sum(range(1, n + 1)))
print(n * (n + 1) // 2)
```

Vale conhecer os atalhos, mas treine primeiro a versão com o laço. O acumulador aparece em quase todo programa: somar preços de um carrinho, pontos de um jogo, notas de uma turma.
:::teste Soma de 1 até 5
```entrada
5
```
```saida
Soma: 15
```
:::teste N igual a 1
```entrada
1
```
```saida
Soma: 1
```
:::teste N igual a 0
```entrada
0
```
```saida
Soma: 0
```
:::teste Soma de 1 até 100
```entrada
100
```
```saida
Soma: 5050
```
