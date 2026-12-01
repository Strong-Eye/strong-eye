	DROP DATABASE IF EXISTS strong_eye;
	CREATE DATABASE IF NOT EXISTS strong_eye;
	USE strong_eye;

	CREATE TABLE empresas (
		id INT NOT NULL AUTO_INCREMENT,
		razao_social VARCHAR(50) NOT NULL,
		nome_fantasia VARCHAR(45),
		cnpj CHAR(14) NOT NULL,
		PRIMARY KEY (id),
		UNIQUE (razao_social),
		UNIQUE (cnpj)
	);
    
	CREATE TABLE integracao_jira (
		id INT NOT NULL AUTO_INCREMENT,
		fk_empresa INT NOT NULL,
		jira_base_url VARCHAR(255) NOT NULL,
		jira_email VARCHAR(255) NOT NULL,
		jira_api_token TEXT NOT NULL,
		jira_project_key VARCHAR(50) NOT NULL,
		jira_issue_type VARCHAR(100) NOT NULL,
		data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		data_atualizacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
		PRIMARY KEY (id),
		UNIQUE (fk_empresa),
		FOREIGN KEY (fk_empresa)
			REFERENCES empresas(id)
			ON DELETE CASCADE
	);

	CREATE TABLE cargos (
		id INT NOT NULL AUTO_INCREMENT,
		nome VARCHAR(45) NOT NULL,
		PRIMARY KEY (id)
	);

	CREATE TABLE longradouros (
		cep CHAR(8) NOT NULL,
		longradouro VARCHAR(45) NOT NULL,
		bairro VARCHAR(45) NOT NULL,
		localidade VARCHAR(45) NOT NULL,
		uf CHAR(2) NOT NULL,
		estado VARCHAR(45) NOT NULL,
		PRIMARY KEY (cep)
	);

	CREATE TABLE componentes (
		id INT NOT NULL AUTO_INCREMENT,
		nome VARCHAR(30) NOT NULL,
		PRIMARY KEY (id),
		UNIQUE (nome)
	);

	CREATE TABLE radares (
		id INT NOT NULL AUTO_INCREMENT,
		fk_empresa INT NOT NULL,
		uuid CHAR(36) NOT NULL,
		nome VARCHAR(50) NOT NULL,
		modelo VARCHAR(50) NOT NULL,
		status TINYINT(1) NOT NULL DEFAULT 1,
		data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY (id),
		UNIQUE (uuid),
		FOREIGN KEY (fk_empresa) REFERENCES empresas(id)
	);

	CREATE TABLE codigo_ativacao (
		id INT NOT NULL AUTO_INCREMENT,
		codigo_ativacao CHAR(5) NOT NULL,
		fk_empresa INT NOT NULL,
		fk_cargo INT NOT NULL,
		ativo TINYINT NOT NULL DEFAULT 1,
		data_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		fk_criado_por_usuario INT NULL,
		PRIMARY KEY (id),
		UNIQUE (codigo_ativacao),
		FOREIGN KEY (fk_empresa) REFERENCES empresas(id),
		FOREIGN KEY (fk_cargo) REFERENCES cargos(id)
	);

	CREATE TABLE usuarios (
		id INT NOT NULL AUTO_INCREMENT,
		nome VARCHAR(50) NOT NULL,
		email VARCHAR(50) NOT NULL,
		senha VARCHAR(255) NOT NULL,
		fk_codigo_ativacao INT NOT NULL,
		data_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY (id),
		UNIQUE (email),
		FOREIGN KEY (fk_codigo_ativacao) REFERENCES codigo_ativacao(id)
	);

	ALTER TABLE codigo_ativacao
	ADD CONSTRAINT fk_codigo_ativacao_usuario
	FOREIGN KEY (fk_criado_por_usuario) REFERENCES usuarios(id);

	CREATE TABLE parametros (
		fk_componente INT NOT NULL,
		fk_radar INT NOT NULL,
		valor_alerta FLOAT NOT NULL,
		valor_chamado FLOAT NOT NULL,
		PRIMARY KEY (fk_componente, fk_radar),
		FOREIGN KEY (fk_componente) REFERENCES componentes(id),
		FOREIGN KEY (fk_radar) REFERENCES radares(id),
		CHECK (valor_alerta < valor_chamado)
	);

	CREATE TABLE endereco_empresa (
		fk_empresa INT NOT NULL,
		fk_endereco CHAR(8) NOT NULL,
		numero VARCHAR(20) NOT NULL,
		complemento VARCHAR(100),
		PRIMARY KEY (fk_empresa, fk_endereco),
		FOREIGN KEY (fk_empresa) REFERENCES empresas(id),
		FOREIGN KEY (fk_endereco) REFERENCES longradouros(cep)
	);

	CREATE TABLE endereco_radar (
		fk_radar INT NOT NULL,
		fk_endereco CHAR(8) NOT NULL,
		km VARCHAR(45) NOT NULL,
		complemento VARCHAR(100),
		PRIMARY KEY (fk_radar, fk_endereco),
		FOREIGN KEY (fk_radar) REFERENCES radares(id),
		FOREIGN KEY (fk_endereco) REFERENCES longradouros(cep)
	);

	CREATE TABLE leituras_radar (
		id INT NOT NULL AUTO_INCREMENT,
		fk_radar INT NOT NULL,
		fk_componente INT NOT NULL,
		valor_ultima_leitura FLOAT NOT NULL,
		data_leitura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY (id),
		UNIQUE (fk_radar, fk_componente),
		FOREIGN KEY (fk_componente, fk_radar)
			REFERENCES parametros(fk_componente, fk_radar)
			ON DELETE CASCADE
	);

	CREATE TABLE alertas (
		id INT NOT NULL AUTO_INCREMENT,
		fk_radar INT NOT NULL,
		fk_componente INT NOT NULL,
		tipo VARCHAR(20) NOT NULL DEFAULT 'limite',
		valor_leitura FLOAT NULL,
		valor_alerta FLOAT NULL,
		data_alerta DATETIME NOT NULL,
		PRIMARY KEY (id),
		FOREIGN KEY (fk_radar) REFERENCES radares(id),
		FOREIGN KEY (fk_componente) REFERENCES componentes(id),
		INDEX idx_alertas_data (data_alerta)
	);

	CREATE TABLE chamados (
		id INT NOT NULL AUTO_INCREMENT,
		jira_key VARCHAR(20) NOT NULL,
		jira_id BIGINT NOT NULL,
		fk_radar INT NOT NULL,
		fk_componente INT NOT NULL,
		fk_usuario_responsavel INT NULL,
		prioridade TINYINT NOT NULL, 
		status TINYINT NOT NULL DEFAULT 0,
		status_jira VARCHAR(50) NULL,
		valor_medido FLOAT NULL,
		valor_chamado FLOAT NULL,
		data_inicio_problema DATETIME NULL,
		data_criacao DATETIME NOT NULL,
		data_assumido DATETIME NULL,
		data_resolucao DATETIME NULL,
		data_atualizacao DATETIME NOT NULL,
		PRIMARY KEY (id),
		UNIQUE (jira_key),
		UNIQUE (jira_id),
		FOREIGN KEY (fk_radar) REFERENCES radares(id),
		FOREIGN KEY (fk_componente) REFERENCES componentes(id),
		FOREIGN KEY (fk_usuario_responsavel) REFERENCES usuarios(id),

		INDEX idx_chamados_status (status, prioridade),
		INDEX idx_chamados_criacao (data_criacao)
	);

	CREATE TABLE alertas_chamados (
		fk_alerta INT NOT NULL,
		fk_chamado INT NOT NULL,
		PRIMARY KEY (fk_alerta, fk_chamado),
		FOREIGN KEY (fk_alerta)
			REFERENCES alertas(id)
			ON DELETE CASCADE,
		FOREIGN KEY (fk_chamado)
			REFERENCES chamados(id)
			ON DELETE CASCADE
	);

	CREATE TABLE contratos_sla (
		id INT NOT NULL AUTO_INCREMENT,
		fk_empresa INT NOT NULL,
		meta_disponibilidade DOUBLE NOT NULL,
		meta_prazo DOUBLE NOT NULL,
		multa_por_hora DOUBLE NOT NULL,
		multa_por_chamado DOUBLE NOT NULL,
		PRIMARY KEY (id),
		UNIQUE (fk_empresa),
		FOREIGN KEY (fk_empresa) REFERENCES empresas(id)
	);

	CREATE TABLE prazos_sla (
		id INT NOT NULL AUTO_INCREMENT,
		fk_contrato INT NOT NULL,
		prioridade TINYINT NOT NULL,
		prazo_horas INT NOT NULL,
		PRIMARY KEY (id),
		UNIQUE (fk_contrato, prioridade),
		FOREIGN KEY (fk_contrato)
			REFERENCES contratos_sla(id)
			ON DELETE CASCADE
	);

	CREATE TABLE resumo_diario_radar (
		fk_radar INT NOT NULL,
		data_referencia DATE NOT NULL,
		minutos_previstos INT NOT NULL DEFAULT 1440,
		minutos_sem_leitura INT NOT NULL DEFAULT 0,
		minutos_manutencao INT NOT NULL DEFAULT 0,
		PRIMARY KEY (fk_radar, data_referencia),
		FOREIGN KEY (fk_radar) REFERENCES radares(id)
	);
    
    INSERT INTO cargos (id, nome) VALUES
