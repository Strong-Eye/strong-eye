
var incidenteModel = require("../models/incidenteModel");

// Converte valores numéricos do MySQL.
// Valores nulos permanecem null.
function numero(valor) {
    if (valor === null || valor === undefined) return null;

    var n = Number(valor);

    return Number.isFinite(n) ? n : null;
}

// Converte datas para ISO.
function paraIso(data) {
    return data ? new Date(data).toISOString() : null;
}

// KPIs gerais.
function kpis(req, res) {
    var empresa = req.body.empresaServer;

    if (!empresa) {
        return res.status(400).send("empresaServer está undefined!");
    }

    Promise.all([
        incidenteModel.buscarTemposMedios(empresa),
        incidenteModel.buscarBaseMtbf(empresa),
        incidenteModel.buscarReincidencias(empresa),
        incidenteModel.buscarTempoMedioEntreChamados(empresa),
        incidenteModel.buscarUltimaAtualizacao(empresa),
        incidenteModel.buscarFalsosAlertas(empresa)
    ])
        .then(function (resultados) {
            var tempos = resultados[0][0] || {};
            var mtbf = resultados[1][0] || {};
            var reinc = resultados[2][0] || {};
            var entre = resultados[3][0] || {};
            var ultima = resultados[4][0] || {};
            var falsos = resultados[5][0] || {};

            // MTBF em horas.
            var minutosOperacao = numero(mtbf.minutosOperacao);
            var falhas = numero(mtbf.falhas);

            var mtbfHoras = null;

            if (
                minutosOperacao !== null &&
                falhas !== null &&
                falhas > 0
            ) {
                mtbfHoras = Math.round(
                    (minutosOperacao / 60 / falhas) * 10
                ) / 10;
            }

            // Percentual de falsos alertas.
            var totalAlertas = numero(falsos.totalAlertas) || 0;
            var quantidadeFalsos = numero(falsos.falsosAlertas) || 0;

            var falsosAlertasPct = totalAlertas > 0
                ? Math.round(
                    (quantidadeFalsos / totalAlertas) * 1000
                ) / 10
                : 0;

            res.json({
                janelaDias: incidenteModel.JANELA_KPI_DIAS,

                // Indicadores de tempo.
                mttdMin: numero(tempos.mttdMin),
                mttaMin: numero(tempos.mttaMin),
                mttrMin: numero(tempos.mttrMin),
                mtbfHoras: mtbfHoras,

                // Indicadores de alertas e reincidências.
                falsosAlertasPct: falsosAlertasPct,
                reincidenciasRadares: numero(reinc.radares),

                // Intervalo entre chamados.
                tempoMedioEntreChamadosMin: numero(entre.minutos),

                atualizadoEm: paraIso(ultima.atualizadoEm)
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar KPIs de incidentes:", erro);

            res.status(500).json({
                mensagem: "Erro ao buscar os KPIs de incidentes."
            });
        });
}

// Alertas, chamados e resolvidos nas últimas 24 horas.
function alertas24h(req, res) {
    var empresa = req.body.empresaServer;

    if (!empresa) {
        return res.status(400).send("empresaServer está undefined!");
    }

    Promise.all([
        incidenteModel.buscarAlertas24h(empresa),
        incidenteModel.buscarUltimaAtualizacao(empresa)
    ])
        .then(function (resultados) {
            var linha = resultados[0][0] || {};
            var ultima = resultados[1][0] || {};

            res.json({
                alertas: numero(linha.alertas),
                chamados: numero(linha.chamados),
                resolvidos: numero(linha.resolvidos),
                atualizadoEm: paraIso(ultima.atualizadoEm)
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar alertas de 24h:", erro);

            res.status(500).json({
                mensagem: "Erro ao buscar os alertas das últimas 24 horas."
            });
        });
}

// Fila de prioridade dos chamados.
function filaPrioridade(req, res) {
    var empresa = req.body.empresaServer;

    if (!empresa) {
        return res.status(400).send("empresaServer está undefined!");
    }

    var limite = Number(req.body.limite) || 20;

    if (!Number.isInteger(limite) || limite < 1) {
        return res.status(400).send("Limite inválido!");
    }

    incidenteModel.buscarFilaPrioridade(empresa, limite)
        .then(function (resultado) {
            var resposta = resultado.map(function (r) {
                return {
                    radar: r.radar,
                    prioridade: r.prioridade,
                    jira: r.jira,
                    status: r.status
                };
            });

            res.json({
                filaPrioridade: resposta
            });
        })
        .catch(function (erro) {
            console.error("Erro ao buscar fila de prioridade:", erro);

            res.status(500).json({
                mensagem: "Erro ao buscar a fila de prioridade."
            });
        });
}

// Alertas agrupados por componente e hora.
function buscarAlertasPorComponenteHora(req, res) {
    var empresa = req.body.empresaServer;

    if (!empresa) {
        return res.status(400).send("empresaServer está undefined!");
    }

    incidenteModel.buscarAlertasPorComponenteHora(empresa)
        .then(function (resultado) {
            var agrupados = {};

            resultado.forEach(function (linha) {
                if (!agrupados[linha.componente]) {
                    agrupados[linha.componente] = [];
                }

                agrupados[linha.componente].push({
                horario: String(
                    (new Date().getHours() - Number(linha.hora) + 24) % 24
                ).padStart(2, "0") + ":00",

                    valor: numero(linha.quantidade)
                });
            });

            var json = Object.entries(agrupados).map(
                function ([componente, leituras]) {
                    return {
                        [componente]: leituras
                    };
                }
            );

            res.status(200).json(json);
        })
        .catch(function (erro) {
            console.error(
                "Erro ao buscar alertas por componente e hora:",
                erro
            );

            res.status(500).json({
                mensagem: "Erro ao buscar alertas por componente e hora."
            });
        });
}

// Causas dos incidentes.

function causasIncidentes(req, res) {
    var idEmpresa = req.body.empresaServer;

    incidenteModel.buscarCausasIncidentes(idEmpresa)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.error("Erro ao buscar chamados por componente:", erro);
            res.status(500).json(erro);
        });
}


module.exports = {
    kpis,
    alertas24h,
    filaPrioridade,
    buscarAlertasPorComponenteHora,
    causasIncidentes
};
