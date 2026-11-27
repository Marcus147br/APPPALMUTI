/** Localidade usada no seletor e na consulta encadeada. */
export class Localidade {
  constructor({ id, nome, sigla }) {
    this.id = id;
    this.nome = nome;
    this.sigla = sigla;
  }
}

/** Nome ou sobrenome e sua contagem no Censo. */
export class Frequencia {
  constructor({ nome, frequencia }) {
    this.nome = nome;
    this.frequencia = frequencia;
  }
}

export class RankingLocalidade {
  constructor({ localidade, homens, mulheres, sobrenomes }) {
    this.localidade = localidade;
    this.homens = homens.map(item => new Frequencia(item));
    this.mulheres = mulheres.map(item => new Frequencia(item));
    this.sobrenomes = sobrenomes.map(item => new Frequencia(item));
  }
}
