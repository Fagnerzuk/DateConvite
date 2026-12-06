'use strict';

/* ===== Estado central ===== */
const estado = {
  telaAtual: 1,
  cliquesNao: 0,
  data: '',         // formato YYYY-MM-DD
  atividade: '',    // id da opção
  descricao: ''     // passeio especial (já sem espaços nas pontas)
};

const MIN_CHARS = 11;
const ATIVIDADES = {
  jogos:    { rotulo: '🎮 Tarde de jogos',   detalhe: 'Uma tarde dedicada a jogar e se divertir juntos.' },
  filmes:   { rotulo: '🎬 Noite de filmes',  detalhe: 'Uma noite para assistir a filmes juntos.' },
  cafe:     { rotulo: '☕ Café da tarde',    detalhe: 'Um momento tranquilo para conversar e aproveitar um café da tarde.' },
  ufpe:     { rotulo: '🌳 Passeio na UFPE',  detalhe: 'Um passeio pela UFPE, aproveitando o verde do campus, com a possibilidade de sentar, comer e conversar.' },
  comer:    { rotulo: '🍕 Comer em algum lugar', detalhe: 'Um passeio descontraído para comer e conversar.' },
  especial: { rotulo: '✨ Passeio especial', detalhe: 'Uma opção especial: você sugere o que gostaria de fazer.' }
};
const MENSAGENS_NAO = [
  'Que isso? Por favor...', 'Você está quebrando meu coração!', 'Pare com isso!',
  'Nãããão...', 'Sério mesmo? 🥺', 'Eu até trouxe lanche... 😢',
  'O gatinho está chorando!', 'Pensa com carinho...', 'Última chance... (mentira, tem mais) 🥹'
];

const $ = (id) => document.getElementById(id);
const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== Intro preta (3s) ===== */
requestAnimationFrame(() => requestAnimationFrame(() => {
  $('intro').classList.add('some');
  $('tela1').classList.add('visivel');
}));
setTimeout(() => $('intro').remove(), reduzMovimento ? 100 : 3200);

/* ===== Decoração: corações e estrelas pixelados ===== */
(function decorar() {
  const deco = $('deco');
  for (let i = 0; i < 26; i++) {
    const img = document.createElement('img');
    const coracao = i % 2 === 0;
    img.src = `assets/images/${coracao ? 'coracao' : 'estrela'}.svg`;
    img.alt = '';
    img.style.left = Math.random() * 94 + '%';
    img.style.top = Math.random() * 92 + '%';
    img.style.width = (coracao ? 14 + Math.random() * 14 : 10 + Math.random() * 12) + 'px';
    img.style.animationDelay = (Math.random() * 3).toFixed(2) + 's';
    deco.appendChild(img);
  }
})();

/* ===== Transição entre telas ===== */
function irPara(n) {
  const atual = $('tela' + estado.telaAtual);
  const prox = $('tela' + n);
  atual.classList.remove('visivel');
  setTimeout(() => {
    atual.hidden = true;
    prox.hidden = false;
    void prox.offsetWidth; // força reflow para a animação rodar
    prox.classList.add('visivel');
    estado.telaAtual = n;
    window.scrollTo(0, 0);
    if (n === 5) preencherConfirmacao();
  }, reduzMovimento ? 10 : 400);
}

/* ===== TELA 1 ===== */
let ultimaMsg = -1;
$('btnNao').addEventListener('click', () => {
  estado.cliquesNao++;
  $('btnSim').style.setProperty('--n', estado.cliquesNao);
  let i;
  do { i = Math.floor(Math.random() * MENSAGENS_NAO.length); } while (i === ultimaMsg);
  ultimaMsg = i;
  const msg = $('msgNao');
  msg.textContent = MENSAGENS_NAO[i];
  msg.classList.remove('pop'); void msg.offsetWidth; msg.classList.add('pop');
});
$('btnSim').addEventListener('click', () => irPara(2));

/* ===== TELA 2 ===== */
document.querySelector('[data-ir="3"]').addEventListener('click', () => irPara(3));

/* ===== TELA 3: data ===== */
const inputData = $('inputData');
function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function formatarData(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
inputData.min = hojeISO(); // impede datas passadas no calendário
inputData.addEventListener('change', () => {
  const v = inputData.value;
  if (v && v >= hojeISO()) {          // valida também por JS (caso o navegador ignore o min)
    estado.data = v;
    $('dataEscolhida').textContent = '📅 ' + formatarData(v);
  } else {
    estado.data = '';
    inputData.value = '';
    $('dataEscolhida').textContent = '';
  }
  $('btnData').disabled = !estado.data;
});
$('btnData').addEventListener('click', () => { if (estado.data) irPara(4); });

/* ===== TELA 4: atividade ===== */
const opcoes = document.querySelectorAll('.opcao');
const txt = $('txtEspecial');

function validarAtividade() {
  estado.descricao = txt.value.trim();
  const ok = estado.atividade && (estado.atividade !== 'especial' || estado.descricao.length >= MIN_CHARS);
  $('btnAtividade').disabled = !ok;
  $('contador').textContent = `${estado.descricao.length}/${MIN_CHARS}`;
}
opcoes.forEach((b) => b.addEventListener('click', () => {
  estado.atividade = b.dataset.id;
  opcoes.forEach((o) => o.setAttribute('aria-pressed', String(o === b))); // só uma por vez
  $('detalheOpcao').textContent = ATIVIDADES[estado.atividade].detalhe;
  const especial = estado.atividade === 'especial';
  $('areaEspecial').classList.toggle('aberta', especial);
  $('areaEspecial').setAttribute('aria-hidden', String(!especial));
  txt.disabled = !especial; // fora da ordem de tabulação quando oculto
  validarAtividade();
}));
txt.addEventListener('input', validarAtividade);
$('btnAtividade').addEventListener('click', () => { if (!$('btnAtividade').disabled) irPara(5); });

/* ===== TELA 5: confirmação (textContent evita injeção de HTML) ===== */
function preencherConfirmacao() {
  $('cartaoData').textContent = 'DATA: ' + formatarData(estado.data).toUpperCase();
  const plano = estado.atividade === 'especial' ? estado.descricao : ATIVIDADES[estado.atividade].rotulo;
  $('cartaoPlano').textContent = 'NOSSO PLANO: ' + plano;
}
