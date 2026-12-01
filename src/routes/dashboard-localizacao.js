var express = require("express");
var router = express.Router();

var consultaJiraTecnicoController = require("../controllers/consultaJiraTecnicoController");

router.get("/radares/:email", function (req, res) {
    consultaJiraTecnicoController.buscarMeusRadares(req, res);
});

router.get("/media-manutencao/:email", function (req, res) {
        consultaJiraTecnicoController.buscarMediaManutencaoTecnico(req, res);
    }
);
module.exports = router;
