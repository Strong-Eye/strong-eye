let slaModel = require("../models/slaModel");

function buscarcontrato(req, res) {
    let id_empresa = req.params.idEmpresa;

    slaModel.buscarcontrato(id_empresa)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado[0]);
            } else {
                res.status(204).send("Nenhum contrato encontrado");
            }
        }).catch(function (erro) {
            console.log("Houve um erro ao buscar o contrato: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarmes(req, res) {
    let id_empresa = req.params.idEmpresa;

    slaModel.buscarmes(id_empresa)
        .then(function (resultado) {
            res.status(200).json(resultado[0]);
        }).catch(function (erro) {
            console.log("Houve um erro ao buscar os dados do mês: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscartrechos(req, res) {
    let id_empresa = req.params.idEmpresa;

    slaModel.buscartrechos(id_empresa)
        .then(function (resultado) {
            res.status(200).json(resultado);
        }).catch(function (erro) {
            console.log("Houve um erro ao buscar os trechos: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarhistorico(req, res) {
    let id_empresa = req.params.idEmpresa;

    slaModel.buscarhistorico(id_empresa)
        .then(function (resultado) {
            res.status(200).json(resultado);
        }).catch(function (erro) {
            console.log("Houve um erro ao buscar o histórico: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function buscarprazos(req, res) {
    let id_empresa = req.params.idEmpresa;

    slaModel.buscarprazos(id_empresa)
        .then(function (resultado) {
            res.status(200).json(resultado);
        }).catch(function (erro) {
            console.log("Houve um erro ao buscar os prazos: ", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function salvarcontrato(req, res) {
    let id_empresa = req.body.idEmpresaServer;
    let meta_disponibilidade = req.body.metaDisponibilidadeServer;
    let meta_prazo = req.body.metaPrazoServer;
    let multa_por_hora = req.body.multaPorHoraServer;
    let multa_por_chamado = req.body.multaPorChamadoServer;
    let prazo_alta = req.body.prazoAltaServer;
    let prazo_media = req.body.prazoMediaServer;
    let prazo_baixa = req.body.prazoBaixaServer;

    if (id_empresa == undefined) {
        res.status(400).send("A empresa está undefined!");
    } else if (meta_disponibilidade == undefined) {
        res.status(400).send("A meta de disponibilidade está undefined!");
    } else if (meta_prazo == undefined) {
        res.status(400).send("A meta de prazo está undefined!");
    } else if (multa_por_hora == undefined) {
        res.status(400).send("A multa por hora está undefined!");
    } else if (multa_por_chamado == undefined) {
        res.status(400).send("A multa por chamado está undefined!");
    } else if (prazo_alta == undefined || prazo_media == undefined || prazo_baixa == undefined) {
        res.status(400).send("Os prazos das prioridades estão undefined!");
    } else {
        slaModel.salvarcontrato(id_empresa, meta_disponibilidade, meta_prazo, multa_por_hora, multa_por_chamado)
            .then(function () {
                return slaModel.salvarprazos(id_empresa, prazo_alta, prazo_media, prazo_baixa);
            })
            .then(function () {
                res.status(200).send("Contrato salvo com sucesso!");
            }).catch(function (erro) {
                console.log("Houve um erro ao salvar o contrato: ", erro.sqlMessage);
                res.status(500).json(erro.sqlMessage);
            });
    }
}

module.exports = {
    buscarcontrato,
    buscarprazos,
    salvarcontrato,
    buscarmes,
    buscartrechos,
    buscarhistorico
};
