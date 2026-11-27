# Nomes do Brasil — IBGE Data Insights

Aplicação web responsiva para consultar os nomes masculinos, os nomes femininos e os sobrenomes mais frequentes por estado ou município, segundo o Censo Demográfico 2022.

## Integrantes

- Marcus Vinicius Pereira de Freitas

## Como executar

É necessário ter Python 3, um navegador atualizado e acesso à internet para consultar o IBGE.

1. Baixe ou clone o repositório e abra o terminal na pasta em que está o arquivo `index.html`.
2. Execute `python -m http.server 8080` (ou `python3 -m http.server 8080`, conforme sua instalação).
3. Abra [localhost:8080](http://localhost:8080).
4. Escolha **Estado** e uma UF. Para consultar uma cidade, escolha **Município**, selecione a UF e depois a cidade. A consulta começa automaticamente.

Para reproduzir a visualização móvel, abra as ferramentas de desenvolvedor do Chrome e ative a barra de dispositivos com **Ctrl+Shift+M**. Em um celular na mesma rede, abra `http://IP_DO_COMPUTADOR:8080`, desde que a porta esteja acessível.

## Arquitetura em camadas

| Camada | Arquivos | Responsabilidade |
| --- | --- | --- |
| Apresentação | `index.html`, `src/views/` | Seletores, mensagens de carregamento e erro, e listas de frequências. |
| Serviços | `src/services/ibge.js` | Requisições HTTP com Fetch, leitura do JSON, cancelamento e limite de espera. |
| Modelos | `src/models/ibge.js` | Representação de localidades, rankings e frequências. |

## Integração com o IBGE

1. O aplicativo consulta `GET /api/v1/localidades/estados` ao iniciar.
2. No modo Município, consulta `GET /api/v1/localidades/estados/{id}/municipios` após a seleção da UF.
3. Usa o ID da localidade selecionada em `GET /api/v3/nomes/2022/localidade/{id}` e renderiza os grupos `homens`, `mulheres` e `sobrenomes`.

Os rankings seguem a ordem fornecida pela API, com as frequências formatadas em português do Brasil. Os dados são consultados quando o usuário usa o app e representam o Censo 2022.

[Documentação do IBGE](https://servicodados.ibge.gov.br/api/docs) · [API de Localidades](https://servicodados.ibge.gov.br/api/docs/localidades)
