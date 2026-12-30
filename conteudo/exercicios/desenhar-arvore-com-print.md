---
titulo: Desenhar uma árvore com print
descricao: Exercício resolvido de Python para iniciantes. Desenhe uma árvore de asteriscos usando só print() e treine a atenção aos espaços dentro do texto.
assunto: primeiros-passos
nivel: facil
---

Dá para desenhar usando só texto. Faça um programa que mostre esta árvore:

```saida
   *
  ***
 *****
*******
  |||
```

Os espaços no começo de cada linha fazem parte do desenho, e são eles que deixam a copa centralizada:

- a primeira linha tem 3 espaços e 1 asterisco;
- a segunda tem 2 espaços e 3 asteriscos;
- a terceira tem 1 espaço e 5 asteriscos;
- a quarta não tem espaço e tem 7 asteriscos;
- o tronco tem 2 espaços e 3 barras verticais.

:::inicial
```python
# A primeira linha já está pronta. Complete o desenho.
print("   *")
```
:::dica
Cada linha do desenho é um `print()` diferente, com o texto entre aspas. São cinco linhas, então são cinco `print()`.
:::dica
Os espaços ficam **dentro** das aspas, antes dos asteriscos. A segunda linha é `print("  ***")`, com dois espaços depois da primeira aspa.
:::dica
Se o desenho sair torto, conte os espaços de cada linha: 3, 2, 1, 0 e, no tronco, 2.
:::solucao
```python
print("   *")
print("  ***")
print(" *****")
print("*******")
print("  |||")
```
O Python mostra exatamente o que está entre as aspas, incluindo os espaços. A cada linha a copa ganha dois asteriscos (1, 3, 5, 7) e perde um espaço no começo (3, 2, 1, 0), e é isso que centraliza o desenho. O tronco tem 3 barras e 2 espaços para ficar no meio da última linha da copa, que tem 7 caracteres.

Atenção a um detalhe: os espaços ficam dentro das aspas. Um espaço **antes** do `print`, no começo da linha do código, causaria um `IndentationError`.
:::teste A árvore completa
```saida
   *
  ***
 *****
*******
  |||
```