(1, 'Gestor'),
(2, 'Tecnico'),
(3, 'Analista');

INSERT INTO componentes (id, nome) VALUES
(1, 'cpu'),
(2, 'ram'),
(3, 'disco'),
(4, 'rede');

INSERT INTO empresas
(id, razao_social, nome_fantasia, cnpj)
VALUES
(1, 'Via Segura LTDA', 'Via Segura', '98765432000199');

INSERT INTO codigo_ativacao
(id, codigo_ativacao, fk_empresa, fk_cargo, ativo)
VALUES
(1, 'BR123', 1, 1, 1),
(2, 'MA456', 1, 2, 1),
(3, 'FE789', 1, 3, 1);

INSERT INTO usuarios
(nome, email, senha, fk_codigo_ativacao)
VALUES
('Bruna Leal', 'bruna@viasegura.com', SHA2('123456', 256), 1),
('Marcos Antonio', 'marcos@viasegura.com', SHA2('123456', 256), 2),
('Felicia Eileen', 'felicia@viasegura.com', SHA2('123456', 256), 3);

-- 1. Insere os códigos de ativação (fk_empresa = 1, fk_cargo = 1, ativo = 0 pois já serão vinculados aos usuários)
INSERT INTO codigo_ativacao (codigo_ativacao, fk_empresa, fk_cargo, ativo) VALUES
('GUI01', 1, 1, 0),
('JHE01', 1, 1, 0),
('MAT01', 1, 1, 0),
('MTV01', 1, 1, 0),
('NIC01', 1, 1, 0),
('RAF01', 1, 1, 0);

