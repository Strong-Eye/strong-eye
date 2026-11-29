
var database = require("../database/config");

function buscarMeusRadares(email) {
    var instrucaoSql = `
        SELECT
            r.id,
            r.modelo,
            r.uuid,
            MAX(c.data_criacao) AS horario_alerta,

            CONCAT_WS(
                ', ',
                l.longradouro,
                er.km,
                er.complemento,
                l.bairro,
                l.localidade,
                l.uf
            ) AS endereco,

            CASE
                WHEN MAX(
                    CASE
                        WHEN c.prioridade = 1 THEN 1
                        ELSE 0
                    END
                ) = 1 THEN 'Crítico'

                WHEN MAX(
                    CASE
                        WHEN c.prioridade = 2 THEN 1
                        ELSE 0
                    END
                ) = 1 THEN 'Importante'

                ELSE 'Sem alerta'
            END AS prioridade,

            GROUP_CONCAT(
                DISTINCT comp.nome
                ORDER BY comp.nome
                SEPARATOR ', '
            ) AS componentes,

            CASE
                WHEN SUM(
                    CASE
                        WHEN c.status = 0 THEN 1
                        ELSE 0
                    END
                ) > 0 THEN 'Em andamento'

                WHEN SUM(
                    CASE
                        WHEN c.status = 1 THEN 1
                        ELSE 0
                    END
                ) > 0 THEN 'Concluído'

                ELSE 'Sem chamado'
            END AS status

        FROM tarefas t

        JOIN usuarios u
            ON u.id = t.fk_usuario_designado

        JOIN radares r
            ON r.id = t.fk_radar

        LEFT JOIN endereco_radar er
            ON er.fk_radar = r.id

        LEFT JOIN longradouros l
            ON l.cep = er.fk_endereco

        LEFT JOIN chamados c
            ON c.fk_radar = r.id
            AND c.fk_usuario_responsavel = u.id

        LEFT JOIN componentes comp
            ON comp.id = c.fk_componente

        WHERE u.email = ?
          AND t.status <> 'cancelada'

        GROUP BY
            r.id,
            r.modelo,
            r.uuid,
            l.longradouro,
            er.km,
            er.complemento,
            l.bairro,
            l.localidade,
            l.uf

        ORDER BY r.id;
    `;

    return database.executar(instrucaoSql, [email]);
}


function buscarMediaManutencaoComponente(email, uuid, componente) {
    var instrucaoSql = `
        SELECT
            comp.nome AS componente,
            COUNT(c.id) AS total_concluidos,

            ROUND(
                AVG(
                    TIMESTAMPDIFF(
                        SECOND,
                        c.data_criacao,
                        c.data_resolucao
                    )
                ) / 60,
                2
            ) AS media_minutos

        FROM chamados c

        JOIN radares r
            ON r.id = c.fk_radar

        JOIN usuarios u
            ON u.id = c.fk_usuario_responsavel

        JOIN componentes comp
            ON comp.id = c.fk_componente

        WHERE u.email = ?
          AND r.uuid = ?
          AND comp.nome = ?
          AND c.status = 1
          AND c.data_resolucao IS NOT NULL

        GROUP BY
            comp.id,
            comp.nome;
    `;

    return database.executar(instrucaoSql, [
        email,
        uuid,
        componente
    ]);
}


module.exports = {
    buscarMeusRadares,
    buscarMediaManutencaoComponente
};
