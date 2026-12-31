# Conteúdo

O formato completo está no `README.md` ("Formato do conteúdo"): leia inteiro antes de escrever uma aula. `npm run validar` roda
tudo no Pyodide, e o build para se houver erro de formato.

## Regras que o validador cobra

- A solução de referência passa em todos os testes, e o código inicial **não** passa (senão o teste não testa nada).
- Exemplo `python` roda sem erro; exemplo `python erro=NameError` dá exatamente esse erro.
- Cada exercício tem ao menos duas dicas, solução com explicação e um teste que confere alguma coisa.

## Cuidados que ele não pega

- **Não mude o id de exercício nem o nome de arquivo publicados**: o progresso guardado e a URL dependem deles.
- Mudar o enunciado ou os testes de um exercício já resolvido não tira o "Resolvido" de ninguém.
- Só use o que já foi ensinado até aquela aula. A ordem está em `conteudo/cursos/python/curso.json`.
- Sorteio e conjuntos (`set`) dão saída diferente a cada build. Use só quando esse for o assunto.
- A soma dos `minutos` das aulas aparece no certificado: estimativa honesta.

## Textos

- Público iniciante, no celular: frase curta, uma ideia por parágrafo, "você", exemplo do dia a dia do Brasil.
- Sem promessa de emprego, salário ou prazo. O certificado é de curso livre, sem vínculo com o MEC, e as páginas dizem isso.
- Textos das páginas fixas ficam em `scripts/paginas/`. Título e descrição não se repetem (o build para).
- Mudou o que o site guarda ou carrega: atualize a Política de Privacidade em `scripts/paginas/legais.mjs`.
