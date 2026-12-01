<p align="center">
  <img src="https://raw.githubusercontent.com/Strong-Eye/strong-eye/main/public/assets/icon/logo.png" alt="Logo do Strong Eye" width="320">
</p>

<h1 align="center">Strong Eye</h1>

<p align="center">
  Monitoramento contínuo de hardware de radares eletrônicos, com alertas, previsão de carga e gestão de manutenção.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white" alt="MySQL">
  <img src="https://img.shields.io/badge/Bootstrap-5.3-7952B3?logo=bootstrap&logoColor=white" alt="Bootstrap">
  <img src="https://img.shields.io/badge/Chart.js-4.4-FF6384?logo=chartdotjs&logoColor=white" alt="Chart.js">
  <img src="https://img.shields.io/badge/AWS-EC2%20%7C%20S3-FF9900?logo=amazonaws&logoColor=white" alt="AWS">
  <img src="https://img.shields.io/badge/Docker-Hub-2496ED?logo=docker&logoColor=white" alt="Docker Hub">
  <img src="https://img.shields.io/badge/licen%C3%A7a-MIT-green" alt="Licença MIT">
</p>

<p align="center">
  <b>Projeto do 2º semestre do Bacharelado em Ciência da Computação — SPTech</b>
</p>

---

## 📖 Sobre o projeto

O **Strong Eye** é um sistema de monitoramento contínuo e em tempo real para o hardware de radares eletrônicos (**CPU, RAM, Disco e Rede**). O objetivo é identificar gargalos e **prever falhas antes que elas interrompam a fiscalização viária**.

> 🎓 Projeto do 2º semestre do Bacharelado em Ciência da Computação da **SPTech (São Paulo Tech School)**.

