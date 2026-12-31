// O que fica guardado no aparelho: rascunho, exportar, importar (inclusive arquivo malicioso) e apagar.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOWNLOADS, LIVRE, TMP, clicar, confere, definirCodigo, espera, guardado, passo, textoDe } from './apoio.mjs';

export async function conferirDados({ page, raiz }) {
  await passo('rascunho do interpretador fica guardado e volta depois de recarregar', async () => {
    await page.goto(`${raiz}/interpretador-python-online/`, { waitUntil: 'networkidle0' });
    await page.waitForSelector(`${LIVRE} .editor-texto`);
    await definirCodigo(page, LIVRE, 'meu_rascunho = "<b>não é html</b>"\nprint(meu_rascunho)');
    await page.reload({ waitUntil: 'networkidle0' });
    await page.waitForSelector(`${LIVRE} .editor-texto`);
    confere(
      (await page.$eval(`${LIVRE} .editor-texto`, a => a.value)).startsWith('meu_rascunho = "<b>não é html</b>"'),
      'rascunho perdido'
    );
    confere((await page.$$(`${LIVRE} b`)).length === 0, 'rascunho virou HTML');
  });

  let exportado = null;
  await passo('exportar progresso: baixa um arquivo JSON só com progresso e rascunhos', async () => {
    await page.goto(`${raiz}/progresso/`, { waitUntil: 'networkidle0' });
    await clicar(page, '[data-exportar]');
    let arquivo = null;
    for (let i = 0; i < 50 && !arquivo; i += 1) {
      await espera(100);
      arquivo = readdirSync(DOWNLOADS).find(f => /^codigo-do-zero-progresso-\d{4}-\d{2}-\d{2}\.json$/.test(f));
    }
    confere(arquivo, 'o arquivo exportado não apareceu');
    exportado = join(DOWNLOADS, arquivo);
    const dados = JSON.parse(readFileSync(exportado, 'utf8'));
    confere(dados.app === 'codigo-do-zero', 'campo app ausente');
    confere(
      JSON.stringify(Object.keys(dados).sort()) === '["app","exportadoEm","progresso","rascunhos"]',
      `chaves do arquivo: ${Object.keys(dados)}`
    );
    confere(dados.progresso.exercicios['seu-primeiro-programa.ola-mundo'].ok === true, 'progresso não está no arquivo');
  });

  await passo('importar arquivo malicioso ou inválido: recusado ou limpo, sem executar nada', async () => {
    const entrada = await page.$('[data-importar]');
    const casos = {
      'nao-e-json.json': ['<script>window.__xss=4</script>', /recusada/],
      'outro-site.json': [JSON.stringify({ app: 'outro', progresso: { v: 1 } }), /recusada/],
      'versao.json': [JSON.stringify({ app: 'codigo-do-zero', progresso: { v: 99 } }), /recusada/],
      'gigante.json': [`{"app":"codigo-do-zero","progresso":{"v":1},"x":"${'A'.repeat(400000)}"}`, /recusada/],
      'hostil.json': [
        '{"app":"codigo-do-zero","progresso":{"v":1,"__proto__":{"poluido":1},"exercicios":{"<img src=x onerror=window.__xss=5>":{"ok":true,"t":1},"__proto__":{"ok":true,"t":1},"constructor.prototype":{"ok":true,"t":1},"aula-x.um":{"ok":true,"t":"<svg onload=window.__xss=6>","em":"javascript:alert(1)"}},"quizzes":{"<script>":"2026-12-30"},"dias":["<img src=x onerror=window.__xss=7>"],"ultima":"javascript:window.__xss=8"},"rascunhos":{"__proto__":"x","<img>":"y"}}',
        /Importação concluída: 1 exercício no arquivo\. \d+ itens inválidos foram ignorados/,
      ],
    };
    for (const [nome, [conteudo, esperado]] of Object.entries(casos)) {
      const caminho = join(TMP, nome);
      writeFileSync(caminho, conteudo);
      await page.$eval('[data-status-arquivo]', s => {
        s.textContent = '';
      });
      await entrada.uploadFile(caminho);
      await page.waitForFunction(() => document.querySelector('[data-status-arquivo]').textContent !== '', {
        timeout: 5000,
      });
      const status = await textoDe(page, '[data-status-arquivo]');
      confere(esperado.test(status), `${nome}: status "${status}"`);
    }
    const d = await page.evaluate(() => ({
      xss: window.__xss,
      poluido: {}.poluido,
      imgs: document.querySelectorAll('main img, main svg, main script:not([type])').length,
      chaves: Object.keys(JSON.parse(localStorage.getItem('cdz:progresso')).exercicios).sort(),
      todas: Object.keys(localStorage),
    }));
    confere(d.xss === undefined, `código injetado rodou (window.__xss = ${d.xss})`);
    confere(d.poluido === undefined, 'protótipo poluído');
    confere(d.imgs === 0, 'HTML injetado na página de progresso');
    confere(
      JSON.stringify(d.chaves) === '["aula-x.um","extra.par-ou-impar","seu-primeiro-programa.ola-mundo"]',
      `exercícios guardados: ${d.chaves}`
    );
    confere(
      d.todas.every(k => k.startsWith('cdz:')),
      `chave fora do prefixo: ${d.todas}`
    );
  });

  await passo('certificado bloqueado enquanto o curso não está completo', async () => {
    await page.goto(`${raiz}/certificado/`, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() =>
      /Você concluiu \d+ de \d+ aulas/.test(document.querySelector('[data-cert="estado"]').textContent)
    );
    confere(await page.$eval('[data-cert="form"]', f => f.hidden), 'formulário do certificado visível antes da hora');
  });

  await passo('apagar meus dados: remove só as chaves deste site (prefixo cdz:)', async () => {
    await page.goto(`${raiz}/privacidade/`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => {
      localStorage.setItem('outro-site:carrinho', '3 itens');
      localStorage.setItem('tema', 'escuro');
    });
    const antes = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('cdz:')).length);
    confere(antes >= 3, `esperava chaves do site antes de apagar, havia ${antes}`);
    await clicar(page, '[data-apagar]');
    await page.waitForSelector('[data-confirmar]:not([hidden])');
    await clicar(page, '[data-apagar-sim]');
    await page.waitForFunction(() => /foi apagado/.test(document.querySelector('[data-apagar-status]').textContent));
    const depois = await page.evaluate(() => Object.keys(localStorage).sort());
    confere(JSON.stringify(depois) === '["outro-site:carrinho","tema"]', `chaves depois de apagar: ${depois}`);
    await page.evaluate(() => {
      localStorage.removeItem('outro-site:carrinho');
      localStorage.removeItem('tema');
    });
    await page.goto(`${raiz}/python/`, { waitUntil: 'networkidle0' });
    confere(
      (await page.$$('[data-aula].iniciada, [data-aula].concluida')).length === 0,
      'o mapa ainda mostra progresso depois de apagar'
    );
  });

  await passo('importar o arquivo exportado devolve o progresso', async () => {
    await page.goto(`${raiz}/progresso/`, { waitUntil: 'networkidle0' });
    const entrada = await page.$('[data-importar]');
    await entrada.uploadFile(exportado);
    await page.waitForFunction(() =>
      /Importação concluída/.test(document.querySelector('[data-status-arquivo]').textContent)
    );
    await page.waitForFunction(() => /^1\//.test(document.querySelector('[data-p="exercicios"]').textContent));
    const p = await guardado(page);
    confere(
      p.exercicios['seu-primeiro-programa.ola-mundo'].ok && p.exercicios['extra.par-ou-impar'].ok,
      'progresso importado incompleto'
    );
    confere(/Você resolveu 1 de/.test(await textoDe(page, '[data-p="extras"]')), 'extras resolvidos não aparecem');
  });
}