-- 2. Insere os usuários vinculando ao id correspondente de cada código
INSERT INTO usuarios (nome, email, senha, fk_codigo_ativacao) VALUES
('Guilherme de Almeida Polizello', 'guilherme.polizello@sptech.school', SHA2('123456', 256), (SELECT id FROM codigo_ativacao WHERE codigo_ativacao = 'GUI01')),
('Jhenifer Rebeca Rangel Tavares', 'jhenifer.tavares@sptech.school', SHA2('123456', 256), (SELECT id FROM codigo_ativacao WHERE codigo_ativacao = 'JHE01')),
('Matheus da Silva Rosa', 'matheus.drosa@sptech.school', SHA2('123456', 256), (SELECT id FROM codigo_ativacao WHERE codigo_ativacao = 'MAT01')),
('Matheus Vizzaccaro Gonçalves', 'matheus.goncalves@sptech.school', SHA2('123456', 256), (SELECT id FROM codigo_ativacao WHERE codigo_ativacao = 'MTV01')),
('Nicholas Visentini dos Santos', 'nicholas.santos@sptech.school', SHA2('123456', 256), (SELECT id FROM codigo_ativacao WHERE codigo_ativacao = 'NIC01')),
('Rafaela Mayumi Wada Fukuda', 'rafaela.fukuda@sptech.school', SHA2('123456', 256), (SELECT id FROM codigo_ativacao WHERE codigo_ativacao = 'RAF01'));

UPDATE codigo_ativacao
SET fk_criado_por_usuario = 1
WHERE id IN (1, 2, 3, 4, 5, 6, 7, 8, 9);

INSERT INTO radares
(fk_empresa, uuid, nome, modelo, status)
VALUES
(1, '3C62D629-93DB-45DC-9700-C113EC94CEF6', 'Radar Via Segura 01', 'Modelo VS-100', 1),
(1, '0A3D4B7F-DC5B-4535-A580-193A62B13BBE', 'Radar Via Segura 02', 'Modelo VS-200', 1),
(1, '14030088-A35E-4234-8E5B-3AD184D8A162', 'Radar Via Segura 03', 'Modelo VS-300', 1);

INSERT INTO parametros
(fk_componente, fk_radar, valor_alerta, valor_chamado)
VALUES
(1, 1, 70, 85),
(2, 1, 72, 87),
(3, 1, 74, 89),
(4, 1, 71, 86),
(1, 2, 73, 88),
(2, 2, 75, 90),
(3, 2, 70, 85),
(4, 2, 72, 87),
(1, 3, 74, 89),
(2, 3, 71, 86),
(3, 3, 73, 88),
(4, 3, 75, 90);

INSERT INTO longradouros
(cep, longradouro, bairro, localidade, uf, estado)
VALUES
('01310100', 'Avenida Paulista', 'Bela Vista', 'Sao Paulo', 'SP', 'Sao Paulo'),
('04578000', 'Avenida dos Bandeirantes', 'Vila Olimpia', 'Sao Paulo', 'SP', 'Sao Paulo'),
('02011000', 'Avenida Cruzeiro do Sul', 'Santana', 'Sao Paulo', 'SP', 'Sao Paulo'),
('01527000', 'Avenida do Estado', 'Cambuci', 'Sao Paulo', 'SP', 'Sao Paulo');


INSERT INTO endereco_radar
(fk_radar, fk_endereco, km, complemento)
VALUES
(1, '04578000', 'KM 5', 'Sentido centro'),
(2, '02011000', 'KM 12', 'Sentido marginal'),
(3, '01527000', 'KM 8', 'Sentido bairro');

INSERT INTO leituras_radar
(fk_radar, fk_componente, valor_ultima_leitura)
VALUES
(1, 1, 65.0),
(1, 2, 72.0),
(1, 3, 48.0),
(1, 4, 55.0),
(2, 1, 80.0),
(2, 2, 68.0),
(2, 3, 59.0),
(2, 4, 55.0),
(3, 1, 74.0),
(3, 2, 68.0),
(3, 3, 91.0),
(3, 4, 63.0);

