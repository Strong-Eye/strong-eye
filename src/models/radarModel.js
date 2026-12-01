var database = require("../database/config");

// parte gui

function listar(id_empresa) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():");
    var instrucaoSql = `
SELECT r.id,
       r.nome,
       r.modelo,
       r.status,
       r.data_cadastro,
       CONCAT(
           COALESCE(MAX(l.longradouro), ''),
           ' - ',
           COALESCE(MAX(l.bairro), ''),
           ' - ',
           COALESCE(MAX(er.km), ''),
           IF(MAX(er.complemento) IS NOT NULL, CONCAT(' (', MAX(er.complemento), ')'), '')
       ) AS endereco,
       MAX(CASE WHEN c.nome = 'cpu' THEN lr.valor_ultima_leitura END) AS cpu,
       MAX(CASE WHEN c.nome = 'ram' THEN lr.valor_ultima_leitura END) AS ram,
       MAX(CASE WHEN c.nome = 'disco' THEN lr.valor_ultima_leitura END) AS disco,
       MAX(CASE WHEN c.nome = 'rede' THEN lr.valor_ultima_leitura END) AS rede,
       DATE_FORMAT(MAX(lr.data_leitura), '%Y-%m-%d %H:%i:%s') AS ultima_leitura
    FROM radares r
    LEFT JOIN endereco_radar er ON er.fk_radar = r.id
    LEFT JOIN longradouros l ON l.cep = er.fk_endereco
    LEFT JOIN leituras_radar lr ON lr.fk_radar = r.id
    LEFT JOIN componentes c ON c.id = lr.fk_componente
    WHERE r.fk_empresa = ?
    GROUP BY r.id, r.nome, r.modelo, r.status, r.data_cadastro;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [id_empresa]);
}

function listarParams(id_radar) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():");
    
    // Insira exatamente a query do banco aqui, lembrando da nomenclatura exata nos valores
    //  e na ordem de inserção dos dados.
    var instrucaoSql = `SELECT * FROM parametros WHERE fk_radar = ${id_radar};`;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function alterar(componente_id,valor,valorValor,radar) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():");
    
    // Insira exatamente a query do banco aqui, lembrando da nomenclatura exata nos valores
    //  e na ordem de inserção dos dados.
    var instrucaoSql = `UPDATE parametros SET ${valor} = ${valorValor} WHERE fk_componente = ${componente_id} AND fk_radar = ${radar}; `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function alterarStatus(uuid, valor) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():");
    
    // Insira exatamente a query do banco aqui, lembrando da nomenclatura exata nos valores
    //  e na ordem de inserção dos dados.
    var instrucaoSql = `UPDATE radares SET status = ${valor} WHERE id = ${uuid}; `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function remover(uuid) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():");
    
    // Insira exatamente a query do banco aqui, lembrando da nomenclatura exata nos valores
    //  e na ordem de inserção dos dados.
    var instrucaoSql = `DELETE FROM radares WHERE id = ${uuid};`;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

function removerAll(id_empresa) {
    console.log("ACESSEI O USUARIO MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function cadastrar():");
    
    // Insira exatamente a query do banco aqui, lembrando da nomenclatura exata nos valores
    //  e na ordem de inserção dos dados.
    var instrucaoSql = `DELETE FROM radares WHERE fk_empresa = ${id_empresa};`;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// parte matheus

function buscarLongradouroPorCep(cep) {
    console.log("ACESSEI O AVISO  MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function listar()");
    var instrucaoSql = `
        SELECT * FROM longradouros
            WHERE cep = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [cep]);
}

function inserirLongradouro(cep, longradouro, bairro, localidade, uf, estado) {
    console.log("ACESSEI O AVISO  MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function listar()");
        var instrucaoSql = `
            INSERT INTO longradouros (cep, longradouro, bairro, localidade, uf, estado) VALUES
                (?, ?, ?, ?, ?, ?);
        `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [cep, longradouro, bairro, localidade, uf, estado]);
}

function buscarRadarPorUuid(uuid) {
    console.log("ACESSEI O AVISO  MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function listar()");
    var instrucaoSql = `
        SELECT * FROM radares
        WHERE uuid = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [uuid]);
}

function buscarRadarPorId(id, fk_empresa) {
    var instrucaoSql = `
        SELECT * FROM radares
        WHERE id = ? AND fk_empresa = ?;
    `;
    return database.executar(instrucaoSql, [id, fk_empresa]);
}

function inserirRadar(fk_empresa, uuid, modelo) {
    console.log("ACESSEI O AVISO  MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function listar()");
    var instrucaoSql = `
        INSERT INTO radares (fk_empresa, uuid, modelo) VALUES 
	        (?, ?, ?);
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [fk_empresa, uuid, modelo]);
}

function inserirEnderecoRadar(fk_radar, fk_endereco, km, complemento) {
    console.log("ACESSEI O AVISO  MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function listar()");
    var instrucaoSql = `
        INSERT INTO endereco_radar (fk_radar, fk_endereco, km, complemento) VALUES 
	        (?, ?, ?, ?);
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [fk_radar, fk_endereco, km, complemento]);
}

function inserirParametros(fk_componente, fk_radar, valor_maximo, valor_minimo) {
    console.log("ACESSEI O AVISO  MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function listar()");
    var instrucaoSql = `
        INSERT INTO parametros (fk_componente, fk_radar, valor_maximo, valor_minimo) VALUES 
	        (?, ?, ?, ?);
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [fk_componente, fk_radar, valor_maximo, valor_minimo]);
}

function buscarParametros(fk_radar) {
    console.log("ACESSEI O AVISO  MODEL \n \n\t\t >> Se aqui der erro de 'Error: connect ECONNREFUSED',\n \t\t >> verifique suas credenciais de acesso ao banco\n \t\t >> e se o servidor de seu BD está rodando corretamente. \n\n function listar()");
    var instrucaoSql = `
        SELECT * FROM parametros p INNER JOIN componentes c ON p.fk_componente = c.id WHERE p.fk_radar = ?; 
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [fk_radar]);
}

function alterarParametros(fk_componente, fk_radar, valor_chamado, valor_alerta) {
    var instrucao = `
        UPDATE parametros
        SET valor_chamado = ${Number(valor_chamado)}, valor_alerta = ${Number(valor_alerta)}
        WHERE fk_componente = ${Number(fk_componente)} AND fk_radar = ${Number(fk_radar)};
    `;
    console.log("Executando a instrução SQL: \n" + instrucao);
    return database.executar(instrucao);
}

module.exports = {
    buscarLongradouroPorCep,
    inserirLongradouro, 
    buscarRadarPorUuid, 
    buscarRadarPorId,
    inserirRadar,
    inserirEnderecoRadar,
    buscarParametros,
    inserirParametros,
    listar,
    alterar,
    remover,
    removerAll,
    alterarStatus,
    listarParams,
    alterarParametros
};