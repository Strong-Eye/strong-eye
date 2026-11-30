var database = require("../database/config");

// Janelas de tempo (configuráveis num lugar só)
var JANELA_KPI_DIAS = 30;
var JANELA_REINCIDENCIA_DIAS = 7;

// MTTD, MTTA e MTTR em minutos (média dos chamados da janela de 30 dias).
// Primeiro alerta do chamado = menor data_alerta ligada a ele em alertas_chamados.
function buscarTemposMedios(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTemposMedios():");
    var instrucaoSql = `
        SELECT
            ROUND(AVG(CASE WHEN c.data_criacao >= NOW() - INTERVAL ${JANELA_KPI_DIAS} DAY
                THEN TIMESTAMPDIFF(SECOND, c.data_inicio_problema, pa.primeiro_alerta) END) / 60) AS mttdMin,
            ROUND(AVG(CASE WHEN c.data_criacao >= NOW() - INTERVAL ${JANELA_KPI_DIAS} DAY
                THEN TIMESTAMPDIFF(SECOND, pa.primeiro_alerta, c.data_assumido) END) / 60) AS mttaMin,
            ROUND(AVG(CASE WHEN c.data_resolucao >= NOW() - INTERVAL ${JANELA_KPI_DIAS} DAY
                THEN TIMESTAMPDIFF(SECOND, pa.primeiro_alerta, c.data_resolucao) END) / 60) AS mttrMin
        FROM chamados c
        JOIN radares r ON r.id = c.fk_radar
        JOIN (
            SELECT ac.fk_chamado, MIN(a.data_alerta) AS primeiro_alerta
            FROM alertas_chamados ac
            JOIN alertas a ON a.id = ac.fk_alerta
            GROUP BY ac.fk_chamado
        ) pa ON pa.fk_chamado = c.id
        WHERE r.fk_empresa = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

// MTBF: minutos de operação dos radares na janela e nº de falhas (chamados criados na janela).
function buscarBaseMtbf(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarBaseMtbf():");
    var instrucaoSql = `
        SELECT
            (SELECT SUM(rd.minutos_previstos - rd.minutos_sem_leitura - rd.minutos_manutencao)
               FROM resumo_diario_radar rd
               JOIN radares r ON r.id = rd.fk_radar
              WHERE r.fk_empresa = ?
                AND rd.data_referencia >= CURDATE() - INTERVAL ${JANELA_KPI_DIAS} DAY) AS minutosOperacao,
            (SELECT COUNT(*)
               FROM chamados c
               JOIN radares r ON r.id = c.fk_radar
              WHERE r.fk_empresa = ?
                AND c.data_criacao >= NOW() - INTERVAL ${JANELA_KPI_DIAS} DAY) AS falhas;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa, id_empresa]);
}

// Reincidências: radares com 2 ou mais chamados no mesmo componente em 7 dias.
function buscarReincidencias(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarReincidencias():");
    var instrucaoSql = `
        SELECT COUNT(DISTINCT fk_radar) AS radares
        FROM (
            SELECT c.fk_radar, c.fk_componente
            FROM chamados c
            JOIN radares r ON r.id = c.fk_radar
            WHERE r.fk_empresa = ?
              AND c.data_criacao >= NOW() - INTERVAL ${JANELA_REINCIDENCIA_DIAS} DAY
            GROUP BY c.fk_radar, c.fk_componente
            HAVING COUNT(*) >= 2
        ) reincidentes;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

// Tempo médio entre chamados consecutivos (30 dias), em minutos. Requer MySQL 8 (LAG).
function buscarTempoMedioEntreChamados(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTempoMedioEntreChamados():");
    var instrucaoSql = `
        SELECT ROUND(AVG(intervalo)) AS minutos
        FROM (
            SELECT TIMESTAMPDIFF(SECOND,
                       LAG(c.data_criacao) OVER (ORDER BY c.data_criacao),
                       c.data_criacao) / 60 AS intervalo
            FROM chamados c
            JOIN radares r ON r.id = c.fk_radar
            WHERE r.fk_empresa = ?
              AND c.data_criacao >= NOW() - INTERVAL ${JANELA_KPI_DIAS} DAY
        ) t;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

// Última sincronização com o Jira (base do selo "desatualizado").
function buscarUltimaAtualizacao(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarUltimaAtualizacao():");
    var instrucaoSql = `
        SELECT MAX(c.data_atualizacao) AS atualizadoEm
        FROM chamados c
        JOIN radares r ON r.id = c.fk_radar
        WHERE r.fk_empresa = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

// Card "Alertas (24h)".
function buscarAlertas24h(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarAlertas24h():");
    var instrucaoSql = `
        SELECT
            (SELECT COUNT(*)
               FROM alertas a
               JOIN radares r ON r.id = a.fk_radar
              WHERE r.fk_empresa = ?
                AND a.data_alerta >= NOW() - INTERVAL 24 HOUR
                AND a.data_alerta <= NOW()
            ) AS alertas,
            (SELECT COUNT(*)
               FROM chamados c
               JOIN radares r ON r.id = c.fk_radar
              WHERE r.fk_empresa = ?
                AND c.data_criacao >= NOW() - INTERVAL 24 HOUR
                AND c.data_criacao <= NOW()
            ) AS chamados,
            (SELECT COUNT(*)
               FROM chamados c
               JOIN radares r ON r.id = c.fk_radar
              WHERE r.fk_empresa = ?
                AND c.data_resolucao >= NOW() - INTERVAL 24 HOUR
                AND c.data_resolucao <= NOW()
            ) AS resolvidos;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa, id_empresa, id_empresa]);
}