INSERT INTO integracao_jira (
	fk_empresa,
	jira_base_url,
	jira_email,
	jira_api_token,
	jira_project_key,
	jira_issue_type
) VALUES (
	1,
	'https://rafaela-mayumi.atlassian.net',
	'mayumirafaela0@gmail.com',
	'ATATT3xFfGF0XFmqkuaEgz86lR09Y-cS6TQsg2UIcqkwRWZz71QuhQyfRyyrG1444uRH0Lll5ELXQRbTznEtSjwUJmK6xxBXsnttTuqxYpNz1pC7C_GBqdon2gzQv7_DI4NsUO7XJOIG81dnESEvWDlT0GpLmPBhuETDCAP1lxzDmmIhWg1zNEE=5EE46A52',
	'SUP',
	'Task'
);

-- Dados de incidentes gerados a partir dos CSVs de telemetria (radar1_cpu, radar2_ram, radar3_cpu).
-- Rodar DEPOIS do script-tabelas.sql (banco novo). Horários = horário do CSV - 3h (mesmo padrão dos chamados já existentes).
-- Regra: toda leitura acima de parametros.valor_alerta vira ALERTA; episódio (mesmo radar+componente, alertas a até 30 min)
--        com leitura acima de parametros.valor_chamado vira CHAMADO, com todos os alertas do episódio ligados a ele.
-- Chamados de exemplo usam jira_key 'DEMO-n' (para remover: DELETE FROM chamados WHERE jira_key LIKE 'DEMO-%').
-- Assumido/resolvido NÃO vêm do CSV: são sintéticos e só existem para horários até 29/11/2026 18:58.
USE strong_eye;

