var express = require("express");
var router = express.Router();

var previsaoController = require("../controllers/previsaoController");

router.get("/atualizarDados/:id_empresa/:id_radar", function (req, res) {
    previsaoController.atualizarDados(req, res);
});

module.exports = router;