// Fila de prioridade: radares com chamados ordenados por prioridade e data
function buscarFilaPrioridade(id_empresa, limite = 20) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTemposMedios():");
    var instrucaoSql = `
        SELECT r.nome AS radar, c.prioridade AS prioridade, c.jira_key AS jira, c.status AS status
        FROM chamados c
        JOIN radares r ON r.id = c.fk_radar
        WHERE r.fk_empresa = ?
          AND (c.status IS NULL OR c.status <> 'closed')
        ORDER BY c.prioridade ASC, c.data_criacao ASC
        LIMIT ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa, limite]);
}

// Alertas por hora (últimas 24h)
function buscarAlertasPorComponenteHora(idEmpresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTemposMedios():");
    const instrucao = `
        WITH RECURSIVE horas AS (
            SELECT 0 AS hora
            UNION ALL
            SELECT hora + 1
            FROM horas
            WHERE hora < 23
        )
        SELECT
            c.nome AS componente,
            h.hora,
            COUNT(a.id) AS quantidade
        FROM componentes c
        CROSS JOIN horas h
        LEFT JOIN alertas a
            ON a.fk_componente = c.id
            AND a.data_alerta >= NOW() - INTERVAL 24 HOUR
            AND a.data_alerta <= NOW()
            AND TIMESTAMPDIFF(
                HOUR,
                a.data_alerta,
                NOW()
            ) = h.hora
            AND EXISTS (
                SELECT 1
                FROM radares r
                WHERE r.id = a.fk_radar
                  AND r.fk_empresa = ?
            )
        GROUP BY c.id, c.nome, h.hora
        ORDER BY c.id, h.hora;
    `;

    return database.executar(instrucao, [idEmpresa]);
}

// Causa dos incidentes (últimos 30 dias)
function buscarCausasIncidentes(idEmpresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTemposMedios():");
    var instrucao = `
        SELECT
            COALESCE(comp.nome, 'Sem componente') AS componente,
            COUNT(ch.id) AS total
        FROM chamados ch
        JOIN radares r
            ON r.id = ch.fk_radar
        LEFT JOIN componentes comp
            ON comp.id = ch.fk_componente
        WHERE r.fk_empresa = ?
          AND ch.data_criacao >= NOW() - INTERVAL 30 DAY
          AND ch.data_criacao <= NOW()
        GROUP BY comp.id, comp.nome
        ORDER BY total DESC;
    `;

    return database.executar(instrucao, [idEmpresa]);
}

function buscarFalsosAlertas(id_empresa) {
    console.log("ACESSEI O INCIDENTE MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function buscarTemposMedios():");
    var instrucaoSql = `
        SELECT
            COUNT(*) AS totalAlertas,
            SUM(
                CASE
                    WHEN NOT EXISTS (
                        SELECT 1
                        FROM alertas_chamados ac
                        WHERE ac.fk_alerta = a.id
                    )
                    THEN 1
                    ELSE 0
                END
            ) AS falsosAlertas
        FROM alertas a
        JOIN radares r ON r.id = a.fk_radar
        WHERE r.fk_empresa = ?
          AND a.data_alerta >= NOW() - INTERVAL 30 DAY;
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
    buscarAlertasPorComponenteHora,
    buscarCausasIncidentes,
    buscarFalsosAlertas
};