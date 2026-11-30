//var ambiente_processo = 'desenvolvimento';
// var ambiente_processo = 'producao';
var ambiente_processo = 'producao';

var caminho_env = ambiente_processo === 'producao' ? '.env' : '.env.dev';


require("dotenv").config({ path: caminho_env });

var express = require("express");
var cors = require("cors");
var path = require("path");
var PORTA_APP = process.env.APP_PORT || process.env.PORT || 3333;
var HOST_APP = process.env.APP_HOST || "localhost";

var app = express();

var indexRouter = require("./src/routes/index");
var usuarioRouter = require("./src/routes/usuarios");
var avisosRouter = require("./src/routes/avisos");
var medidasRouter = require("./src/routes/medidas");
var aquariosRouter = require("./src/routes/aquarios");
var empresasRouter = require("./src/routes/empresas");
var radarRouter = require("./src/routes/radar");
var dashboardLocalizacaoRouter = require("./src/routes/dashboard-localizacao")
var incidentesRouter = require("./src/routes/incidentes");
var codigoRouter = require("./src/routes/codigo");
var previsaoRouter = require("./src/routes/previsao");
var slaRouter = require("./src/routes/sla");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

app.use(cors());

app.use("/", indexRouter);
app.use("/usuarios", usuarioRouter);
app.use("/avisos", avisosRouter);
app.use("/medidas", medidasRouter);
app.use("/aquarios", aquariosRouter);
app.use("/empresas", empresasRouter);
app.use("/radar", radarRouter);
app.use("/codigo", codigoRouter);
app.use("/dashboard-localizacao", dashboardLocalizacaoRouter);
app.use("/incidentes", incidentesRouter);
app.use("/previsao", previsaoRouter);
app.use("/sla", slaRouter);

var servidor = app.listen(PORTA_APP, "0.0.0.0", function () {
    console.log(`
    ##   ##  ######   #####             ####       ##     ######     ##              ##  ##    ####    ######  
    ##   ##  ##       ##  ##            ## ##     ####      ##      ####             ##  ##     ##         ##  
    ##   ##  ##       ##  ##            ##  ##   ##  ##     ##     ##  ##            ##  ##     ##        ##   
    ## # ##  ####     #####    ######   ##  ##   ######     ##     ######   ######   ##  ##     ##       ##    
    #######  ##       ##  ##            ##  ##   ##  ##     ##     ##  ##            ##  ##     ##      ##     
    ### ###  ##       ##  ##            ## ##    ##  ##     ##     ##  ##             ####      ##     ##      
    ##   ##  ######   #####             ####     ##  ##     ##     ##  ##              ##      ####    ######  
    \n\n\n                                                                                                 
    Servidor do seu site já está rodando! Acesse o caminho a seguir para visualizar .: http://${HOST_APP}:${PORTA_APP} :. \n\n
    Você está rodando sua aplicação em ambiente de .:${process.env.AMBIENTE_PROCESSO}:. \n\n
    \tSe .:desenvolvimento:. você está se conectando ao banco local. \n
    \tSe .:producao:. você está se conectando ao banco remoto. \n\n
    \t\tPara alterar o ambiente, comente ou descomente as linhas 1 ou 2 no arquivo 'app.js'\n\n`);
});

servidor.on("error", function (erro) {
  if (erro.code === "EADDRINUSE") {
    console.error(
      `Não foi possível iniciar o servidor: a porta ${PORTA_APP} já está em uso.`
    );
  } else {
    console.error("Erro ao iniciar o servidor:", erro);
  }
});
