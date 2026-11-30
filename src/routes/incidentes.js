var express = require("express");
var router = express.Router();

var incidenteController = require("../controllers/incidenteController");

//Recebendo os dados do html e direcionando para as funções de incidenteController.js

router.post("/kpis", function (req, res) {
    incidenteController.kpis(req, res);
});

router.post("/alertas24h", function (req, res) {
    incidenteController.alertas24h(req, res);
});

router.post("/filaPrioridade", function (req, res) {
    incidenteController.filaPrioridade(req, res);
});

router.post("/alertasPorHora", function (req, res) {
    incidenteController.buscarAlertasPorComponenteHora(req, res);
});

router.post("/causasIncidentes", function (req, res) {
    incidenteController.causasIncidentes(req, res);
});

module.exports = router;
