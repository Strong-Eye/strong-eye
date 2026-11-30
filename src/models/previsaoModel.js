require("dotenv").config({ path: ".env.dev" });
const API_URL = process.env.API_URL;

async function buscarJson(url) {
    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status} ao buscar ${url}`);
    }

    return resposta.json();
}

async function buscarLeituras(id_empresa) {
    return buscarJson(`${API_URL}/empresas/${id_empresa}/leitura`);
}

async function buscarPrevisoes(id_empresa) {
    return buscarJson(`${API_URL}/empresas/${id_empresa}/previsao`);
}

module.exports = {
    buscarLeituras,
    buscarPrevisoes
};