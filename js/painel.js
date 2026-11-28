import { projetos, categorias, formacoes, cursos } from './dados.js?v=19';

// ================================================================ utilitários
const $ = (s, raiz = document) => raiz.querySelector(s);
const $$ = (s, raiz = document) => [...raiz.querySelectorAll(s)];
const SVG = 'http://www.w3.org/2000/svg';

function definir(e, atributos) {
    for (const [nome, valor] of Object.entries(atributos)) {
        if (valor === false || valor == null) continue;
        if (nome.startsWith('on')) e.addEventListener(nome.slice(2), valor);
        else e.setAttribute(nome, valor === true ? '' : valor);
    }
}
function el(tag, atributos = {}, ...filhos) {
    const e = document.createElement(tag);
    definir(e, atributos);
    e.append(...filhos.flat().filter((f) => f != null && f !== false));
    return e;
}
function svg(tag, atributos = {}, ...filhos) {
    const e = document.createElementNS(SVG, tag);
    definir(e, atributos);
    e.append(...filhos.flat().filter((f) => f != null && f !== false));
    return e;
}
function icone(nome) {
    const s = svg('svg', { 'aria-hidden': 'true' });
    s.append(svg('use', { href: `#i-${nome}` }));
    return s;
}
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const dataBR = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

const singular = { sistema: 'Sistema', ferramenta: 'Ferramenta', interface: 'Interface', estudo: 'Estudo' };
const corCategoria = { sistema: 'var(--rosa)', ferramenta: 'var(--ciano)', interface: 'var(--ambar)', estudo: 'var(--verde)' };
const corArea = { 'Front-end': '#38c9d6', JavaScript: '#f4b544', PHP: '#8b7bff', 'Banco de dados': '#3fd4a0', WordPress: '#5b8cff', SEO: '#ff5c93' };
const comDemo = projetos.filter((p) => p.demo);
const origemDe = (p) => p.origem || (p.categoria === 'estudo' ? 'Estudo' : 'Projeto pessoal');
const classeOrigem = { Freelance: 'freelance', 'Teste técnico': 'teste', Estudo: 'estudo', 'Projeto pessoal': 'pessoal' };
const seloOrigem = (p) => el('span', { class: `selo-origem ${classeOrigem[origemDe(p)]}` }, origemDe(p));
const metaDe = (p) => `${singular[p.categoria]}, ${p.ano}`;
const anoAtual = new Date().getFullYear();

// ================================================================ telas
const telas = $$('[data-tela]');
const aoMostrar = {};
let telaAtual = null;

