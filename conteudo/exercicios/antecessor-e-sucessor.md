---
titulo: Antecessor e sucessor de um número
descricao: Exercício resolvido de Python com variáveis e números inteiros. Calcule o antecessor e o sucessor de um número e guarde cada resultado em uma variável.
assunto: variaveis-e-tipos
nivel: facil
---

O **antecessor** de um número inteiro é o que vem logo antes dele, e o **sucessor** é o que vem logo depois. O antecessor de 10 é 9, e o sucessor é 11.

O código inicial guarda o número 50 na variável `numero`. Crie as variáveis `antecessor` e `sucessor`, calculadas a partir de `numero`, e mostre os três valores:

```saida
Número: 50
Antecessor: 49
Sucessor: 51
```

:::inicial
```python
numero = 50

# Crie as variáveis antecessor e sucessor

print("Número:", numero)
```
:::dica
O antecessor é o número menos 1. O sucessor é o número mais 1.
:::dica
Guarde cada resultado em uma variável nova, sem mexer na original: `antecessor = numero - 1`.
:::dica
Faltam dois `print()` no fim, no mesmo formato do que já existe: um texto, uma vírgula e o nome da variável.
:::solucao
```python
numero = 50

antecessor = numero - 1
sucessor = numero + 1

print("Número:", numero)
print("Antecessor:", antecessor)
print("Sucessor:", sucessor)
```
Em `antecessor = numero - 1`, o Python lê o valor de `numero`, faz a conta e guarda o 49 em outra variável. A variável `numero` não muda: ela só foi consultada. Por isso o primeiro `print()` continua mostrando 50.

Seria diferente se a linha fosse `numero = numero - 1`. Nesse caso o 50 seria trocado por 49, e a conta do sucessor sairia errada (daria 50). Guardar cada resultado em um nome próprio evita esse tipo de confusão.

Como as contas usam a variável, o programa funciona para qualquer número: troque o 50 por -3 e rode de novo.
:::teste Mostra os três valores
```saida
Número: 50
Antecessor: 49
Sucessor: 51
```
:::teste A variável antecessor vale 49
```chamada
antecessor
```
```esperado
49
```
:::teste A variável sucessor vale 51
```chamada
sucessor
```
```esperado
51
```
:::teste A variável numero continua valendo 50
```chamada
numero
```
```esperado
50
```