INSERT INTO alertas (id, fk_radar, fk_componente, tipo, valor_leitura, valor_alerta, data_alerta) VALUES
(1, 2, 3, 'limite', 89.42, 70, '2026-11-25 02:25:00'),
(2, 2, 1, 'limite', 92.33, 73, '2026-11-25 05:10:00'),
(3, 3, 1, 'limite', 87.65, 74, '2026-11-25 06:00:00'),
(4, 1, 1, 'limite', 90.63, 70, '2026-11-25 11:00:00'),
(5, 1, 2, 'limite', 91.63, 72, '2026-11-25 11:30:00'),
(6, 3, 2, 'limite', 88.28, 71, '2026-11-25 16:15:00'),
(7, 1, 3, 'limite', 93.39, 74, '2026-11-25 17:30:00'),
(8, 3, 3, 'limite', 92.25, 73, '2026-11-25 20:15:00'),
(9, 2, 3, 'limite', 90.65, 70, '2026-11-26 02:55:00'),
(10, 2, 1, 'limite', 92.33, 73, '2026-11-26 07:30:00'),
(11, 3, 2, 'limite', 88.65, 71, '2026-11-26 09:55:00'),
(12, 1, 1, 'limite', 89.2, 70, '2026-11-26 10:35:00'),
(13, 2, 2, 'limite', 92.85, 75, '2026-11-26 11:40:00'),
(14, 3, 1, 'limite', 88.58, 74, '2026-11-26 13:45:00'),
(15, 1, 2, 'limite', 88.64, 72, '2026-11-26 17:15:00'),
(16, 3, 3, 'limite', 91.69, 73, '2026-11-26 20:05:00'),
(17, 2, 3, 'limite', 94.25, 70, '2026-11-26 22:25:00'),
(18, 1, 1, 'limite', 92.32, 70, '2026-11-27 03:20:00'),
(19, 3, 2, 'limite', 92.56, 71, '2026-11-27 03:35:00'),
(20, 3, 3, 'limite', 91.05, 73, '2026-11-27 04:50:00'),
(21, 2, 2, 'limite', 88.6, 75, '2026-11-27 05:55:00'),
(22, 1, 3, 'limite', 90.23, 74, '2026-11-27 14:20:00'),
(23, 1, 2, 'limite', 86.18, 72, '2026-11-27 15:30:00'),
(24, 2, 1, 'limite', 94.56, 73, '2026-11-27 19:00:00'),
(25, 1, 1, 'limite', 88.31, 70, '2026-11-28 00:15:00'),
(26, 1, 2, 'limite', 88.07, 72, '2026-11-28 00:45:00'),
(27, 1, 3, 'limite', 93.84, 74, '2026-11-28 04:40:00'),
(28, 2, 1, 'limite', 91.13, 73, '2026-11-28 05:30:00'),
(29, 2, 3, 'limite', 87.72, 70, '2026-11-28 08:35:00'),
(30, 3, 1, 'limite', 86.17, 74, '2026-11-28 11:55:00'),
(31, 1, 3, 'limite', 92.93, 74, '2026-11-28 21:05:00'),
(32, 2, 2, 'limite', 87.08, 75, '2026-11-28 22:55:00'),
(33, 3, 2, 'limite', 85.75, 71, '2026-11-29 03:15:00'),
(34, 2, 1, 'limite', 92.19, 73, '2026-11-29 03:55:00'),
(35, 3, 3, 'limite', 94.35, 73, '2026-11-29 05:50:00'),
(36, 1, 2, 'limite', 88.4, 72, '2026-11-29 15:50:00'),
(37, 3, 2, 'limite', 89.03, 71, '2026-11-30 02:00:00'),
(38, 1, 2, 'limite', 93.78, 72, '2026-11-30 03:30:00'),
(39, 3, 3, 'limite', 85.57, 73, '2026-11-30 04:55:00'),
(40, 2, 2, 'limite', 75.13, 75, '2026-11-30 07:00:00'),
(41, 2, 2, 'limite', 75.16, 75, '2026-11-30 08:20:00'),
(42, 1, 3, 'limite', 86.94, 74, '2026-11-30 08:45:00'),
(43, 2, 2, 'limite', 75.68, 75, '2026-11-30 08:50:00'),
(44, 2, 2, 'limite', 75.73, 75, '2026-11-30 09:20:00'),
(45, 2, 2, 'limite', 76.11, 75, '2026-11-30 09:25:00'),
(46, 2, 2, 'limite', 75.42, 75, '2026-11-30 09:35:00'),
(47, 2, 2, 'limite', 75.23, 75, '2026-11-30 10:05:00'),
(48, 2, 2, 'limite', 75.5, 75, '2026-11-30 10:15:00'),
(49, 2, 2, 'limite', 75.61, 75, '2026-11-30 10:20:00'),
(50, 2, 2, 'limite', 75.84, 75, '2026-11-30 11:00:00'),
(51, 2, 2, 'limite', 75.19, 75, '2026-11-30 11:15:00'),
(52, 2, 2, 'limite', 75.39, 75, '2026-11-30 11:20:00'),
(53, 2, 2, 'limite', 75.07, 75, '2026-11-30 11:25:00'),
(54, 2, 2, 'limite', 75.32, 75, '2026-11-30 11:30:00'),
(55, 2, 2, 'limite', 75.23, 75, '2026-11-30 11:35:00'),
(56, 2, 2, 'limite', 75.88, 75, '2026-11-30 11:45:00'),
(57, 2, 2, 'limite', 75.61, 75, '2026-11-30 11:50:00'),
(58, 2, 3, 'limite', 95.0, 70, '2026-11-30 12:10:00'),
(59, 2, 2, 'limite', 75.12, 75, '2026-11-30 12:15:00'),
(60, 2, 2, 'limite', 76.42, 75, '2026-11-30 12:40:00'),
(61, 2, 2, 'limite', 75.56, 75, '2026-11-30 12:50:00'),
(62, 2, 2, 'limite', 75.24, 75, '2026-11-30 12:55:00'),
(63, 2, 2, 'limite', 75.8, 75, '2026-11-30 13:00:00'),
(64, 2, 2, 'limite', 75.74, 75, '2026-11-30 13:15:00'),
(65, 2, 2, 'limite', 75.03, 75, '2026-11-30 13:25:00'),
(66, 2, 2, 'limite', 76.36, 75, '2026-11-30 13:45:00'),
(67, 2, 2, 'limite', 92.78, 75, '2026-11-30 13:50:00'),
(68, 2, 2, 'limite', 75.65, 75, '2026-11-30 14:15:00'),
(69, 2, 2, 'limite', 75.01, 75, '2026-11-30 14:40:00'),
(70, 2, 2, 'limite', 75.28, 75, '2026-11-30 14:50:00'),
(71, 2, 2, 'limite', 75.57, 75, '2026-11-30 15:35:00'),
(72, 2, 2, 'limite', 75.96, 75, '2026-11-30 16:00:00'),
(73, 2, 2, 'limite', 75.02, 75, '2026-11-30 16:05:00'),
(74, 2, 2, 'limite', 75.11, 75, '2026-11-30 16:20:00'),
(75, 1, 1, 'limite', 91.48, 70, '2026-11-30 17:10:00'),
(76, 3, 1, 'limite', 91.61, 74, '2026-11-30 21:05:00'),
(77, 2, 1, 'limite', 94.36, 73, '2026-11-30 21:55:00'),
(78, 3, 2, 'limite', 90.66, 71, '2026-11-30 23:15:00'),
(79, 1, 1, 'limite', 93.62, 70, '2026-12-01 02:05:00'),
(80, 2, 2, 'limite', 93.34, 75, '2026-12-01 04:00:00');

