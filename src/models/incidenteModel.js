var database = require("../database/config");

// Janelas de tempo (configuráveis num lugar só)
var JANELA_KPI_DIAS = 30;
var JANELA_REINCIDENCIA_DIAS = 7;

// MTTD, MTTA e MTTR em minutos (média dos chamados da janela de 30 dias).
// Primeiro alerta do chamado = menor data_alerta ligada a ele em alertas_chamados.
function buscarTemposMedios(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTemposMedios():");
    var instrucaoSql = `

    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

// MTBF: minutos de operação dos radares na janela e nº de falhas (chamados criados na janela).
function buscarBaseMtbf(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarBaseMtbf():");
    var instrucaoSql = `

    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa, id_empresa]);
}

// Reincidências: radares com 2 ou mais chamados no mesmo componente em 7 dias.
function buscarReincidencias(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarReincidencias():");
    var instrucaoSql = `

    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

// Tempo médio entre chamados consecutivos (30 dias), em minutos. Requer MySQL 8 (LAG).
function buscarTempoMedioEntreChamados(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTempoMedioEntreChamados():");
    var instrucaoSql = `

    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

// Última sincronização com o Jira (base do selo "desatualizado").
function buscarUltimaAtualizacao(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarUltimaAtualizacao():");
    var instrucaoSql = `

    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

// Card "Alertas (24h)".
function buscarAlertas24h(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarAlertas24h():");
    var instrucaoSql = `

    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa, id_empresa, id_empresa]);
}

// Fila de prioridade: radares com chamados ordenados por prioridade e data
function buscarFilaPrioridade(id_empresa, limite = 20) {
    console.log("ACESSEI O INCIDENTE MODEL - buscarFilaPrioridade");
    var instrucaoSql = `

    `;

    return database.executar(instrucao, [idEmpresa]);
}

// Causa dos incidentes (últimos 30 dias)
function buscarCausasIncidentes(idEmpresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTemposMedios():");
    var instrucao = `

    `;

    return database.executar(instrucao, [idEmpresa]);
}

function buscarFalsosAlertas(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTemposMedios():");
    var instrucaoSql = `

    `;

    return database.executar(instrucaoSql, [id_empresa]);
}

module.exports = {
    JANELA_KPI_DIAS,
    JANELA_REINCIDENCIA_DIAS,
    buscarTemposMedios,
    buscarBaseMtbf,
    buscarReincidencias,
    buscarTempoMedioEntreChamados,
    buscarUltimaAtualizacao,
    buscarAlertas24h,
    buscarFilaPrioridade,
    buscarCausasIncidentes,
    buscarFalsosAlertas
};