function mostrarTela(id) {
    const tela = telas.find((t) => t.dataset.tela === id) || telas[0];
    if (tela === telaAtual) return;
    telas.forEach((t) => { t.hidden = t !== tela; });
    tela.classList.remove('entrando');
    void tela.offsetWidth;
    tela.classList.add('entrando');
    $$('[data-tela-link]').forEach((a) => {
        const ativo = a.dataset.telaLink === tela.dataset.tela;
        a.classList.toggle('ativo', ativo);
        if (ativo) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $('[data-nome-tela]').textContent = tela.dataset.titulo;
    telaAtual = tela;
    scrollTo(0, 0);
    aoMostrar[tela.dataset.tela]?.();
}
function irPara(id) {
    if (location.hash === `#${id}`) mostrarTela(id);
    else location.hash = id;
}
addEventListener('hashchange', () => mostrarTela(location.hash.slice(1)));

// ================================================================ relógio
function relogio() {
    const agora = new Date();
    $('[data-hora]').textContent = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    $('[data-data]').textContent = agora.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
}
relogio();
setInterval(relogio, 15000);

// ================================================================ detalhes
const detalhes = $('[data-detalhes]');
function botoesProjeto(p, { claro = false } = {}) {
    return [
        p.demo && el('button', { type: 'button', class: `botao ${claro ? 'claro' : 'principal'}`, onclick: () => { detalhes.close(); testarProjeto(p.id); } }, icone('play'), 'Testar agora'),
        p.site && el('a', { class: `botao ${claro ? 'claro' : 'principal'}`, href: p.site, target: '_blank', rel: 'noopener' }, icone('abrir'), 'Abrir o site'),
        p.codigo && el('a', { class: `botao${claro ? ' vidro' : ''}`, href: p.codigo, target: '_blank', rel: 'noopener' }, icone('github'), 'Código'),
    ].filter(Boolean);
}
function abrirDetalhes(p) {
    $('[data-d-imagem]').src = p.imagem;
    $('[data-d-imagem]').alt = `Tela do projeto ${p.titulo}`;
    $('[data-d-meta]').replaceChildren(seloOrigem(p), `${metaDe(p)}${p.demo ? ', dá para testar aqui' : ''}`);
    $('[data-d-titulo]').textContent = p.titulo;
    $('[data-d-descricao]').textContent = p.descricao;
    $('[data-d-tags]').replaceChildren(...p.tecnologias.map((t) => el('li', {}, t)));
    $('[data-d-acoes]').replaceChildren(...botoesProjeto(p));
    detalhes.showModal();
}
$('[data-fechar]').addEventListener('click', () => detalhes.close());
detalhes.addEventListener('click', (e) => { if (e.target === detalhes) detalhes.close(); });

function poster(p, { comResumo = false } = {}) {
    return el('button', { type: 'button', class: 'poster', onclick: () => abrirDetalhes(p), 'aria-label': `${p.titulo}, ${metaDe(p)}. Ver detalhes` },
        el('span', { class: 'poster-capa' },
            el('img', { src: p.imagem, alt: '', loading: 'lazy', width: 320, height: 200 }),
            p.demo && el('span', { class: 'selo-demo' }, icone('play'), 'Demo'),
            seloOrigem(p),
            el('span', { class: 'ano' }, p.ano)),
        el('span', { class: 'poster-texto' },
            el('strong', {}, p.titulo),
            el('small', {}, `${singular[p.categoria]}, ${p.tecnologias.slice(0, 2).join(' e ')}`),
            comResumo && el('span', { class: 'poster-resumo' }, p.resumo),
            comResumo && el('span', { class: 'tags' }, p.tecnologias.map((t) => el('span', {}, t)))));
}

// ================================================================ destaque rotativo
const destaques = projetos.filter((p) => p.destaque);
const fundo = $('[data-destaque-fundo]');
const pontos = $('[data-destaque-pontos]');
let posDestaque = 0;

destaques.forEach((p, i) => {
    fundo.append(el('img', { src: p.imagem, alt: '', 'data-i': i }));
    const ponto = el('button', { type: 'button', 'aria-label': `Destaque ${i + 1}: ${p.titulo}`, onclick: () => mostrarDestaque(i) }, el('i'));
    ponto.firstChild.addEventListener('animationend', () => mostrarDestaque((posDestaque + 1) % destaques.length));
    pontos.append(ponto);
});

function mostrarDestaque(i) {
    posDestaque = i;
    const p = destaques[i];
    $$('img', fundo).forEach((img) => {
        const atual = Number(img.dataset.i) === i;
        if (atual) { img.classList.toggle('visivel', false); void img.offsetWidth; }
        img.classList.toggle('visivel', atual);
    });
    $$('button', pontos).forEach((b, j) => {
        b.setAttribute('aria-current', String(j === i));
        b.classList.toggle('visto', j < i);
        const barra = b.firstChild;
        barra.style.animation = 'none';
        void barra.offsetWidth;
        barra.style.animation = '';
    });
    $('[data-destaque-pos]').textContent = `${i + 1} de ${destaques.length}`;
    $('[data-destaque-titulo]').textContent = p.titulo;
    $('[data-destaque-meta]').replaceChildren(
        el('span', {}, el('b', {}, p.ano)), el('span', {}, singular[p.categoria]), el('span', {}, p.tecnologias.join(', ')));
    $('[data-destaque-texto]').textContent = p.descricao;
    $('[data-destaque-acoes]').replaceChildren(
        ...botoesProjeto(p, { claro: true }).slice(0, 1),
        el('button', { type: 'button', class: 'botao vidro', onclick: () => abrirDetalhes(p) }, icone('info'), 'Mais informações'));
}
mostrarDestaque(0);

// ================================================================ indicadores
const projetosPorAno = (ano) => projetos.filter((p) => p.ano === ano).length;
const cursosPorAno = (ano) => cursos.filter((c) => c.data.startsWith(String(ano))).length;

function miniColunas(valores, cor) {
    const max = Math.max(...valores, 1), larg = 9, vao = 5, alt = 36;
    return svg('svg', { width: valores.length * (larg + vao) - vao, height: alt, 'aria-hidden': 'true' },
        valores.map((v, i) => {
            const h = Math.max(3, (v / max) * alt);
            return svg('rect', { x: i * (larg + vao), y: alt - h, width: larg, height: h, rx: 2, fill: v ? cor : 'var(--painel-3)' });
        }));
}
function miniAnel(parte, total, cor) {
    const r = 16, c = 2 * Math.PI * r;
    return svg('svg', { width: 40, height: 40, viewBox: '0 0 40 40', 'aria-hidden': 'true' },
        svg('circle', { cx: 20, cy: 20, r, fill: 'none', stroke: 'var(--painel-3)', 'stroke-width': 5 }),
        svg('circle', { cx: 20, cy: 20, r, fill: 'none', stroke: cor, 'stroke-width': 5, 'stroke-linecap': 'round',
            'stroke-dasharray': `${(parte / total) * c} ${c}`, transform: 'rotate(-90 20 20)' }));
}
function miniSegmentos(feitos, total) {
    return svg('svg', { width: total * 14 - 4, height: 36, 'aria-hidden': 'true' },
        Array.from({ length: total }, (_, i) => svg('rect', { x: i * 14 + 1, y: 25, width: 9, height: 10, rx: 2,
            fill: i < feitos ? 'var(--rosa)' : 'none', stroke: i < feitos ? 'none' : 'var(--rosa)', 'stroke-width': 1.5 })));
}

const anosProjetos = [...new Set(projetos.map((p) => p.ano))].sort();
const anosCursos = [...new Set(cursos.map((c) => Number(c.data.slice(0, 4))))].sort();
const ads = formacoes[0];
const kpis = [
    { rotulo: 'Projetos publicados', valor: projetos.length, sub: `De ${anosProjetos[0]} a ${anosProjetos.at(-1)}`, link: 'projetos', grafico: miniColunas(anosProjetos.map(projetosPorAno), 'var(--rosa)') },
    { rotulo: 'Para testar aqui', valor: comDemo.length, extra: `de ${projetos.length}`, sub: 'Abrem direto na página', link: 'testar', grafico: miniAnel(comDemo.length, projetos.length, 'var(--ciano)') },
    { rotulo: 'Certificados', valor: cursos.length, sub: `Mais ${formacoes.length - 1} formações completas`, link: 'certificados', grafico: miniColunas(anosCursos.map(cursosPorAno), 'var(--violeta)') },
    { rotulo: 'Graduação em ADS', valor: `${ads.feitos + 1}º`, extra: `de ${ads.total}`, sub: 'Último semestre, UNINOVE', link: 'certificados', grafico: miniSegmentos(ads.feitos, ads.total) },
];
$('[data-kpis]').append(...kpis.map((k) => el('a', { class: 'painel kpi', href: `#${k.link}` },
    el('div', {}, el('p', {}, k.rotulo), el('strong', {}, String(k.valor), k.extra && el('small', {}, k.extra)), el('p', { class: 'sub' }, k.sub)),
    k.grafico)));

// ================================================================ projetos: filtros (antes das faixas, que usam)
const filtro = { categoria: 'todos', tecnologia: '', ordem: 'recentes', soDemo: false };

// ================================================================ faixas
const recentes = [...projetos].sort((a, b) => b.ano - a.ano || projetos.indexOf(a) - projetos.indexOf(b)).slice(0, 8);
const faixas = [{ titulo: 'Mais recentes', itens: recentes, filtro: 'todos' }, ...Object.entries(categorias).map(([chave, nome]) => ({
    titulo: chave === 'sistema' ? 'Sistemas completos' : nome,
    itens: projetos.filter((p) => p.categoria === chave),
    filtro: chave,
}))];
$('[data-faixas]').append(...faixas.map((f) => {
    const lista = el('ul', { class: 'faixa-lista' }, f.itens.map((p) => el('li', {}, poster(p))));
    const rolar = (dir) => lista.scrollBy({ left: dir * lista.clientWidth * 0.8 });
    return el('section', { class: 'faixa', 'aria-label': f.titulo },
        el('div', { class: 'faixa-topo' },
            el('h3', {}, f.titulo, f.titulo !== 'Mais recentes' && el('span', {}, f.itens.length)),
            el('div', { class: 'acoes' },
                el('a', { class: 'ver-todos', href: `#${f.link || 'projetos'}`, onclick: () => { Object.assign(filtro, { categoria: f.filtro, tecnologia: '', soDemo: false, ordem: 'recentes' }); aplicarFiltro(); } }, 'Ver todos'),
                el('button', { type: 'button', class: 'botao pequeno icone', 'aria-label': 'Voltar', onclick: () => rolar(-1) }, icone('esq')),
                el('button', { type: 'button', class: 'botao pequeno icone', 'aria-label': 'Avançar', onclick: () => rolar(1) }, icone('dir')))),
        lista);
}));

// ================================================================ testar projetos
const telaDemo = $('[data-tela-demo]');
const canais = $('[data-lista-testar]');
let canalAtual = Math.max(0, comDemo.findIndex((p) => p.id === 'tabuada2'));

comDemo.forEach((p, i) => canais.append(el('li', {},
    el('button', { type: 'button', onclick: () => sintonizar(i) },
                el('img', { src: p.imagem, alt: '', loading: 'lazy', width: 64, height: 40 }),
        el('span', {}, el('strong', {}, p.titulo), el('small', {}, metaDe(p)))))));

function sintonizar(i, { carregar = true } = {}) {
    canalAtual = (i + comDemo.length) % comDemo.length;
    const p = comDemo[canalAtual];
    $$('button', canais).forEach((b, j) => b.setAttribute('aria-current', String(j === canalAtual)));
    $('[data-endereco]').textContent = `devfernandes.com.br${p.demo}`;
    $('[data-nova-aba]').href = p.demo;
    $('[data-posicao]').textContent = `Projeto ${canalAtual + 1} de ${comDemo.length}`;
    $('[data-titulo-demo]').textContent = p.titulo;
    $('[data-info-demo]').textContent = p.resumo;
    const codigo = $('[data-codigo-demo]');
    codigo.hidden = !p.codigo;
    if (p.codigo) codigo.href = p.codigo;
    telaDemo.title = `Projeto em teste: ${p.titulo}`;
    if (carregar) telaDemo.src = p.demo;
    rolarLista($$('button', canais)[canalAtual]);
}
// rola só a lista (nunca a página) até o projeto escolhido
function rolarLista(botao) {
    if (!botao || !canais.offsetParent) return;
    const item = botao.parentElement;
    if (canais.scrollWidth > canais.clientWidth + 1) {
        canais.scrollTo({ left: item.offsetLeft - (canais.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' });
    } else if (canais.scrollHeight > canais.clientHeight + 1) {
        canais.scrollTo({ top: item.offsetTop - (canais.clientHeight - item.offsetHeight) / 2, behavior: 'smooth' });
    }
}
function testarProjeto(id) {
    canalAtual = comDemo.findIndex((p) => p.id === id);
    irPara('testar');
    sintonizar(canalAtual);
}
aoMostrar.testar = () => {
    if (!telaDemo.getAttribute('src')) sintonizar(canalAtual);
    else rolarLista($$('button', canais)[canalAtual]);
};
$('[data-anterior]').addEventListener('click', () => sintonizar(canalAtual - 1));
$('[data-proximo]').addEventListener('click', () => sintonizar(canalAtual + 1));
$('[data-recarregar]').addEventListener('click', () => { telaDemo.src = comDemo[canalAtual].demo; });
sintonizar(canalAtual, { carregar: false });

// ================================================================ projetos
const cartoes = $('[data-cartoes]');
projetos.forEach((p) => {
    p.item = el('li', {}, poster(p, { comResumo: true }));
    cartoes.append(p.item);
});
const filtrosTipo = $('[data-filtros]');
Object.entries({ todos: 'Todos', ...categorias }).forEach(([chave, nome]) => {
    const qtd = chave === 'todos' ? projetos.length : projetos.filter((p) => p.categoria === chave).length;
    filtrosTipo.append(el('button', { type: 'button', 'data-cat': chave, onclick: () => { filtro.categoria = chave; aplicarFiltro(); } }, nome, el('span', {}, qtd)));
});
const contagemTec = {};
projetos.forEach((p) => p.tecnologias.forEach((t) => { if (t !== 'HTML e CSS') contagemTec[t] = (contagemTec[t] || 0) + 1; }));
const tecnologias = Object.entries(contagemTec).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const seletorTec = $('[data-filtro-tec]');
tecnologias.forEach(([t, n]) => seletorTec.append(el('option', { value: t }, `${t} (${n})`)));
seletorTec.addEventListener('change', () => { filtro.tecnologia = seletorTec.value; aplicarFiltro(); });
const seletorOrdem = $('[data-ordem]');
seletorOrdem.addEventListener('change', () => { filtro.ordem = seletorOrdem.value; aplicarFiltro(); });
const soDemo = $('[data-so-demo]');
soDemo.addEventListener('change', () => { filtro.soDemo = soDemo.checked; aplicarFiltro(); });
const ordens = {
    recentes: (a, b) => b.ano - a.ano || projetos.indexOf(a) - projetos.indexOf(b),
    antigos: (a, b) => a.ano - b.ano || projetos.indexOf(a) - projetos.indexOf(b),
    nome: (a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'),
};

function aplicarFiltro() {
    $$('button', filtrosTipo).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === filtro.categoria)));
    seletorTec.value = filtro.tecnologia;
    seletorOrdem.value = filtro.ordem;
    soDemo.checked = filtro.soDemo;
    let visiveis = 0;
    [...projetos].sort(ordens[filtro.ordem]).forEach((p) => {
        const passa = (filtro.categoria === 'todos' || p.categoria === filtro.categoria)
            && (!filtro.tecnologia || p.tecnologias.includes(filtro.tecnologia))
            && (!filtro.soDemo || p.demo);
        p.item.hidden = !passa;
        cartoes.append(p.item);
        if (passa) visiveis += 1;
    });
    $('[data-vazio]').hidden = visiveis > 0;
    $('[data-contagem]').textContent = visiveis === projetos.length
        ? `Mostrando os ${projetos.length} projetos`
        : `Mostrando ${visiveis} de ${projetos.length} projetos`;
}
aplicarFiltro();
function verProjetos(mudancas) {
    Object.assign(filtro, { categoria: 'todos', tecnologia: '', soDemo: false }, mudancas);
    aplicarFiltro();
    irPara('projetos');
}

// ================================================================ certificados
function anel(porcento, cor) {
    const r = 21, c = 2 * Math.PI * r;
    return svg('svg', { viewBox: '0 0 52 52', role: 'img', 'aria-label': `${porcento}% concluído` },
        svg('circle', { cx: 26, cy: 26, r, fill: 'none', stroke: 'var(--painel-3)', 'stroke-width': 5 }),
        svg('circle', { cx: 26, cy: 26, r, fill: 'none', stroke: cor, 'stroke-width': 5, 'stroke-linecap': 'round',
            'stroke-dasharray': `${(porcento / 100) * c} ${c}`, transform: 'rotate(-90 26 26)' }),
        svg('text', { x: 26, y: 30, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 600, fill: 'var(--texto)', 'font-family': 'Onest, sans-serif' }, `${porcento}%`));
}
$('[data-formacoes]').append(...formacoes.map((f) => {
    const porcento = Math.round((f.feitos / f.total) * 100);
    return el('article', { class: 'painel formacao' },
        anel(porcento, porcento === 100 ? 'var(--verde)' : 'var(--rosa)'),
        el('div', {}, el('strong', {}, f.nome), el('small', {}, `${f.onde}. ${f.detalhe}`)));
}));

const areas = Object.entries(cursos.reduce((acc, c) => ({ ...acc, [c.area]: (acc[c.area] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
const filtroArea = { area: 'todas' };
const listaCert = $('[data-certificados]');
const cursosOrdenados = [...cursos].sort((a, b) => b.data.localeCompare(a.data) || a.nome.localeCompare(b.nome));
cursosOrdenados.forEach((c) => {
    c.item = el('li', {},
        el('a', { class: 'certificado', href: c.link, target: '_blank', rel: 'noopener', style: `--cor: ${corArea[c.area]}` },
            el('div', { class: 'certificado-topo' }, el('span', { class: 'area' }, icone('certificado'), c.area)),
            el('h3', {}, c.nome),
            el('div', { class: 'certificado-fim' },
                el('span', {}, 'Alura, ', el('time', { datetime: c.data }, dataBR(c.data))),
                el('span', {}, 'Ver certificado', icone('abrir')))));
    listaCert.append(c.item);
});
const filtrosArea = $('[data-filtros-area]');
[['todas', cursos.length], ...areas].forEach(([area, n]) => filtrosArea.append(
    el('button', { type: 'button', 'data-area': area, onclick: () => { filtroArea.area = area; aplicarArea(); } }, area === 'todas' ? 'Todos' : area, el('span', {}, n))));
function aplicarArea() {
    $$('button', filtrosArea).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.area === filtroArea.area)));
    cursos.forEach((c) => { c.item.hidden = filtroArea.area !== 'todas' && c.area !== filtroArea.area; });
}
aplicarArea();

// ================================================================ números
function rosca(fatias, total, legenda, aoClicar) {
    const r = 56, c = 2 * Math.PI * r, vao = 3;
    let acumulado = 0;
    const desenho = svg('svg', { class: 'rosca', viewBox: '0 0 150 150', role: 'img', 'aria-label': fatias.map((f) => `${f.nome}: ${f.valor}`).join(', ') },
        fatias.map((f) => {
            const tamanho = (f.valor / total) * c;
            const arco = svg('circle', { cx: 75, cy: 75, r, fill: 'none', stroke: f.cor, 'stroke-width': 18,
                'stroke-dasharray': `${Math.max(tamanho - vao, 1)} ${c}`, 'stroke-dashoffset': -acumulado, transform: 'rotate(-90 75 75)' },
                svg('title', {}, `${f.nome}: ${f.valor}`));
            acumulado += tamanho;
            return arco;
        }),
        svg('text', { x: 75, y: 78, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 600 }, String(total)),
        svg('text', { x: 75, y: 97, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--apagado)' }, legenda));
    const lista = el('ul', { class: 'rosca-legenda' }, fatias.map((f) => el('li', {},
        el('button', { type: 'button', onclick: () => aoClicar(f) }, el('i', { style: `background: ${f.cor}` }), f.nome, el('b', {}, f.valor)))));
    return [desenho, lista];
}
$('[data-grafico-tipos]').append(...rosca(
    Object.entries(categorias).map(([chave, nome]) => ({ chave, nome, valor: projetos.filter((p) => p.categoria === chave).length, cor: corCategoria[chave] })),
    projetos.length, 'projetos', (f) => verProjetos({ categoria: f.chave })));
$('[data-grafico-areas]').append(...rosca(
    areas.map(([nome, valor]) => ({ nome, valor, cor: corArea[nome] })),
    cursos.length, 'certificados', (f) => { filtroArea.area = f.nome; aplicarArea(); irPara('certificados'); }));

const maiorTec = tecnologias[0][1];
const barras = $('[data-barras]');
tecnologias.forEach(([t, n]) => barras.append(el('li', {},
    el('button', { type: 'button', onclick: () => verProjetos({ tecnologia: t }), 'aria-label': `${t}: ${plural(n, 'projeto', 'projetos')}. Ver os projetos` },
        el('strong', {}, t), el('span', { class: 'trilho-barra' }, el('i', { 'data-largura': `${(n / maiorTec) * 100}%` })), el('small', {}, n)))));

const anosTodos = [];
for (let a = Math.min(anosCursos[0], anosProjetos[0]); a <= Math.max(anoAtual, anosProjetos.at(-1)); a += 1) anosTodos.push(a);

function desenharColunas() {
    const alvo = $('[data-grafico-anos]');
    const largura = Math.max(alvo.clientWidth, 300), altura = 240;
    const m = { topo: 18, base: 26, esq: 28 };
    const util = altura - m.topo - m.base;
    const dados = anosTodos.map((a) => ({ ano: a, projetos: projetosPorAno(a), cursos: cursosPorAno(a) }));
    const max = Math.ceil(Math.max(...dados.flatMap((d) => [d.projetos, d.cursos])) / 5) * 5;
    const grupo = (largura - m.esq) / dados.length;
    const barra = Math.min(26, grupo / 3.4);
    const y = (v) => m.topo + util - (v / max) * util;
    const linhas = [0, max / 2, max].map((v) => svg('g', {},
        svg('line', { x1: m.esq, x2: largura, y1: y(v), y2: y(v), 'stroke-dasharray': v ? '3 4' : null }),
        svg('text', { x: 0, y: y(v) + 4 }, String(v))));
    const colunas = dados.map((d, i) => {
        const centro = m.esq + grupo * i + grupo / 2;
        const coluna = (valor, x, cor, nome) => (valor ? [
            svg('rect', { x, y: y(valor), width: barra, height: m.topo + util - y(valor), rx: 4, fill: cor }, svg('title', {}, `${d.ano}: ${plural(valor, nome, `${nome}s`)}`)),
            svg('text', { class: 'valor', x: x + barra / 2, y: y(valor) - 6, 'text-anchor': 'middle' }, String(valor))] : []);
        return svg('g', { class: 'coluna' },
            coluna(d.projetos, d.cursos ? centro - barra - 2 : centro - barra / 2, 'var(--rosa)', 'projeto'),
            coluna(d.cursos, d.projetos ? centro + 2 : centro - barra / 2, 'var(--violeta)', 'curso'),
            svg('text', { x: centro, y: altura - 6, 'text-anchor': 'middle', style: d.ano === anoAtual ? 'fill: var(--rosa-texto)' : null }, String(d.ano)));
    });
    alvo.replaceChildren(svg('svg', { class: 'colunas-svg', viewBox: `0 0 ${largura} ${altura}`, width: largura, height: altura, role: 'img',
        'aria-label': dados.map((d) => `${d.ano}: ${d.projetos} projetos e ${d.cursos} cursos`).join('; ') }, linhas, colunas));
}

function desenharEPG() {
    const canaisEPG = [
        { nome: 'Projetos', cor: 'var(--rosa)', itens: (a) => projetos.filter((p) => p.ano === a).map((p) => ({ texto: p.titulo, acao: () => abrirDetalhes(p) })) },
        { nome: 'Cursos', cor: 'var(--violeta)', itens: (a) => cursosOrdenados.filter((c) => c.data.startsWith(String(a))).reverse()
            .map((c) => ({ texto: c.nome, data: `${c.data.slice(8, 10)}/${c.data.slice(5, 7)}`, link: c.link })) },
        { nome: 'Formação', cor: 'var(--verde)', itens: (a) => [
            a === 2022 && { texto: 'Formação Front-End concluída', data: '08/22', acao: () => irPara('certificados') },
            a === anoAtual && { texto: 'ADS, último semestre', acao: () => irPara('certificados') },
        ].filter(Boolean) },
    ];
    const grade = el('div', { class: 'epg-grade', style: `--anos: ${anosTodos.length}` },
        el('div', { class: 'epg-cabeca' }),
        anosTodos.map((a) => el('div', { class: `epg-cabeca${a === anoAtual ? ' agora' : ''}` }, a)));
    canaisEPG.forEach((canal) => {
        grade.append(el('div', { class: 'epg-canal', style: `--cor: ${canal.cor}` }, el('i'), canal.nome));
        anosTodos.forEach((a) => {
            const itens = canal.itens(a);
            grade.append(el('div', { class: `epg-celula${a === anoAtual ? ' agora' : ''}`, style: `--cor: ${canal.cor}` },
                itens.slice(0, 3).map((it) => (it.link
                    ? el('a', { class: 'programa', href: it.link, target: '_blank', rel: 'noopener', title: it.texto }, it.data && el('small', {}, it.data), it.texto)
                    : el('button', { type: 'button', class: 'programa', onclick: it.acao, title: it.texto }, it.data && el('small', {}, it.data), it.texto))),
                itens.length > 3 && el('button', { type: 'button', class: 'programa mais',
                    onclick: () => (canal.nome === 'Projetos' ? verProjetos({}) : irPara('certificados')) }, `mais ${itens.length - 3}`)));
        });
    });
    $('[data-epg]').replaceChildren(grade);
}
desenharEPG();

aoMostrar.numeros = () => {
    desenharColunas();
    requestAnimationFrame(() => $$('[data-largura]').forEach((i) => { i.style.width = i.dataset.largura; }));
};
let esperaResize;
addEventListener('resize', () => {
    clearTimeout(esperaResize);
    esperaResize = setTimeout(() => { if (telaAtual?.dataset.tela === 'numeros') desenharColunas(); }, 150);
});

// ================================================================ busca
const busca = $('[data-busca]');
const resultados = $('[data-resultados]');
const normalizar = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function buscar() {
    const termo = normalizar(busca.value.trim());
    if (!termo) { resultados.hidden = true; return; }
    const achouProjetos = projetos.filter((p) => normalizar([p.titulo, p.resumo, ...p.tecnologias].join(' ')).includes(termo)).slice(0, 6);
    const achouCursos = cursos.filter((c) => normalizar(`${c.nome} ${c.area}`).includes(termo)).slice(0, 5);
    const itens = [];
    if (achouProjetos.length) {
        itens.push(el('h4', {}, 'Projetos'));
        achouProjetos.forEach((p) => itens.push(el('button', { type: 'button', onclick: () => { fecharBusca(); abrirDetalhes(p); } },
            el('img', { src: p.imagem, alt: '' }), el('span', {}, el('strong', {}, p.titulo), el('small', {}, `${metaDe(p)}, ${p.tecnologias.join(', ')}`)))));
    }
    if (achouCursos.length) {
        itens.push(el('h4', {}, 'Certificados'));
        achouCursos.forEach((c) => itens.push(el('a', { href: c.link, target: '_blank', rel: 'noopener', onclick: fecharBusca },
            el('span', { class: 'selo-area', style: `background: color-mix(in srgb, ${corArea[c.area]} 22%, transparent); color: ${corArea[c.area]}` }, icone('certificado')),
            el('span', {}, el('strong', {}, c.nome), el('small', {}, `${c.area}, ${dataBR(c.data)}`)))));
    }
    if (!itens.length) itens.push(el('p', { class: 'nada' }, `Nada encontrado para "${busca.value.trim()}".`));
    resultados.replaceChildren(...itens);
    resultados.hidden = false;
}
function fecharBusca() { resultados.hidden = true; busca.value = ''; busca.blur(); }
busca.addEventListener('input', buscar);
busca.addEventListener('focus', buscar);
busca.addEventListener('keydown', (e) => {
    const opcoes = $$('button, a', resultados);
    const atual = opcoes.findIndex((o) => o.classList.contains('foco'));
    if (e.key === 'Escape') fecharBusca();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        opcoes.forEach((o) => o.classList.remove('foco'));
        const prox = opcoes[(atual + (e.key === 'ArrowDown' ? 1 : -1) + opcoes.length) % opcoes.length];
        prox?.classList.add('foco');
        prox?.scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter') { e.preventDefault(); (opcoes[atual] || opcoes[0])?.click(); }
});
document.addEventListener('click', (e) => { if (!e.target.closest('.busca')) resultados.hidden = true; });
document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && !detalhes.open) { e.preventDefault(); busca.focus(); }
});

// ================================================================ copiar e-mail e formulário
$$('[data-copiar]').forEach((botao) => {
    const texto = $('span', botao);
    const uso = $('use', botao);
    const original = texto?.textContent;
    botao.addEventListener('click', async () => {
        let ok = true;
        try { await navigator.clipboard.writeText(botao.dataset.copiar); } catch { ok = false; }
        if (texto) texto.textContent = ok ? 'Copiado' : botao.dataset.copiar;
        else if (uso && ok) uso.setAttribute('href', '#i-ok');
        botao.classList.toggle('copiado', ok);
        setTimeout(() => {
            if (texto) texto.textContent = original;
            if (uso) uso.setAttribute('href', '#i-copiar');
            botao.classList.remove('copiado');
        }, 2000);
    });
});

const formulario = $('[data-formulario]');
const status = $('[data-status]');
const mensagem = $('[data-mensagem]');
const contador = $('[data-contador]');
mensagem.addEventListener('input', () => { contador.textContent = `${mensagem.value.length} de ${mensagem.maxLength}`; });
formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    const botao = $('button[type=submit]', formulario);
    const rotulo = $('span', botao);
    botao.disabled = true;
    rotulo.textContent = 'Enviando...';
    status.className = 'status-envio';
    status.textContent = '';
    const assunto = $('input[name=assunto]:checked', formulario)?.value || 'Contato';
    const nome = $('input[name=name]', formulario).value.trim();
    $('[data-assunto-email]').value = `${assunto} | mensagem de ${nome} pelo portfólio`;
    try {
        const resposta = await fetch(formulario.action, { method: 'POST', body: new FormData(formulario), headers: { Accept: 'application/json' } });
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok || String(dados.success) === 'false') throw new Error(dados.message || '');
        formulario.reset();
        contador.textContent = `0 de ${mensagem.maxLength}`;
        formulario.hidden = true;
        $('[data-enviado]').hidden = false;
    } catch (erro) {
        console.warn('Formulário de contato:', erro.message);
        status.classList.add('erro');
        if (/activat/i.test(erro.message)) {
            status.textContent = 'O formulário ainda não foi ativado. Confira o e-mail "Activate Form" do FormSubmit na caixa de entrada (ou no spam) e clique no botão de ativação.';
            return;
        }
        status.replaceChildren('A mensagem não foi enviada. Tente de novo, me chame no WhatsApp ou escreva para ',
            el('a', { href: 'mailto:edcarlosfernandes017@gmail.com' }, 'edcarlosfernandes017@gmail.com'), '.');
    } finally {
        botao.disabled = false;
        rotulo.textContent = 'Enviar mensagem';
    }
});
$('[data-nova-mensagem]').addEventListener('click', () => {
    $('[data-enviado]').hidden = true;
    formulario.hidden = false;
    $('input[name=name]', formulario).focus();
});

// ================================================================ testar: tamanho da tela
const dispositivos = $('[data-dispositivos]');
const moldura = $('[data-moldura]');
$$('button', dispositivos).forEach((b) => b.addEventListener('click', () => {
    $$('button', dispositivos).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    telaDemo.style.width = b.dataset.largura;
    moldura.classList.toggle('estreita', b.dataset.largura !== '100%');
}));

// ================================================================ início: o que eu faço
const frentes = [
    { nome: 'Front-end', icone: 'monitor', tecs: ['JavaScript', 'Bootstrap', 'jQuery', 'Angular', 'TypeScript'],
        texto: 'Telas responsivas em HTML, CSS e JavaScript, com Bootstrap e Angular.' },
    { nome: 'Back-end', icone: 'codigo', tecs: ['PHP', 'Node.js', 'Fastify'],
        texto: 'Sistemas em PHP e Node.js: login seguro, painéis admin e pagamento por PIX.' },
    { nome: 'Banco de dados', icone: 'banco', tecs: ['MySQL', 'MariaDB'], extra: ['SQL Server'],
        texto: 'Modelagem e consultas em MySQL e MariaDB, e a formação de SQL Server.' },
    { nome: 'Servidor e publicação', icone: 'servidor', fixos: ['Linux', 'Apache'],
        texto: 'Mantenho meu próprio servidor Linux, onde publiquei o CorpIsle e este portfólio.' },
];
$('[data-frentes]').append(...frentes.map((f) => {
    const usados = f.tecs ? projetos.filter((p) => p.tecnologias.some((t) => f.tecs.includes(t))).length : null;
    return el('article', { class: 'painel frente' },
        el('div', { class: 'frente-topo' },
            el('span', { class: 'frente-icone' }, icone(f.icone)),
            el('h4', {}, f.nome),
            usados != null && el('span', { class: 'frente-conta' }, plural(usados, 'projeto', 'projetos'))),
        el('p', {}, f.texto),
        el('div', { class: 'frente-tecs' },
            (f.tecs || []).filter((t) => contagemTec[t]).map((t) => el('button', { type: 'button', onclick: () => verProjetos({ tecnologia: t }), title: `Ver projetos com ${t}` }, t)),
            (f.extra || []).concat(f.fixos || []).map((t) => el('span', {}, t))));
}));

mostrarTela(location.hash.slice(1) || 'inicio');
