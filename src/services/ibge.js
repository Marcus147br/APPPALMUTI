import { Localidade, RankingLocalidade } from '../models/ibge.js';

const base = 'https://servicodados.ibge.gov.br/api';
const comparar = new Intl.Collator('pt-BR');

async function consultar(caminho, signal) {
  const resposta = await fetch(base + caminho, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  });
  if (!resposta.ok) throw new Error(`IBGE retornou HTTP ${resposta.status}`);
  return resposta.json();
}

export async function listarLocalidades(estadoId, signal) {
  const caminho = estadoId
    ? `/v1/localidades/estados/${encodeURIComponent(estadoId)}/municipios`
    : '/v1/localidades/estados';
  const dados = await consultar(caminho, signal);
  return dados.map(item => new Localidade(item))
    .sort((a, b) => comparar.compare(a.nome, b.nome));
}

export async function consultarRanking(localidadeId, signal) {
  const dados = await consultar(
    `/v3/nomes/2022/localidade/${encodeURIComponent(localidadeId)}`, signal,
  );
  return new RankingLocalidade(dados);
}