INSERT INTO chamados (id, jira_key, jira_id, fk_radar, fk_componente, fk_usuario_responsavel, prioridade, status, status_jira, valor_medido, valor_chamado, data_inicio_problema, data_criacao, data_assumido, data_resolucao, data_atualizacao) VALUES
(1, 'DEMO-1', 900000001, 2, 3, 2, 2, 2, 'Concluído', 89.42, 85, '2026-11-25 02:25:00', '2026-11-25 02:25:02', '2026-11-25 02:33:22', '2026-11-25 05:05:03', '2026-11-25 05:05:03'),
(2, 'DEMO-2', 900000002, 2, 1, 2, 2, 2, 'Concluído', 92.33, 88, '2026-11-25 05:10:00', '2026-11-25 05:10:03', '2026-11-25 05:18:59', '2026-11-25 08:12:38', '2026-11-25 08:12:38'),
(3, 'DEMO-3', 900000003, 1, 1, 2, 2, 2, 'Concluído', 90.63, 85, '2026-11-25 11:00:00', '2026-11-25 11:00:04', '2026-11-25 11:22:30', '2026-11-25 14:03:23', '2026-11-25 14:03:23'),
(4, 'DEMO-4', 900000004, 1, 2, 2, 2, 2, 'Concluído', 91.63, 87, '2026-11-25 11:30:00', '2026-11-25 11:30:01', '2026-11-25 11:50:49', '2026-11-25 14:03:04', '2026-11-25 14:03:04'),
(5, 'DEMO-5', 900000005, 3, 2, 2, 2, 2, 'Concluído', 88.28, 86, '2026-11-25 16:15:00', '2026-11-25 16:15:02', '2026-11-25 16:20:41', '2026-11-25 17:54:33', '2026-11-25 17:54:33'),
(6, 'DEMO-6', 900000006, 1, 3, 2, 2, 2, 'Concluído', 93.39, 89, '2026-11-25 17:30:00', '2026-11-25 17:30:03', '2026-11-25 17:38:31', '2026-11-25 20:04:14', '2026-11-25 20:04:14'),
(7, 'DEMO-7', 900000007, 3, 3, 2, 2, 2, 'Concluído', 92.25, 88, '2026-11-25 20:15:00', '2026-11-25 20:15:04', '2026-11-25 20:30:17', '2026-11-25 22:20:16', '2026-11-25 22:20:16'),
(8, 'DEMO-8', 900000008, 2, 3, 2, 2, 2, 'Concluído', 90.65, 85, '2026-11-26 02:55:00', '2026-11-26 02:55:01', '2026-11-26 03:11:52', '2026-11-26 05:43:32', '2026-11-26 05:43:32'),
(9, 'DEMO-9', 900000009, 2, 1, 2, 2, 2, 'Concluído', 92.33, 88, '2026-11-26 07:30:00', '2026-11-26 07:30:02', '2026-11-26 07:37:48', '2026-11-26 10:20:22', '2026-11-26 10:20:22'),
(10, 'DEMO-10', 900000010, 3, 2, 2, 2, 2, 'Concluído', 88.65, 86, '2026-11-26 09:55:00', '2026-11-26 09:55:03', '2026-11-26 10:09:21', '2026-11-26 12:56:40', '2026-11-26 12:56:40'),
(11, 'DEMO-11', 900000011, 1, 1, 2, 2, 2, 'Concluído', 89.2, 85, '2026-11-26 10:35:00', '2026-11-26 10:35:04', '2026-11-26 10:40:58', '2026-11-26 12:34:27', '2026-11-26 12:34:27'),
(12, 'DEMO-12', 900000012, 2, 2, 2, 2, 2, 'Concluído', 92.85, 90, '2026-11-26 11:40:00', '2026-11-26 11:40:01', '2026-11-26 11:58:06', '2026-11-26 14:47:41', '2026-11-26 14:47:41'),
(13, 'DEMO-13', 900000013, 1, 2, 2, 2, 2, 'Concluído', 88.64, 87, '2026-11-26 17:15:00', '2026-11-26 17:15:02', '2026-11-26 17:35:57', '2026-11-26 20:05:48', '2026-11-26 20:05:48'),
(14, 'DEMO-14', 900000014, 3, 3, 2, 2, 2, 'Concluído', 91.69, 88, '2026-11-26 20:05:00', '2026-11-26 20:05:03', '2026-11-26 20:29:59', '2026-11-26 23:04:15', '2026-11-26 23:04:15'),
(15, 'DEMO-15', 900000015, 2, 3, 2, 2, 0, 'Aberto', 94.25, 85, '2026-11-26 22:25:00', '2026-11-26 22:25:04', '2026-11-26 22:43:40', NULL, '2026-11-26 22:43:40'),
(16, 'DEMO-16', 900000016, 1, 1, 2, 2, 2, 'Concluído', 92.32, 85, '2026-11-27 03:20:00', '2026-11-27 03:20:01', '2026-11-27 03:40:33', '2026-11-27 04:07:09', '2026-11-27 04:07:09'),
(17, 'DEMO-17', 900000017, 3, 2, 2, 2, 2, 'Concluído', 92.56, 86, '2026-11-27 03:35:00', '2026-11-27 03:35:02', '2026-11-27 03:47:51', '2026-11-27 04:20:36', '2026-11-27 04:20:36'),
(18, 'DEMO-18', 900000018, 3, 3, 2, 2, 2, 'Concluído', 91.05, 88, '2026-11-27 04:50:00', '2026-11-27 04:50:03', '2026-11-27 05:11:59', '2026-11-27 08:11:26', '2026-11-27 08:11:26'),
(19, 'DEMO-19', 900000019, 1, 3, 2, 2, 2, 'Concluído', 90.23, 89, '2026-11-27 14:20:00', '2026-11-27 14:20:04', '2026-11-27 14:40:13', '2026-11-27 15:59:07', '2026-11-27 15:59:07'),
(20, 'DEMO-20', 900000020, 2, 1, 2, 2, 2, 'Concluído', 94.56, 88, '2026-11-27 19:00:00', '2026-11-27 19:00:01', '2026-11-27 19:08:41', '2026-11-27 21:29:26', '2026-11-27 21:29:26'),
(21, 'DEMO-21', 900000021, 1, 1, 2, 2, 2, 'Concluído', 88.31, 85, '2026-11-28 00:15:00', '2026-11-28 00:15:02', '2026-11-28 00:37:18', '2026-11-28 02:15:53', '2026-11-28 02:15:53'),
(22, 'DEMO-22', 900000022, 1, 2, 2, 2, 2, 'Concluído', 88.07, 87, '2026-11-28 00:45:00', '2026-11-28 00:45:03', '2026-11-28 01:10:35', '2026-11-28 03:13:02', '2026-11-28 03:13:02'),
(23, 'DEMO-23', 900000023, 1, 3, 2, 2, 0, 'Aberto', 93.84, 89, '2026-11-28 04:40:00', '2026-11-28 04:40:04', '2026-11-28 04:51:22', NULL, '2026-11-28 04:51:22'),
(24, 'DEMO-24', 900000024, 2, 1, 2, 2, 2, 'Concluído', 91.13, 88, '2026-11-28 05:30:00', '2026-11-28 05:30:01', '2026-11-28 05:35:03', '2026-11-28 08:27:32', '2026-11-28 08:27:32'),
(25, 'DEMO-25', 900000025, 2, 3, 2, 2, 2, 'Concluído', 87.72, 85, '2026-11-28 08:35:00', '2026-11-28 08:35:02', '2026-11-28 08:57:01', '2026-11-28 10:08:17', '2026-11-28 10:08:17'),
(26, 'DEMO-26', 900000026, 1, 3, 2, 2, 2, 'Concluído', 92.93, 89, '2026-11-28 21:05:00', '2026-11-28 21:05:03', '2026-11-28 21:25:32', '2026-11-28 23:53:23', '2026-11-28 23:53:23'),
(27, 'DEMO-27', 900000027, 2, 1, 2, 2, 2, 'Concluído', 92.19, 88, '2026-11-29 03:55:00', '2026-11-29 03:55:04', '2026-11-29 04:13:39', '2026-11-29 04:42:32', '2026-11-29 04:42:32'),
(28, 'DEMO-28', 900000028, 3, 3, 2, 2, 2, 'Concluído', 94.35, 88, '2026-11-29 05:50:00', '2026-11-29 05:50:01', '2026-11-29 06:04:21', '2026-11-29 06:49:49', '2026-11-29 06:49:49'),
(29, 'DEMO-29', 900000029, 1, 2, 2, 2, 2, 'Concluído', 88.4, 87, '2026-11-29 15:50:00', '2026-11-29 15:50:02', '2026-11-29 16:11:18', '2026-11-29 17:17:45', '2026-11-29 17:17:45'),
(30, 'DEMO-30', 900000030, 3, 2, NULL, 2, 0, 'Aberto', 89.03, 86, '2026-11-30 02:00:00', '2026-11-30 02:00:03', NULL, NULL, '2026-11-30 02:00:03'),
(31, 'DEMO-31', 900000031, 1, 2, NULL, 2, 0, 'Aberto', 93.78, 87, '2026-11-30 03:30:00', '2026-11-30 03:30:04', NULL, NULL, '2026-11-30 03:30:04'),
(32, 'DEMO-32', 900000032, 2, 3, NULL, 2, 0, 'Aberto', 95.0, 85, '2026-11-30 12:10:00', '2026-11-30 12:10:01', NULL, NULL, '2026-11-30 12:10:01'),
(33, 'DEMO-33', 900000033, 2, 2, NULL, 2, 0, 'Aberto', 92.78, 90, '2026-11-30 11:00:00', '2026-11-30 13:50:02', NULL, NULL, '2026-11-30 13:50:02'),
(34, 'DEMO-34', 900000034, 1, 1, NULL, 2, 0, 'Aberto', 91.48, 85, '2026-11-30 17:10:00', '2026-11-30 17:10:03', NULL, NULL, '2026-11-30 17:10:03'),
(35, 'DEMO-35', 900000035, 3, 1, NULL, 2, 0, 'Aberto', 91.61, 89, '2026-11-30 21:05:00', '2026-11-30 21:05:04', NULL, NULL, '2026-11-30 21:05:04'),
(36, 'DEMO-36', 900000036, 2, 1, NULL, 2, 0, 'Aberto', 94.36, 88, '2026-11-30 21:55:00', '2026-11-30 21:55:01', NULL, NULL, '2026-11-30 21:55:01'),
(37, 'DEMO-37', 900000037, 3, 2, NULL, 2, 0, 'Aberto', 90.66, 86, '2026-11-30 23:15:00', '2026-11-30 23:15:02', NULL, NULL, '2026-11-30 23:15:02'),
(38, 'DEMO-38', 900000038, 1, 1, NULL, 2, 0, 'Aberto', 93.62, 85, '2026-12-01 02:05:00', '2026-12-01 02:05:03', NULL, NULL, '2026-12-01 02:05:03'),
(39, 'DEMO-39', 900000039, 2, 2, NULL, 2, 0, 'Aberto', 93.34, 90, '2026-12-01 04:00:00', '2026-12-01 04:00:04', NULL, NULL, '2026-12-01 04:00:04');

