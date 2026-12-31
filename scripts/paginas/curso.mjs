// O curso: mapa com todos os módulos e uma página por aula publicada.
import { esc } from '../../src/js/nucleo/escape.js';
import { publicada } from './comum.mjs';

function paginaDoMapa({ m, curso, publicadas, aulasEmOrdem, numeros }) {
  const { url, abs } = m;
  const totalExerciciosAula = numeros.exerciciosDeAula;
  const horasCurso = Math.max(1, Math.floor(publicadas.reduce((n, a) => n + a.meta.minutos, 0) / 60));
  return {
    caminho: '/python/',
    titulo: 'Python do Zero: curso de Python grátis para iniciantes',
    descricao:
      `Curso de Python grátis em português, do zero. ${publicadas.length} aulas com ${totalExerciciosAula} exercícios corrigidos na hora, direto no navegador. Sem cadastro e com certificado.`.slice(
        0,
        170
      ),
    migalhas: [['/python/', 'Python do Zero']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: curso.titulo,
        description: curso.descricao,
        url: abs('/python/'),
        inLanguage: 'pt-BR',
        provider: m.organizacao,
        isAccessibleForFree: true,
        educationalLevel: 'Iniciante',
        teaches: 'Lógica de programação e fundamentos da linguagem Python',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL', category: 'Free' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${horasCurso}H` },
        syllabusSections: curso.modulos
          .filter(mod => mod.aulas.some(publicada))
          .map(mod => ({ '@type': 'Syllabus', name: mod.titulo, description: mod.descricao })),
      },
    ],
    corpo: () => `<div data-pagina-mapa>
<header class="curso-topo">
<p class="sobretitulo"># curso gratuito</p>
<h1>Python do Zero</h1>
<p class="lide">${esc(curso.descricao)}</p>
<ul class="aula-meta"><li>${publicadas.length} aulas publicadas</li><li>${totalExerciciosAula} exercícios</li><li>cerca de ${horasCurso} horas</li><li>grátis, sem cadastro</li></ul>
<div class="painel-mapa">
<label class="barra-rotulo" for="barra-mapa">Seu progresso <span data-mapa="percentual"></span></label>
<progress id="barra-mapa" class="barra" max="100" value="0" data-mapa="barra">0%</progress>
<p class="status" data-mapa="frase">Seu progresso fica guardado neste aparelho, sem cadastro.</p>
<p class="linha-botoes"><a class="botao botao-principal" href="${esc(url(`/python/${publicadas[0].slug}/`))}" data-mapa="continuar">Começar pela primeira aula</a> <a class="botao botao-leve" href="${esc(url('/progresso/'))}">Meu progresso</a></p>
</div>
</header>
${curso.modulos
  .map((mod, im) => {
    const temPublicada = mod.aulas.some(publicada);
    return `<section class="modulo${temPublicada ? '' : ' modulo-em-breve'}" id="modulo-${esc(mod.id)}" aria-labelledby="titulo-${esc(mod.id)}">
<p class="modulo-num">módulo[${im + 1}]</p>
<h2 id="titulo-${esc(mod.id)}">${esc(mod.titulo)}</h2>
<p>${esc(mod.descricao)}</p>
<ol class="lista-aulas">
${mod.aulas
  .map(a => {
    const n = aulasEmOrdem.indexOf(a) + 1;
    if (!publicada(a))
      return `<li class="aula-item em-breve"><span class="aula-n" aria-hidden="true">${String(n).padStart(2, '0')}</span><span class="aula-titulo">${esc(a.meta.titulo)}</span><span class="aula-info">em breve</span></li>`;
    return `<li class="aula-item" data-aula="${esc(a.slug)}"><span class="aula-n" aria-hidden="true">${String(n).padStart(2, '0')}</span><a class="aula-titulo" href="${esc(url(`/python/${a.slug}/`))}">${esc(a.meta.titulo)}</a><span class="aula-info">${a.meta.minutos} min · ${a.exercicios.length} exercícios</span><span class="aula-estado" data-estado></span></li>`;
  })
  .join('\n')}
</ol>
</section>`;
  })
  .join('\n')}
<section class="faixa" aria-labelledby="depois">
<h2 id="depois">Ao terminar</h2>
<p>Quando você concluir todas as aulas publicadas, poderá gerar o <a href="${esc(url('/certificado/'))}">certificado de conclusão</a> (curso livre, sem vínculo com o MEC). Para treinar mais, veja os <a href="${esc(url('/exercicios-de-python-resolvidos/'))}">exercícios de Python resolvidos</a>.</p>
</section>
</div>`,
  };
}

