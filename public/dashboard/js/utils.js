// sessão
function validarSessao() {
    var email = sessionStorage.EMAIL_USUARIO;
    var nome = sessionStorage.NOME_USUARIO;

    var b_usuario = document.getElementById("b_usuario");

    if (email != null && nome != null) {
        b_usuario.innerHTML = nome;
    } else {
        window.location = "../login.html";
    }
}

function limparSessao() {
    sessionStorage.clear();
    window.location = "../login.html";
}

// carregamento (loading)
function aguardar() {
    var divAguardar = document.getElementById("div_aguardar");
    divAguardar.style.display = "flex";
}

function finalizarAguardar(texto) {
    var divAguardar = document.getElementById("div_aguardar");
    divAguardar.style.display = "none";

    var divErrosLogin = document.getElementById("div_erros_login");
    if (texto) {
        divErrosLogin.style.display = "flex";
        divErrosLogin.innerHTML = texto;
    }
}

let sidebarGestor = `
        <div class="wrapper-top">
            <img src="/assets/icon/LOGO.png" alt="Strong Eye">
            <div class="divider"></div>
            <a class="sidebar-label" href="/index.html"><i class="fa-solid fa-house"></i>Home</a>
            <a class="sidebar-label" href="/dashboard/cadastro-usuario.html"><i class="fa-solid fa-users"></i>Cadastro de Membros</a>
            <a class="sidebar-label" href="/dashboard/dashboard-radares.html"><i class="fa-solid fa-layer-group"></i>Visão de Radares</a>
            <a class="sidebar-label" href="/dashboard/dashboard-incidentes.html"><i class="fa-solid fa-chart-simple"></i> Gestão Incidentes</a>
            <a class="sidebar-label" href="/dashboard/dashboard-sla.html"><i class="fa-solid fa-money-bill-1-wave"></i>Visão de SLAs</a>
        </div>

        <div class="wrapper-bottom">
            <div class="sidebar-user-row">
                <i class="fa-solid fa-circle-user sidebar-user-icon"></i>
                <div class="wrapper">
                    <span class="text text--bold" id="sidebar-name">${sessionStorage.NOME_USUARIO}</span>
                    <span class="text text--light text--smallest" id="sidebar-email">${sessionStorage.EMAIL_USUARIO}</span>
                </div>
                <i class="fa-solid fa-ellipsis-vertical"></i>
            </div>
        </div>`

let sidebarAnalista = `
        <div class="wrapper-top">
            <img src="/assets/icon/LOGO.png" alt="Strong Eye">
            <div class="divider"></div>
            <a class="sidebar-label" href="/index.html"><i class="fa-solid fa-house"></i>Home</a>
            <a class="sidebar-label" href="/dashboard/dashboard-radares.html"><i class="fa-solid fa-layer-group"></i>Visão de Radares</a>
            <a class="sidebar-label" href="/dashboard/dashboard-prevencao-componentes.html"><i class="fa-solid fa-arrow-trend-up"></i>Previsão da Utilização de Componentes</a>
            <a class="sidebar-label" href="/dashboard/dashboard-previsao.html"><i class="fa-solid fa-cloud-sun"></i>Previsão da Carga de Radares</a>
        </div>

        <div class="wrapper-bottom">
            <div class="sidebar-user-row">
                <i class="fa-solid fa-circle-user sidebar-user-icon"></i>
                <div class="wrapper">
                    <span class="text text--bold" id="sidebar-name">${sessionStorage.NOME_USUARIO}</span>
                    <span class="text text--light text--smallest" id="sidebar-email">${sessionStorage.EMAIL_USUARIO}</span>
                </div>
                <i class="fa-solid fa-ellipsis-vertical"></i>
            </div>
        </div>`

