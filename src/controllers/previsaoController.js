
var previsaoModel = require("../models/previsaoModel");

async function atualizarDados(req, res) {

    var id_empresa = req.params.id_empresa;
    var id_radar = req.params.id_radar;

    if (!id_empresa || !id_radar) {
        return res.status(400).json({
            error: "Informe a empresa e o radar"
        });
    }

    try {
        const [leitura, previsao] = await Promise.all([
            previsaoModel.buscarLeituras(id_empresa),
            previsaoModel.buscarPrevisoes(id_empresa)
        ]);

        res.status(200).json({
            leitura: leitura,
            previsao: previsao
        });

    } catch (erro) {
        console.error("Erro ao consultar API externa:", erro);
        res.status(502).json({ error: "Erro ao consultar a API externa" });
    }
}

module.exports = {
    atualizarDados
};
