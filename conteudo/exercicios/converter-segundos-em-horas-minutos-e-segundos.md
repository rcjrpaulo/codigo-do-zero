---
titulo: Converter segundos em horas, minutos e segundos
descricao: Exercício resolvido de Python com divisão inteira e resto. Transforme 7384 segundos em horas, minutos e segundos usando os operadores // e %.
assunto: primeiros-passos
nivel: dificil
---

Um filme dura 7384 segundos. Ninguém fala assim: o normal é dizer quantas horas, minutos e segundos ele tem.

Faça o Python calcular e mostrar a duração do filme neste formato:

```saida
Horas: 2
Minutos: 3
Segundos: 4
```

Lembre que uma hora tem 3600 segundos e um minuto tem 60 segundos. Os três números devem ser calculados pelo Python, a partir do 7384.

:::inicial
```python
# Uma hora tem 3600 segundos e um minuto tem 60 segundos
print("Horas:", 7384 // 3600)
```
:::dica
A divisão inteira `//` responde "quantas cabem inteiras", e o resto `%` responde "quanto sobra". As horas são quantas vezes 3600 cabe em 7384.
:::dica
Para os minutos, primeiro descubra quantos segundos sobraram depois de tirar as horas: `7384 % 3600`. Depois veja quantos minutos inteiros cabem nessa sobra, dividindo por 60 com `//`.
:::dica
Os segundos finais são o que sobra quando você divide tudo por 60: `7384 % 60`.
:::solucao
```python
print("Horas:", 7384 // 3600)
print("Minutos:", 7384 % 3600 // 60)
print("Segundos:", 7384 % 60)
```
Horas: `7384 // 3600` dá 2, porque duas horas são 7200 segundos e a terceira já não cabe.

Minutos: `7384 % 3600` é o que sobra depois de tirar as horas inteiras, 184 segundos. Dividindo essa sobra por 60 com `//`, cabem 3 minutos. Os operadores `%` e `//` têm a mesma prioridade, e o Python resolve da esquerda para a direita, então a conta sai na ordem certa sem parênteses. Se preferir deixar mais claro, escreva `(7384 % 3600) // 60`.

Segundos: `7384 % 60` dá 4, o que sobra depois de formar todos os minutos inteiros.

Para conferir: 2 horas (7200) mais 3 minutos (180) mais 4 segundos dá 7384.
:::teste Duração do filme
```saida
Horas: 2
Minutos: 3
Segundos: 4
```