INSERT INTO alertas_chamados (fk_alerta, fk_chamado) VALUES
(1, 1),
(2, 2),
(4, 3),
(5, 4),
(6, 5),
(7, 6),
(8, 7),
(9, 8),
(10, 9),
(11, 10),
(12, 11),
(13, 12),
(15, 13),
(16, 14),
(17, 15),
(18, 16),
(19, 17),
(20, 18),
(22, 19),
(24, 20),
(25, 21),
(26, 22),
(27, 23),
(28, 24),
(29, 25),
(31, 26),
(34, 27),
(35, 28),
(36, 29),
(37, 30),
(38, 31),
(58, 32),
(50, 33),
(51, 33),
(52, 33),
(53, 33),
(54, 33),
(55, 33),
(56, 33),
(57, 33),
(59, 33),
(60, 33),
(61, 33),
(62, 33),
(63, 33),
(64, 33),
(65, 33),
(66, 33),
(67, 33),
(68, 33),
(69, 33),
(70, 33),
(75, 34),
(76, 35),
(77, 36),
(78, 37),
(79, 38),
(80, 39);

INSERT INTO resumo_diario_radar (fk_radar, data_referencia, minutos_previstos, minutos_sem_leitura, minutos_manutencao) VALUES
(1, '2026-11-25', 1440, 0, 0),
(1, '2026-11-26', 1440, 0, 0),
(1, '2026-11-27', 1440, 0, 0),
(1, '2026-11-28', 1440, 0, 0),
(1, '2026-11-29', 1440, 0, 0),
(1, '2026-11-30', 1440, 0, 0),
(1, '2026-12-01', 600, 0, 0),
(2, '2026-11-25', 1440, 0, 0),
(2, '2026-11-26', 1440, 0, 0),
(2, '2026-11-27', 1440, 0, 0),
(2, '2026-11-28', 1440, 0, 0),
(2, '2026-11-29', 1440, 0, 0),
(2, '2026-11-30', 1440, 0, 0),
(2, '2026-12-01', 600, 0, 0),
(3, '2026-11-25', 1440, 0, 0),
(3, '2026-11-26', 1440, 0, 0),
(3, '2026-11-27', 1440, 0, 0),
(3, '2026-11-28', 1440, 0, 0),
(3, '2026-11-29', 1440, 0, 0),
(3, '2026-11-30', 1440, 0, 0),
(3, '2026-12-01', 600, 0, 0);

