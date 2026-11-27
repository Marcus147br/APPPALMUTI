import { consultarRanking, listarLocalidades } from '../services/ibge.js';

const tipo = document.querySelector('#tipo');
const uf = document.querySelector('#uf');
const local = document.querySelector('#local');
const campoUf = document.querySelector('#campo-uf');
const tipoLocal = document.querySelector('#tipo-local');
const titulo = document.querySelector('#titulo-ranking');
const status = document.querySelector('#status');
const rankings = document.querySelector('#rankings');
const tentar = document.querySelector('#tentar');
const formato = new Intl.NumberFormat('pt-BR');

let estados;
let requisicao;

function preencher(select, texto, opcoes = []) {
  select.replaceChildren(new Option(texto, ''), ...opcoes.map(
    item => new Option(item.sigla ? `${item.nome} · ${item.sigla}` : item.nome, item.id),
  ));
  select.disabled = opcoes.length === 0;
}

function mensagem(texto) {
  status.textContent = texto;
  status.hidden = !texto;
}

function limparResultados() {
  rankings.replaceChildren();
  titulo.hidden = true;
}

async function executar(carregando, erro, consultar, exibir) {
  requisicao?.abort();
  const atual = new AbortController();
  requisicao = atual;
  tentar.hidden = true;
  mensagem(carregando);
  try {
    const resultado = await consultar(atual.signal);
    if (!atual.signal.aborted) {
      mensagem('');
      exibir(resultado);
    }
  } catch (falha) {
    if (atual.signal.aborted) return;
    mensagem(erro);
    tentar.onclick = () => executar(carregando, erro, consultar, exibir);
    tentar.hidden = false;
  }
}

function carregarTipo() {
  limparResultados();
  const municipio = tipo.value === 'municipios';
  campoUf.hidden = !municipio;
  tipoLocal.textContent = municipio ? 'Município' : 'Estado';
  preencher(uf, 'Selecione um estado');
  preencher(local, municipio ? 'Selecione primeiro um estado' : 'Selecione um estado');
  executar('Carregando estados…', 'Não foi possível carregar os estados do IBGE.',
    signal => estados ?? listarLocalidades(null, signal),
    dados => {
      estados = dados;
      preencher(municipio ? uf : local, 'Selecione um estado', dados);
      mensagem(municipio ? 'Escolha o estado para carregar seus municípios.' : 'Escolha um estado para consultar o ranking.');
    });
}

function carregarMunicipios() {
  limparResultados();
  const estado = uf.value;
  preencher(local, estado ? 'Selecione um município' : 'Selecione primeiro um estado');
  if (!estado) {
    requisicao?.abort();
    tentar.hidden = true;
    mensagem('Escolha o estado para carregar seus municípios.');
    return;
  }
  executar('Carregando municípios…', 'Não foi possível carregar os municípios do IBGE.',
    signal => listarLocalidades(estado, signal),
    dados => {
      preencher(local, 'Selecione um município', dados);
      mensagem(dados.length ? 'Escolha um município para consultar o ranking.' : 'O IBGE não retornou municípios para este estado.');
    });
}

function criarLista(rotulo, dados) {
  const card = document.createElement('section');
  card.className = 'ranking';
  const heading = document.createElement('h3');
  heading.textContent = rotulo;
  card.append(heading);
  if (dados.length === 0) {
    const vazio = document.createElement('p');
    vazio.textContent = 'Sem dados publicados para esta categoria.';
    card.append(vazio);
    return card;
  }
  const lista = document.createElement('ol');
  for (const [indice, item] of dados.entries()) {
    const linha = document.createElement('li');
    const posicao = document.createElement('span');
    posicao.className = 'posicao';
    posicao.textContent = indice + 1;
    const nome = document.createElement('span');
    nome.className = 'nome';
    nome.textContent = item.nome;
    const total = document.createElement('span');
    total.className = 'total';
    total.textContent = formato.format(item.frequencia);
    linha.append(posicao, nome, total);
    lista.append(linha);
  }
  card.append(lista);
  return card;
}

function carregarRanking() {
  limparResultados();
  const id = local.value;
  if (!id) {
    requisicao?.abort();
    tentar.hidden = true;
    mensagem(`Escolha um ${tipoLocal.textContent.toLowerCase()} para consultar o ranking.`);
    return;
  }
  const nome = local.selectedOptions[0].textContent;
  const estado = tipo.value === 'municipios' ? ` · ${uf.selectedOptions[0].textContent.split(' · ').at(-1)}` : '';
  executar('Consultando ranking…', 'Não foi possível consultar o ranking do IBGE.',
    signal => consultarRanking(id, signal),
    dados => {
      titulo.textContent = nome + estado;
      titulo.hidden = false;
      mensagem('Ranking carregado. As contagens indicam a frequência no Censo 2022.');
      rankings.replaceChildren(
        criarLista('Homens', dados.homens),
        criarLista('Mulheres', dados.mulheres),
        criarLista('Sobrenomes', dados.sobrenomes),
      );
    });
}

tipo.addEventListener('change', carregarTipo);
uf.addEventListener('change', carregarMunicipios);
local.addEventListener('change', carregarRanking);
carregarTipo();
