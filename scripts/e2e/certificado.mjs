// O certificado: liberado com o curso completo, gerado no navegador e sem nenhum dado na URL.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TMP, clicar, confere, passo, textoDe } from './apoio.mjs';

export async function conferirCertificado({ page, raiz, registro }) {
  await passo(
    'certificado: liberado com o curso completo, gerado no navegador, nome tratado como texto, nada na URL',
    async () => {
      await page.goto(`${raiz}/certificado/`, { waitUntil: 'networkidle0' });
      // Monta um progresso completo a partir do mapa do curso (como se o aluno tivesse resolvido tudo).
      await page.evaluate(async () => {
        const mapa = await (await fetch(`${document.documentElement.dataset.ativos}dados/curso.json`)).json();
        const exercicios = {};
        for (const m of mapa.modulos)
          for (const a of m.aulas)
            if (a.publicada) for (const id of a.exercicios) exercicios[id] = { ok: true, t: 1, em: '2026-12-29' };
        localStorage.setItem(
          'cdz:progresso',
          JSON.stringify({ v: 1, exercicios, quizzes: {}, dias: ['2026-12-28', '2026-12-29'], ultima: null })
        );
      });
      await page.reload({ waitUntil: 'networkidle0' });
      await page.waitForSelector('[data-cert="form"]:not([hidden])');
      await page.type('#cert-nome', '<img src=x onerror=window.__xss=9> Maria   da Silva');
      registro.todas.length = 0;
      await clicar(page, '[data-cert="form"] button[type="submit"]');
      await page.waitForSelector('[data-cert="resultado"]:not([hidden])');
      const d = await page.evaluate(() => {
        const img = document.querySelector('[data-cert="imagem"]');
        return {
          src: img.src.slice(0, 22),
          tamanho: img.src.length,
          alt: img.alt,
          largura: img.naturalWidth,
          url: location.href,
          xss: window.__xss,
          nome: localStorage.getItem('cdz:nome'),
          imgs: document.querySelectorAll('main img').length,
        };
      });
      confere(
        d.src === 'data:image/png;base64,' && d.tamanho > 20000,
        `imagem do certificado: ${d.src} (${d.tamanho})`
      );
      // Guarda o certificado e uma captura da página em test/.tmp/e2e/ para conferência visual.
      writeFileSync(
        join(TMP, 'certificado.png'),
        Buffer.from((await page.$eval('[data-cert="imagem"]', i => i.src)).split(',')[1], 'base64')
      );
      await page.screenshot({ path: join(TMP, 'pagina-certificado.png') });
      confere(d.nome === 'img src=x onerror=window.__xss=9 Maria da Silva', `nome guardado: ${d.nome}`);
      confere(
        d.alt.includes('Maria da Silva') && /horas/.test(d.alt) && /sem vínculo com o MEC/.test(d.alt),
        `alt: ${d.alt}`
      );
      confere(d.xss === undefined && d.imgs === 1, 'o nome digitado virou HTML');
      confere(d.url === `${raiz}/certificado/`, `a URL mudou: ${d.url}`);
      confere(registro.todas.length === 0, `gerar o certificado fez requisições: ${registro.todas}`);
      const texto = await textoDe(page, 'main');
      for (const trecho of [
        'curso livre',
        'emitido pelo próprio',
        'vínculo com o MEC',
        'não tem verificação por servidor',
        'estimativa',
      ])
        confere(texto.includes(trecho), `faltou o aviso "${trecho}" na página do certificado`);
      const compartilhar = await page.$eval('[data-pagina-certificado]', e => e.dataset.urlCurso);
      confere(/\/python\/$/.test(compartilhar) && !/[?#]/.test(compartilhar), `link de compartilhar: ${compartilhar}`);
      // O Chrome sem interface segura o segundo download automático da mesma página; por isso aqui o teste
      // observa o que o botão entrega (nome do arquivo e conteúdo), em vez de esperar o arquivo no disco.
      await page.evaluate(() => {
        window.__baixado = null;
        const criar = URL.createObjectURL.bind(URL);
        URL.createObjectURL = blob => {
          window.__blob = blob;
          return criar(blob);
        };
        HTMLAnchorElement.prototype.click = function clique() {
          window.__baixado = { nome: this.download, href: this.href.slice(0, 5) };
        };
      });
      await clicar(page, '[data-cert="baixar"]');
      const b = await page.evaluate(async () => {
        const bytes = new Uint8Array(await window.__blob.arrayBuffer());
        return {
          ...window.__baixado,
          tipo: window.__blob.type,
          tamanho: bytes.length,
          assinatura: String.fromCharCode(...bytes.slice(1, 4)),
        };
      });
      confere(
        b.nome === 'certificado-python-do-zero.png' && b.href === 'blob:',
        `download do certificado: ${JSON.stringify(b)}`
      );
      confere(
        b.tipo === 'image/png' && b.assinatura === 'PNG' && b.tamanho > 20000,
        `conteúdo do certificado: ${JSON.stringify(b)}`
      );
    }
  );
}