let sidebarTecnico = `
        <div class="wrapper-top">
            <img src="/assets/icon/LOGO.png" alt="Strong Eye">
            <div class="divider"></div>
            <a class="sidebar-label" href="/index.html"><i class="fa-solid fa-house"></i>Home</a>
            <a class="sidebar-label" href="/dashboard/dashboard-radares.html"><i class="fa-solid fa-layer-group"></i>Visão de Radares</a>
            <a class="sidebar-label" href="/dashboard/dashboard-localizacao-tecnico.html"><i class="fa-solid fa-map-location-dot"></i>Localização e Previsão</a>
            <a class="sidebar-label" href="/dashboard/dashboard-tecnico-processo.html"><i class="fa-solid fa-gear"></i>Processos em Enfase</a>
        </div>

        <div class="wrapper-bottom">
            <div class="sidebar-user-row">
                <i class="fa-solid fa-circle-user sidebar-user-icon"></i>
                <div class="wrapper">
                    <span class="text text--bold" id="sidebar-name">${sessionStorage.NOME_USUARIO}</span>
                    <span class="text text--light text--smallest" id="sidebar-email">${sessionStorage.EMAIL_USUARIO}</span>
                </div>
                <i class="fa-solid fa-ellipsis-vertical"></i>
            </div>
        </div>`

let all = `
    <div class="sidebar" id="sidebar">
        <div class="wrapper-top">
            <img src="/assets/icon/LOGO.png" alt="Strong Eye">
            <div class="divider"></div>
            <a class="sidebar-label" href=""><i class="fa-solid fa-house"></i> Home</a>
            <a class="sidebar-label" href=""><i class="fa-solid fa-users"></i> Cadastro de Membros</a>
            <a class="sidebar-label" href=""><i class="fa-solid fa-layer-group"></i>Visão de Radares</a>
            <a class="sidebar-label" href=""><i class="fa-solid fa-chart-simple"></i> Gestão Incidentes</a>
            <a class="sidebar-label" href=""><i class="fa-solid fa-money-bill-1-wave"></i>Visão de SLAs</a>
            <a class="sidebar-label" href=""><i class="fa-solid fa-arrow-trend-up"></i>Previsão da Utilização de Componentes</a>
            <a class="sidebar-label" href=""><i class="fa-solid fa-cloud-sun"></i>Previsão da Carga de Radares</a>
            <a class="sidebar-label" href=""><i class="fa-solid fa-map-location-dot"></i>Localização e Previsão</a>
            <a class="sidebar-label" href=""><i class="fa-solid fa-gear"></i>Processos em Enfase</a>
        </div>

        <div class="wrapper-bottom">
            <div class="sidebar-user-row">
                <i class="fa-solid fa-circle-user sidebar-user-icon"></i>
                <div class="wrapper">
                    <span class="text text--bold" id="sidebar-name">${sessionStorage.NOME_USUARIO}</span>
                    <span class="text text--light text--smallest" id="sidebar-email">${sessionStorage.EMAIL_USUARIO}</span>
                </div>
                <i class="fa-solid fa-ellipsis-vertical"></i>
            </div>
        </div>
    </div>`

// Trata "/" como "/index.html" para a comparação não falhar na home
function normalizarCaminho(caminho) {
    return caminho.endsWith("/") ? caminho + "index.html" : caminho;
}

function marcarLinkAtivo() {
    const paginaAtual = normalizarCaminho(window.location.pathname);
    document.querySelectorAll("#sidebar .sidebar-label").forEach(link => {
        const caminhoLink = normalizarCaminho(new URL(link.href).pathname);

        link.classList.toggle("sidebar-label--activate", caminhoLink === paginaAtual);
    });
}

function montarSidebar(cargo) {
    const sidebar = document.getElementById("sidebar");
    const menu = document.querySelector("#modal-menu .modal-main");

    let template = "";
    if (cargo == "Gestor") template = sidebarGestor;
    if (cargo == "Tecnico") template = sidebarTecnico;
    if (cargo == "Analista") template = sidebarAnalista;

    sidebar.innerHTML += template;

    if (menu) {
        menu.innerHTML = template.replace(/ id="[^"]*"/g, "");

        const logo = menu.querySelector("img");
        logo.outerHTML = `
            <div class="row row-space-beteween">
                <img class="logo" src="${logo.getAttribute("src")}" alt="Strong Eye">
                <span class="modal-overlay-fechar" onclick="toggleModal('modal-menu')"><i class="fa-solid fa-x"></i></span>
            </div>`;
    }

    marcarLinkAtivo();
}

function toggleModal(id) {
    document.getElementById(id).classList.toggle("aberto");
}