> 🐳 Imagem Docker disponível no Docker Hub: [matehus064/strong-eye](https://hub.docker.com/repository/docker/matehus064/strong-eye/general)

Este repositório contém a **aplicação web**: o servidor Node.js (API REST), o banco de dados e as telas de dashboard usadas por gestores, técnicos e analistas.

## 🚀 Funcionalidades

- **Monitoramento em tempo real:** visão geral da saúde dos radares, classificados como *Problema*, *Atenção* ou *Funcionando*.
- **Gerenciamento de radares:** cadastro, edição, remoção e configuração de parâmetros (limites) por componente.
- **Alertas inteligentes:** integração com o Slack para notificar a equipe automaticamente sobre radares sobrecarregados.
- **Gestão de incidentes:** KPIs, alertas das últimas 24h, alertas por hora, causas de incidentes e fila de prioridade de chamados.
- **Gestão de manutenção:** acompanhamento de chamados abertos e técnicos em campo, com integração ao **Jira**.
- **Localização do técnico:** mapa interativo (Leaflet) com os radares atribuídos ao técnico e tempo médio de manutenção por componente.
- **Previsão de carga:** projeção da utilização de componentes para antecipar problemas.
- **Visão de SLAs:** contratos, prazos, trechos e histórico de cumprimento.
- **Controle de acesso por cargo:** Gestor, Técnico e Analista, com cadastro de membros via código de ativação.

## 🖥️ Telas

| Página | Arquivo |
| --- | --- |
| Home (institucional) | `public/index.html` |
| Login e cadastro | `public/login.html`, `public/cadastro.html` |
| Gerenciamento de radares | `public/dashboard/dashboard-radares.html` |
| Gestão de incidentes | `public/dashboard/dashboard-incidentes.html` |
| Visão de SLAs | `public/dashboard/dashboard-sla.html` |
| Processos em ênfase (técnico) | `public/dashboard/dashboard-tecnico-processo.html` |
| Localização e previsão (técnico) | `public/dashboard/dashboard-localizacao-tecnico.html` |
| Previsão da carga de radares | `public/dashboard/dashboard-previsao.html` |
| Previsão de utilização de componentes | `public/dashboard/dashboard-prevencao-componentes.html` |
| Cadastro de membros | `public/dashboard/cadastro-usuario.html` |

## 🛠️ Tecnologias

| Camada | Tecnologias |
| --- | --- |
| **Captura e segurança** | Python (em instâncias AWS EC2) |
| **Processamento de logs** | Aplicação Java (`.jar`) |
| **Backend** | Node.js, Express, mysql2, dotenv, cors, axios |
| **Banco de dados** | MySQL |
| **Frontend** | HTML5, CSS3, JavaScript, Bootstrap 5, Chart.js, Leaflet, Sass |
| **Infraestrutura** | AWS (Data Lake / EC2 / S3) |
| **Integrações** | Slack API, Jira |

> A captura dos dados (Python) e o processamento de logs (Java) fazem parte do ecossistema do Strong Eye, mas **não estão neste repositório**. Aqui ficam a API, o banco e as dashboards.

## 🧱 Arquitetura

```
 Radares ──► Captura (Python / EC2) ──► Processamento (Java .jar) ──► Data Lake (AWS) / MySQL
                                                                           │
                                          Slack ◄── alertas ───────────────┤
                                          Jira  ◄── chamados ──────────────┤
                                                                           ▼
                                                      API Node.js / Express ──► Dashboards (HTML + Chart.js)
```

## 📁 Estrutura do repositório

```
strong-eye/
├── app.js                     # Ponto de entrada do servidor Express
├── package.json
├── scss/                      # Customização do Bootstrap (compilada para public/css)
├── public/                    # Frontend estático
│   ├── index.html, login.html, cadastro.html
│   ├── dashboard/             # Telas e scripts das dashboards
│   ├── css/
│   └── assets/                # Fontes (Manrope), ícones e imagens
└── src/
    ├── routes/                # Definição das rotas da API
    ├── controllers/           # Regras de entrada/saída de cada rota
    ├── models/                # Consultas ao banco
    └── database/
        ├── config.js          # Conexão com o MySQL
        ├── script-tabelas.sql # Criação do banco e dados iniciais
        └── modelagem-strong-eye.mwb  # Modelagem (MySQL Workbench)
```

## ⚙️ Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior (a aplicação usa `fetch` nativo)
- [MySQL](https://www.mysql.com/) 8 ou superior
- Git

### 🐳 Usando Docker

A imagem do projeto está publicada no Docker Hub:
**https://hub.docker.com/repository/docker/matehus064/strong-eye/general**

```bash
docker pull matehus064/strong-eye
```

A aplicação precisa de um MySQL acessível e das variáveis de ambiente descritas abaixo (use `-e` ou `--env-file`). Consulte a página da imagem no Docker Hub para ver as tags disponíveis.

### 1. Clonar e instalar as dependências

```bash
git clone https://github.com/Strong-Eye/strong-eye.git
cd strong-eye
npm install
```

### 2. Criar o banco de dados

Execute o script `src/database/script-tabelas.sql` no seu MySQL (via MySQL Workbench ou terminal):

```bash
mysql -u root -p < src/database/script-tabelas.sql
```

> ⚠️ O script executa `DROP DATABASE IF EXISTS strong_eye;` antes de recriar o banco. **Não rode em um banco com dados que você queira manter.**

O script também insere dados iniciais: cargos, componentes, uma empresa de exemplo, códigos de ativação e usuários de teste.

### 3. Configurar as variáveis de ambiente

Crie um arquivo `.env.dev` na raiz do projeto (para produção, `.env`):

```env
AMBIENTE_PROCESSO=desenvolvimento

APP_HOST=localhost
APP_PORT=3333

DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=strong_eye
DB_USER=seu_usuario
DB_PASSWORD=sua_senha

# URL da API de leitura/previsão usada pelo módulo de previsão
API_URL=http://localhost:8000
```

Os arquivos `.env` e `.env.dev` já estão no `.gitignore`, então suas credenciais não são enviadas ao repositório.

### 4. Escolher o ambiente

No início do `app.js`, comente ou descomente a linha correspondente:

```js
var ambiente_processo = 'desenvolvimento'; // carrega o .env.dev
// var ambiente_processo = 'producao';     // carrega o .env
```

### 5. Iniciar a aplicação

```bash
npm start       # execução normal
npm run dev     # modo desenvolvimento, com nodemon
```

Acesse **http://localhost:3333**.

### Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm start` | Inicia o servidor com `node app.js` |
| `npm run dev` | Inicia com `nodemon` (reinicia a cada alteração) |
| `npm run sass` | Compila `scss/custom.scss` para `public/css/custom.css` em modo *watch* |

## 🔌 Rotas da API

| Prefixo | Rotas principais |
| --- | --- |
| `/usuarios` | `POST /cadastrar`, `POST /autenticar`, `GET /buscarUsuarios/:fkEmpresa/:idGestor`, `PUT /atualizar`, `DELETE /remover/:id` |
| `/codigo` | `POST /cadastrar`, `POST /listar`, `PUT /atualizar`, `DELETE /deletar/:codigo` |
| `/radar` | `POST /listar`, `POST /cadastrar`, `POST /alterar`, `POST /alterarStatus`, `POST /remover`, `POST /removerAll`, `GET /buscarPorUuid/:uuid`, `GET /buscarParametros/:fk_radar`, `POST /cadastrarParametro`, `POST /alterarParametros`, `POST /listarParams` |
| `/incidentes` | `POST /kpis`, `POST /alertas24h`, `POST /filaPrioridade`, `POST /alertasPorHora`, `POST /causasIncidentes` |
| `/sla` | `GET /contrato/:idEmpresa`, `GET /mes/:idEmpresa`, `GET /trechos/:idEmpresa`, `GET /historico/:idEmpresa`, `GET /prazos/:idEmpresa`, `POST /salvarContrato` |
| `/dashboard-localizacao` | `GET /radares/:email`, `GET /media-manutencao/:email` |
| `/previsao` | `GET /atualizarDados/:id_empresa/:id_radar` |

## 🗄️ Modelo de dados

Banco `strong_eye`, com as seguintes tabelas:

`empresas` · `cargos` · `usuarios` · `codigo_ativacao` · `radares` · `componentes` · `parametros` · `leituras_radar` · `alertas` · `chamados` · `alertas_chamados` · `integracao_jira` · `contratos_sla` · `prazos_sla` · `resumo_diario_radar` · `endereco_empresa` · `endereco_radar` · `longradouros`

O diagrama completo pode ser aberto no MySQL Workbench em `src/database/modelagem-strong-eye.mwb`.

## 🔐 Primeiro acesso

O script SQL cria usuários de exemplo para testes locais (senha `123456`, armazenada com SHA-256), um para cada cargo: **Gestor**, **Técnico** e **Analista**. Novos membros se cadastram usando um **código de ativação** gerado pelo gestor.

> Use esses usuários apenas em desenvolvimento. Troque as senhas e remova os dados de exemplo antes de qualquer uso em produção.

## 👥 Equipe

**Equipe original**

- Kevin Johann
- Lucas Gonçalves
- Lucas Yugui
- Milena Amorim
- Murilo Mendes
- Rafaela Leite

**Nova equipe (atual)**

- Guilherme Polizello
- Jhenifer Tavares
- Matheus Rosa
- Matheus Gonçalves
- Nicholas Visentini
- Rafaela Fukuda

## 📄 Licença

Distribuído sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para mais informações.

---

<p align="center">Projeto do 2º semestre do Bacharelado em Ciência da Computação — <b>SPTech (São Paulo Tech School)</b>.<br>
🐳 <a href="https://hub.docker.com/repository/docker/matehus064/strong-eye/general">Docker Hub</a></p>
