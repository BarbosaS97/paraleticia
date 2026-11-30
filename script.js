const T = window.TEXTOS;
const $ = (seletor) => document.querySelector(seletor);
const ORDEM = ["curiosidade", "comeco", "descobertas", "final"];

// Coloca os textos de textos.js na página
document.querySelectorAll("[data-texto]").forEach((el) => {
  const [secao, chave] = el.dataset.texto.split(".");
  el.textContent = T[secao][chave];
});

// ---------- montagem dos cards e da mensagem final ----------
function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto;
  return el;
}

T.descobertas.cards.forEach((dados, i) => {
  const card = criar("article", "card entra");
  const botao = criar("button");
  botao.type = "button";
  botao.setAttribute("aria-expanded", "false");
  const rotulo = criar("span", "rotulo", T.descobertas.abrir);
  const titulo = criar("span", "", dados.titulo);
  titulo.append(rotulo);
  const seta = criar("span", "sinal");
  seta.setAttribute("aria-hidden", "true");
  botao.append(criar("span", "numero", String(i + 1).padStart(2, "0")), titulo, seta);

  const conteudo = criar("div", "conteudo");
  const miolo = criar("div");
  miolo.append(criar("p", "", dados.texto));
  conteudo.append(miolo);
  card.append(botao, conteudo);
  $("#cards").append(card);

  botao.addEventListener("click", () => {
    const abriu = card.classList.toggle("aberto");
    botao.setAttribute("aria-expanded", String(abriu));
    rotulo.textContent = abriu ? T.descobertas.fechar : T.descobertas.abrir;
    if (!abriu) return;
    setTimeout(() => acompanhar(card), 520); // espera o card terminar de abrir

    card.classList.add("lido");
    soltarCoracoes(5);
  });
});

T.final.paragrafos.forEach((texto) => {
  $("#paragrafos").append(criar("p", "revela", texto));
});

// ---------- tempo ----------
let esperas = [];
let chuva = null;

function depois(ms, acao) {
  esperas.push(setTimeout(acao, ms));
}

function limpar() {
  esperas.forEach(clearTimeout);
  esperas = [];
  clearInterval(chuva);
}

// ---------- rolagem em telas pequenas ----------
const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Rola só o necessário para o elemento ficar visível
function acompanhar(el) {
  el.scrollIntoView({ block: "nearest", behavior: semMovimento ? "auto" : "smooth" });
}

function mostrar(el) {
  el.classList.add("visivel");
  if (el.textContent.trim()) acompanhar(el);
}

// ---------- navegação ----------
let trocando = false;

function irPara(id) {
  if (trocando) return;
  trocando = true;
  limpar();

  const atual = $(".tela.ativa");
  atual.classList.add("saindo");

  setTimeout(() => {
    atual.classList.remove("ativa", "saindo");
    $("#" + id).classList.add("ativa");
    window.scrollTo(0, 0);
    atualizarProgresso(id);
    aoEntrar[id]?.();
    trocando = false;
  }, 450);
}

function atualizarProgresso(id) {
  const posicao = ORDEM.indexOf(id);
  $("#progresso").classList.toggle("visivel", posicao >= 0);
  document.querySelectorAll("#progresso span").forEach((ponto, i) => {
    ponto.classList.toggle("atual", i === posicao);
  });
}

const aoEntrar = {
  comeco() {
    depois(3200, () => $("#mensagem").classList.add("sorrindo"));
    depois(3900, () => mostrar($("#parte2")));
    depois(6000, () => mostrar($("#comeco .botao")));
  },

  final() {
    const paragrafos = document.querySelectorAll("#paragrafos p");
    paragrafos.forEach((p, i) => depois(900 + i * 3200, () => mostrar(p)));

    const fim = 900 + paragrafos.length * 3200;
    depois(fim - 1200, () => soltarCoracoes(24));
    depois(fim, () => mostrar($("#assinatura")));
    depois(fim + 900, () => mostrar($("#reiniciar")));
    chuva = setInterval(() => soltarCoracoes(1), 900);
  }
};

// ---------- corações flutuantes ----------
function soltarCoracoes(quantidade) {
  for (let i = 0; i < quantidade; i++) {
    const coracao = criar("span", "", "♥");
    coracao.style.left = Math.random() * 95 + "%";
    coracao.style.fontSize = 0.8 + Math.random() * 1.6 + "rem";
    coracao.style.animationDuration = 4 + Math.random() * 4 + "s";
    coracao.style.animationDelay = Math.random() * 0.8 + "s";
    coracao.style.setProperty("--desvio", Math.random() * 120 - 60 + "px");
    coracao.addEventListener("animationend", () => coracao.remove());
    $("#flutuantes").append(coracao);
  }
}

// ---------- eventos ----------
$("#envelope").addEventListener("click", (evento) => {
  const envelope = evento.currentTarget;
  if (envelope.classList.contains("aberto")) return;
  envelope.classList.add("aberto");
  soltarCoracoes(10);
  setTimeout(() => irPara("curiosidade"), 1600);
});

document.querySelectorAll("[data-ir]").forEach((botao) => {
  botao.addEventListener("click", () => irPara(botao.dataset.ir));
});

// "Ver de novo": recarregar devolve tudo ao estado inicial
$("#reiniciar").addEventListener("click", () => location.reload());
