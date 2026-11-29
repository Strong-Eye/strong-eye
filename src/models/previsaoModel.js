
const axios = require("axios");

const API_URL = process.env.API_URL;

async function buscarLeituras(id_empresa) {
    const resposta = await axios.get(
        `${API_URL}/empresas/${id_empresa}/leitura`
    );

    return resposta.data;
}

async function buscarPrevisoes(id_empresa) {
    const resposta = await axios.get(
        `${API_URL}/empresas/${id_empresa}/previsao`
    );

    return resposta.data;
}

module.exports = {
    buscarLeituras,
    buscarPrevisoes
};
