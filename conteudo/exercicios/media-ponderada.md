---
titulo: Média ponderada de três notas
descricao: Exercício resolvido de Python com variáveis e float. Calcule a média ponderada de três notas com pesos diferentes e use parênteses na ordem certa.
assunto: variaveis-e-tipos
nivel: medio
---

Em uma **média ponderada**, cada nota tem um peso. Nota com peso 2 vale o dobro de uma nota com peso 1. A conta é:

1. multiplique cada nota pelo seu peso;
2. some os resultados;
3. divida pela **soma dos pesos**.

Um aluno tirou 6.0 na primeira prova (peso 1), 8.0 na segunda prova (peso 1) e 7.5 na prova final (peso 2). As notas já estão no código inicial.

Guarde a média ponderada em uma variável chamada `media` e mostre:

```saida
Média ponderada: 7.25
```

:::inicial
```python
prova_1 = 6.0
prova_2 = 8.0
prova_final = 7.5

# Calcule a média ponderada e guarde na variável media

```
:::dica
Como os pesos são 1, 1 e 2, a soma das notas com peso é `prova_1 * 1 + prova_2 * 1 + prova_final * 2`. A soma dos pesos é 4.
:::dica
A divisão tem prioridade sobre a soma. Para dividir a soma **inteira** por 4, ela precisa estar entre parênteses.
:::dica
A linha fica `media = (prova_1 * 1 + prova_2 * 1 + prova_final * 2) / 4`. Depois, `print("Média ponderada:", media)`.
:::solucao
```python
prova_1 = 6.0
prova_2 = 8.0
prova_final = 7.5

media = (prova_1 * 1 + prova_2 * 1 + prova_final * 2) / 4

print("Média ponderada:", media)
```
Dentro dos parênteses, o Python faz primeiro as multiplicações (6.0, 8.0 e 15.0) e depois as somas, chegando a 29.0. Só então divide por 4, a soma dos pesos (1 + 1 + 2), e guarda 7.25 em `media`.

Dois enganos comuns neste exercício:

- Esquecer os parênteses. Sem eles, só a última parcela seria dividida por 4, e o resultado seria 17.75, uma nota impossível.
- Dividir por 3, a quantidade de notas. Na média ponderada, o divisor é a soma dos pesos.

Multiplicar por 1 não muda a nota, então `prova_1 + prova_2 + prova_final * 2` daria o mesmo resultado. Escrever os pesos deixa a conta mais fácil de conferir.

Compare com a média simples das mesmas notas, que seria perto de 7.17. A ponderada ficou mais alta porque a melhor parte do aluno pesou mais: a prova final vale o dobro.
:::teste Mostra a média ponderada
```saida
Média ponderada: 7.25
```
:::teste A variável media vale 7.25
```chamada
media
```
```esperado
7.25
```
