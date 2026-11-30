let database = require("../database/config");

function buscarcontrato(id_empresa) {
    let instrucaoSql = `
        SELECT meta_disponibilidade, meta_prazo, multa_por_hora, multa_por_chamado
        FROM contratos_sla
        WHERE fk_empresa = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

function buscarmes(id_empresa) {
    let instrucaoSql = `
        SELECT
            (SELECT COUNT(*) FROM radares
                WHERE fk_empresa = ? AND status = 1) AS qtd_radares,
            DAY(LAST_DAY(CURDATE())) AS dias_do_mes,
            DAY(CURDATE()) AS dias_decorridos,
            (SELECT IFNULL(SUM(rd.minutos_sem_leitura), 0) / 60
                FROM resumo_diario_radar rd
                JOIN radares r ON r.id = rd.fk_radar
                WHERE r.fk_empresa = ? AND rd.data_referencia >= DATE_FORMAT(CURDATE(), '%Y-%m-01')) AS horas_fora,
            (SELECT COUNT(*)
                FROM chamados c
                JOIN radares r ON r.id = c.fk_radar
                WHERE r.fk_empresa = ? AND c.data_criacao >= DATE_FORMAT(CURDATE(), '%Y-%m-01') AND c.data_criacao <= NOW()) AS total_chamados,
            (SELECT COUNT(*)
                FROM chamados c
                JOIN radares r ON r.id = c.fk_radar
                JOIN contratos_sla ct ON ct.fk_empresa = r.fk_empresa
                JOIN prazos_sla p ON p.fk_contrato = ct.id AND p.prioridade = c.prioridade
                WHERE r.fk_empresa = ? AND c.data_criacao >= DATE_FORMAT(CURDATE(), '%Y-%m-01') AND c.data_criacao <= NOW()
                AND TIMESTAMPDIFF(MINUTE, c.data_criacao, IFNULL(c.data_resolucao, NOW())) <= p.prazo_horas * 60) AS chamados_no_prazo;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa, id_empresa, id_empresa, id_empresa]);
}

function buscartrechos(id_empresa) {
    let instrucaoSql = `
        SELECT
            l.longradouro AS trecho,
            COUNT(DISTINCT r.id) AS qtd_radares,
            IFNULL(SUM(rd.minutos_sem_leitura), 0) / 60 AS horas_fora
        FROM radares r
        JOIN endereco_radar er ON er.fk_radar = r.id
        JOIN longradouros l ON l.cep = er.fk_endereco
        LEFT JOIN resumo_diario_radar rd ON rd.fk_radar = r.id
            AND rd.data_referencia >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
        WHERE r.fk_empresa = ?
        GROUP BY l.longradouro
        ORDER BY horas_fora DESC;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

function buscarhistorico(id_empresa) {
    let instrucaoSql = `
        SELECT
            DATE_FORMAT(rd.data_referencia, '%Y-%m') AS mes,
            100 - SUM(rd.minutos_sem_leitura)
                / ((SELECT COUNT(*) FROM radares WHERE fk_empresa = ? AND status = 1) * DAY(LAST_DAY(MIN(rd.data_referencia))) * 1440)
                * 100 AS disponibilidade
        FROM resumo_diario_radar rd
        JOIN radares r ON r.id = rd.fk_radar
        WHERE r.fk_empresa = ?
        AND rd.data_referencia >= DATE_FORMAT(CURDATE() - INTERVAL 5 MONTH, '%Y-%m-01')
        AND rd.data_referencia < DATE_FORMAT(CURDATE(), '%Y-%m-01')
        GROUP BY DATE_FORMAT(rd.data_referencia, '%Y-%m')
        ORDER BY mes;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa, id_empresa]);
}

function buscarprazos(id_empresa) {
    let instrucaoSql = `
        SELECT p.prioridade, p.prazo_horas
        FROM prazos_sla p
        JOIN contratos_sla ct ON ct.id = p.fk_contrato
        WHERE ct.fk_empresa = ?
        ORDER BY p.prioridade;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

function salvarcontrato(id_empresa, meta_disponibilidade, meta_prazo, multa_por_hora, multa_por_chamado) {
    let instrucaoSql = `
        INSERT INTO contratos_sla (fk_empresa, meta_disponibilidade, meta_prazo, multa_por_hora, multa_por_chamado)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            meta_disponibilidade = VALUES(meta_disponibilidade),
            meta_prazo = VALUES(meta_prazo),
            multa_por_hora = VALUES(multa_por_hora),
            multa_por_chamado = VALUES(multa_por_chamado);
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa, meta_disponibilidade, meta_prazo, multa_por_hora, multa_por_chamado]);
}

function salvarprazos(id_empresa, prazo_alta, prazo_media, prazo_baixa) {
    let instrucaoSql = `
        INSERT INTO prazos_sla (fk_contrato, prioridade, prazo_horas)
        VALUES
            ((SELECT id FROM contratos_sla WHERE fk_empresa = ?), 1, ?),
            ((SELECT id FROM contratos_sla WHERE fk_empresa = ?), 2, ?),
            ((SELECT id FROM contratos_sla WHERE fk_empresa = ?), 3, ?)
        ON DUPLICATE KEY UPDATE prazo_horas = VALUES(prazo_horas);
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa, prazo_alta, id_empresa, prazo_media, id_empresa, prazo_baixa]);
}

module.exports = {
    buscarcontrato,
    buscarprazos,
    salvarcontrato,
    salvarprazos,
    buscarmes,
    buscartrechos,
    buscarhistorico
};
