let express = require("express");
let router = express.Router();

let slaController = require("../controllers/slaController");

router.get("/contrato/:idEmpresa", function (req, res) {
    slaController.buscarcontrato(req, res);
});

router.get("/mes/:idEmpresa", function (req, res) {
    slaController.buscarmes(req, res);
});

router.get("/trechos/:idEmpresa", function (req, res) {
    slaController.buscartrechos(req, res);
});

router.get("/historico/:idEmpresa", function (req, res) {
    slaController.buscarhistorico(req, res);
});

router.get("/prazos/:idEmpresa", function (req, res) {
    slaController.buscarprazos(req, res);
});

router.post("/salvarContrato", function (req, res) {
    slaController.salvarcontrato(req, res);
});

module.exports = router;
