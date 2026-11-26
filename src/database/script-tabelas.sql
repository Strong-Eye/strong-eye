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

UPDATE codigo_ativacao
SET fk_criado_por_usuario = 1
WHERE id IN (1, 2, 3);

INSERT INTO radares
(fk_empresa, uuid, nome, modelo, status)
VALUES
(1, UUID(), 'Radar Via Segura 01', 'Modelo VS-100', 1),
(1, UUID(), 'Radar Via Segura 02', 'Modelo VS-200', 1),
(1, UUID(), 'Radar Via Segura 03', 'Modelo VS-300', 1);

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

INSERT INTO endereco_empresa
(fk_empresa, fk_endereco, numero, complemento)
VALUES
(1, '01310100', '1000', 'Sede administrativa');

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