INSERT INTO endereco_empresa (fk_empresa, fk_endereco, numero, complemento)
VALUES (1, '01310100', '1000', 'Sede administrativa');

INSERT INTO contratos_sla (id, fk_empresa, meta_disponibilidade, meta_prazo, multa_por_hora, multa_por_chamado)
VALUES (1, 1, 99.5, 95.0, 250.00, 100.00);

INSERT INTO prazos_sla (fk_contrato, prioridade, prazo_horas)
VALUES
(1, 1, 2),
(1, 2, 4);

UPDATE codigo_ativacao
SET fk_criado_por_usuario = 1
WHERE id = 3 AND fk_criado_por_usuario IS NULL;

INSERT INTO resumo_diario_radar (fk_radar, data_referencia, minutos_previstos, minutos_sem_leitura, minutos_manutencao) VALUES
(1, '2026-06-03', 1440, 123, 0),
(1, '2026-06-26', 1440, 123, 0),
(1, '2026-07-02', 1440, 158, 0),
(1, '2026-07-22', 1440, 158, 0),
(1, '2026-08-05', 1440, 151, 0),
(1, '2026-08-27', 1440, 150, 0),
(1, '2026-09-01', 1440, 168, 0),
(1, '2026-09-21', 1440, 168, 0),
(1, '2026-10-04', 1440, 139, 0),
(1, '2026-10-24', 1440, 139, 0),
(1, '2026-11-03', 1440, 120, 0),
(1, '2026-11-08', 1440, 90, 0),
(1, '2026-11-14', 1440, 90, 0),
(2, '2026-06-19', 1440, 123, 0),
(2, '2026-07-15', 1440, 158, 0),
(2, '2026-08-20', 1440, 151, 0),
(2, '2026-09-14', 1440, 168, 0),
(2, '2026-10-17', 1440, 139, 0),
(2, '2026-11-16', 1440, 80, 0),
(3, '2026-06-11', 1440, 123, 0),
(3, '2026-07-09', 1440, 158, 0),
(3, '2026-07-28', 1440, 158, 0),
(3, '2026-08-13', 1440, 151, 0),
(3, '2026-09-08', 1440, 168, 0),
(3, '2026-09-27', 1440, 170, 0),
(3, '2026-10-10', 1440, 139, 0),
(3, '2026-10-30', 1440, 140, 0),
(3, '2026-11-10', 1440, 80, 0),
(3, '2026-11-19', 1440, 80, 0);