function paginaDaAula({ m, curso, publicadas, aulasEmOrdem }, aula) {
  const { url, abs } = m;
  const i = publicadas.indexOf(aula);
  const n = aulasEmOrdem.indexOf(aula) + 1;
  const im = curso.modulos.findIndex(mod => mod.id === aula.modulo.id) + 1;
  const anterior = publicadas[i - 1];
  const proxima = publicadas[i + 1];
  const caminho = `/python/${aula.slug}/`;
  return {
    caminho,
    titulo: aula.meta.titulo,
    tituloCompleto: `${aula.meta.titulo} | Python do Zero`,
    descricao: aula.meta.descricao,
    tipoOg: 'article',
    migalhas: [
      ['/python/', 'Python do Zero'],
      [caminho, aula.meta.titulo],
    ],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: aula.meta.titulo,
        description: aula.meta.descricao,
        url: abs(caminho),
        inLanguage: 'pt-BR',
        learningResourceType: 'Aula com exercícios',
        educationalLevel: 'Iniciante',
        isAccessibleForFree: true,
        timeRequired: `PT${aula.meta.minutos}M`,
        teaches: aula.meta.objetivos,
        isPartOf: { '@type': 'Course', name: curso.titulo, url: abs('/python/') },
        position: n,
        author: m.organizacao,
        publisher: m.organizacao,
      },
    ],
    corpo: () => {
      const { html } = m.corpoDoDocumento(aula, { tituloExercicios: 'Exercícios' });
      return `<article class="aula" data-aula="${esc(aula.slug)}">
<header class="aula-topo">
<p class="sobretitulo">módulo[${im}] ${esc(aula.modulo.titulo)} · aula ${n}</p>
<h1>${esc(aula.meta.titulo)}</h1>
<p class="lide">${esc(aula.meta.descricao)}</p>
<ul class="aula-meta"><li>cerca de ${aula.meta.minutos} min</li><li>${aula.exercicios.length} exercícios</li><li>${aula.quiz.perguntas.length} perguntas de quiz</li><li class="aula-concluida" data-aula-estado hidden>aula concluída</li></ul>
<div class="objetivos"><h2 id="objetivos">Nesta aula você vai</h2><ul>${aula.meta.objetivos.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
</header>
${html}
<section class="aula-fim" data-aula-fim>
<p class="status" data-aula-frase>Resolva os exercícios desta aula para marcar como concluída.</p>
<nav class="aula-nav" aria-label="Aulas">
${anterior ? `<a class="aula-nav-item" rel="prev" href="${esc(url(`/python/${anterior.slug}/`))}"><span class="nota">Aula anterior</span><span>${esc(anterior.meta.titulo)}</span></a>` : '<span></span>'}
${proxima ? `<a class="aula-nav-item proxima" rel="next" href="${esc(url(`/python/${proxima.slug}/`))}"><span class="nota">Próxima aula</span><span>${esc(proxima.meta.titulo)}</span></a>` : `<a class="aula-nav-item proxima" href="${esc(url('/python/'))}"><span class="nota">Você chegou à última aula publicada</span><span>Ver o mapa do curso</span></a>`}
</nav>
</section>
</article>`;
    },
  };
}

export const paginasDoCurso = ctx => [paginaDoMapa(ctx), ...ctx.publicadas.map(aula => paginaDaAula(ctx, aula))];
