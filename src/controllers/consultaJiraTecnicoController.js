
var consultaJiraTecnicoModel = require("../models/consultaJiraTecnicoModel");

function buscarMeusRadares(req, res) {
    var email = req.params.email;

    consultaJiraTecnicoModel.buscarMeusRadares(email)
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).send();
            }
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro);
        });
}

function buscarMediaManutencaoTecnico(req, res) {
    var email = req.params.email;
    var uuid = req.query.uuid;
    var componente = req.query.componente;

    consultaJiraTecnicoModel.buscarMediaManutencaoComponente(
        email,
        uuid,
        componente
    )
        .then(function (resultado) {
            if (resultado.length > 0) {
                res.status(200).json(resultado);
            } else {
                res.status(204).send();
            }
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro);
        });
}

module.exports = {
    buscarMeusRadares,
    buscarMediaManutencaoTecnico
};
