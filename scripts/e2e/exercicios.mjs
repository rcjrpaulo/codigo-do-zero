// Exercícios extras: correção interrompida, digitação de verdade no editor e exercício que lê arquivo.
import { clicar, confere, definirCodigo, esperarFim, guardado, passo, textoDe } from './apoio.mjs';

export async function conferirExercicios({ page, raiz }) {
  await passo('exercício com laço infinito no Verificar: reprova por tempo, sem travar', async () => {
    await page.goto(`${raiz}/exercicios-de-python-resolvidos/par-ou-impar/`, { waitUntil: 'networkidle0' });
    const S = '[data-exercicio="extra.par-ou-impar"]';
    await page.waitForSelector(`${S} .editor-texto`);
    await definirCodigo(page, S, 'n = int(input())\nwhile True:\n    pass');
    await clicar(page, `${S} .botao-verificar`);
    await page.waitForSelector(`${S} .botao-parar:not([hidden])`);
    await clicar(page, `${S} .botao-parar`);
    await esperarFim(page, S, 8000);
    const p = await guardado(page);
    confere(!p.exercicios['extra.par-ou-impar']?.ok, 'exercício interrompido não pode contar como certo');
  });

  await passo(
    'página de exercício resolvido: digitar de verdade (Tab recua), verificar e marcar como resolvido',
    async () => {
      const S = '[data-exercicio="extra.par-ou-impar"]';
      await definirCodigo(page, S, '');
      await page.focus(`${S} .editor-texto`);
      await page.keyboard.type('n = int(input())\nif n % 2 == 0:\n');
      await page.keyboard.type('print("Par")\n');
      await page.keyboard.press('Backspace');
      await page.keyboard.type('else:\n');
      await page.keyboard.type('print("Ímpar")');
      const digitado = await page.$eval(`${S} .editor-texto`, a => a.value);
      confere(
        digitado === 'n = int(input())\nif n % 2 == 0:\n    print("Par")\nelse:\n    print("Ímpar")',
        `editor com recuo automático: ${JSON.stringify(digitado)}`
      );
      await page.keyboard.press('Tab'); // completa até a próxima coluna múltipla de 4, sem tirar o foco do editor
      confere(
        (await page.$eval(`${S} .editor-texto`, a => a.value)).endsWith('print("Ímpar")  '),
        'Tab deveria completar o recuo até a próxima coluna múltipla de 4'
      );
      confere(
        await page.evaluate(s => document.activeElement === document.querySelector(`${s} .editor-texto`), S),
        'Tab tirou o foco do editor'
      );
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Backspace');
      await clicar(page, `${S} .botao-verificar`);
      await page.waitForFunction(s => document.querySelector(`${s} .resumo-ok`), { timeout: 60000 }, S);
      const p = await guardado(page);
      confere(p.exercicios['extra.par-ou-impar'].ok === true, 'exercício extra não foi salvo');
      await page.goto(`${raiz}/exercicios-de-python-resolvidos/`, { waitUntil: 'networkidle0' });
      await page.waitForSelector('[data-extra="extra.par-ou-impar"].concluida');
    }
  );

  await passo('exercício que lê arquivo: o Rodar já tem o arquivo de um dos testes e avisa o nome', async () => {
    await page.goto(`${raiz}/python/ler-arquivos/`, { waitUntil: 'networkidle0' });
    const S = '[data-exercicio="ler-arquivos.mostrar-o-recado"]';
    await page.waitForSelector(`${S} .editor-texto`);
    confere((await textoDe(page, `${S} .lab-arquivos`)).includes('recado.txt'), 'faltou avisar o nome do arquivo');
    await definirCodigo(page, S, 'with open("recado.txt", encoding="utf-8") as arquivo:\n    print(arquivo.read())');
    await clicar(page, `${S} .botao-rodar`);
    await esperarFim(page, S);
    const saida = await textoDe(page, S);
    confere(saida.includes('Volto às 18h.'), 'o Rodar não achou o arquivo do teste');
    confere(!saida.includes('FileNotFoundError'), 'o Rodar caiu em FileNotFoundError');
  });
}
