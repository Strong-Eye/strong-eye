
var idUsuario = sessionStorage.getItem("ID_USUARIO");
var nomeUsuario = sessionStorage.getItem("NOME_USUARIO");
var emailUsuario = sessionStorage.getItem("EMAIL_USUARIO");

// Vetor para armazenar as informações dos radares, ele que vai alimentar as KPI's e formar o mapa.
// Praticamente a base de informações que forma a Dashboard.
let radares = [];

let mapa = null;
let camadaRadares = null;
let marcadorTecnico = null;

let latitudeTecnico = null;
let longitudeTecnico = null;

// Intervalo entre requisições para não sobrecarregar o Nominatim.
function esperar(ms) {
    return new Promise(function (resolve) {
        setTimeout(resolve, ms);
    });
}


// Buscar radares atribuídos ao técnico, faz uma requisição para o backend e recebe os dados do banco de dados.
function buscarRadaresTecnico() {
    fetch(`/dashboard-localizacao/radares/${encodeURIComponent(emailUsuario)}`, {
        method: "GET"
    })

    .then(function (resposta) {
        if (resposta.status === 204) {
            return [];
        }
        if (!resposta.ok) {
            throw new Error("Erro ao buscar radares");
        }
        return resposta.json();
    })

    .then(function (resultado) {
        console.log("RADARES RECEBIDOS:", resultado);

        radares = resultado.map(function (radar) {
            return {
                id: radar.id,
                nome: radar.modelo,
                uuid: radar.uuid,
                endereco: radar.endereco,
                horarioAlerta: radar.horario_alerta,

                prioridade: radar.prioridade,

                critico: radar.prioridade === "Crítico",

                importante: radar.prioridade === "Importante",

                status: radar.status,

                componentesAlerta: radar.componentes
                    ? radar.componentes.split(", ")
                    : [],

                latitude: null,
                longitude: null
            };
        });

        // Atualiza os indicadores somente após receber os dados dosradares
        atualizarIndicadores();
        // Obtém a localização e inicializa o mapa
        obterLocalizacaoTecnico();
    })

    .catch(function (erro) {
        console.error("Erro ao buscar radares:", erro);
    });
}


// Busca a média de tempo de manutenção dos componentes do radar selecionado
// async é necessário porque a média de manutenção depende de informações que estão no servidor. O JavaScript precisa aguardar(await) essas informações chegarem para conseguir calcular e exibir a KPI corretamente.
async function buscarMediaManutencao(uuid, componentes) {

    // Localiza o elemento HTML onde será exibida a média de manutenção
    var elemento = document.getElementById("tempoManutencao");

    // Informa ao usuário que o cálculo está sendo realizado
    elemento.textContent = "Calculando...";

    // Verifica se existem componentes para consultar
    if (!componentes || componentes.length === 0) {
        elemento.textContent = "Sem componentes";
        return;
    }

    try {
        // Armazena as médias de manutenção retornadas pelo servidor
        var medias = [];

        // Percorre cada componente que apresentou alerta no radar selecionado
        for (var componente of componentes) {

            // Consulta o backend enviando o e-mail do técnico, o UUID do radar e o componente
            var resposta = await fetch(
                `/dashboard-localizacao/media-manutencao/${encodeURIComponent(emailUsuario)}?uuid=${encodeURIComponent(uuid)}&componente=${encodeURIComponent(componente)}`
            );

            // Verifica se a requisição retornou algum erro HTTP
            if (!resposta.ok) {
                var erroServidor = await resposta.text();
                console.error("Erro do servidor:", erroServidor);
                throw new Error(`Erro HTTP ${resposta.status}`);
            }

            // Pula para o próximo componente caso não exista conteúdo na resposta
            if (resposta.status === 204) {
                continue;
            }

            // Converte a resposta do servidor para o formato JSON
            var dados = await resposta.json();

            // Verifica se existe uma média de manutenção válida para o componente
            if (
                dados.length > 0 &&
                dados[0].media_minutos !== null
            ) {
                // Armazena o nome do componente e sua média de manutenção em minutos
                medias.push({
                    componente: componente,
                    minutos: Number(dados[0].media_minutos)
                });
            }
        }

        // Verifica se nenhum componente possui histórico de manutenção
        if (medias.length === 0) {
            elemento.textContent = "Sem histórico";
            return;
        }

        // Soma as médias dos componentes e divide pela quantidade de médias válidas
        var mediaGeral = medias.reduce(function (total, item) {
            return total + item.minutos;
        }, 0) / medias.length;

        // Converte a média total de minutos para horas inteiras
        var horas = Math.floor(mediaGeral / 60);

        // Obtém os minutos restantes após a conversão para horas
        var minutos = Math.round(mediaGeral % 60);

        // Exibe a média de manutenção no formato de horas e minutos
        elemento.textContent = `${horas}h ${minutos}min`;

    } catch (erro) {

        // Registra o erro no console e informa que não foi possível calcular a média
        console.error("Erro ao buscar média:", erro);
        elemento.textContent = "Erro ao calcular";
    }
}



// Atualizar KPIs
function atualizarIndicadores() {

    var totalRadares = radares.length;

    var totalCriticos = radares.filter(function (radar) {
        return radar.critico;
    }).length;

    var totalImportantes = radares.filter(function (radar) {
        return radar.importante;
    }).length;

    document.getElementById("totalRadares").textContent =
        totalRadares;

    document.getElementById("totalCriticos").textContent =
        totalCriticos;

    document.getElementById("totalImportantes").textContent =
        totalImportantes;

    console.log("Total de radares:", totalRadares);
    console.log("Críticos:", totalCriticos);
    console.log("Importantes:", totalImportantes);
}


// Obter localização do técnico, funções do Leaflet.
function obterLocalizacaoTecnico() {
    if (!navigator.geolocation) {
        usarLocalizacaoFixa();
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function (posicao) {
            latitudeTecnico = posicao.coords.latitude;
            longitudeTecnico = posicao.coords.longitude;

            inicializarMapa(
                latitudeTecnico,
                longitudeTecnico,
                true
            );
        },
        // Caso o GPS não esteja disponível/não consiga permissão ou acesso a informação, utiliza uma localização fixa (São Paulo), apenas para não ocorrer problemas na apresentação.
        function (erro) {
            console.warn("GPS indisponível:", erro.message);
            usarLocalizacaoFixa();
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
        }
    );
}

function usarLocalizacaoFixa() {
    latitudeTecnico = -23.558159;
    longitudeTecnico = -46.661600;

    inicializarMapa(
        latitudeTecnico,
        longitudeTecnico,
        true
    );
}


// Limpar endereço para melhorar a busca
// limpa um endereço antes de utilizá-lo na geocodificação do mapa, removendo informações que podem atrapalhar a busca, como: quilometragem e pontos de referência.
function limparEndereco(endereco) {

    if (!endereco) {
        return "";
    }//if: cria uma condição.
     //!endereco: verifica se o endereço está vazio, é null, undefined ou outro valor considerado falso.
     //return "": se não existir endereço, retorna uma string vazia e encerra a função.
     //Isso evita que o código tente executar operações em um endereço inexistente.

    var partes = endereco.split(",").map(function (parte) {
        return parte.trim();
    });
    //split(","): Divide o endereço sempre que encontra uma vírgula.
    //map(): Percorre cada elemento do array e aplica uma transformação.
    //Essas linhas de código devide o endereço em partes, removendo espaços extras no início e no final de cada parte.



    // Essa condição utiliza uma expressão regular (RegEx) para identificar informações que não são relevantes para a geocodificação, como quilometragem (ex: "km 10") e pontos de referência (ex: "próximo ao supermercado"). Caso não tenha essa parte, o Nominatim acaba não encontrando o endereço corretamente.
    partes = partes.filter(function (parte) {

        // Remove KM
        if (/^km\s*\d*/i.test(parte)) {
            return false;
        }
        // Remove complemento
        if (/^pr[oó]ximo/i.test(parte)) {
            return false;
        }
        if (/^Sentido/i.test(parte)) {
            return false;
        }

        //Se encontrar, retorna false e remove a informação.
        return parte !== "";
    });

    // Evita adicionar cidade e estado novamente, evitando duplicidades.
    return [...new Set(partes)].join(", ");
}


// Converter endereço em coordenadas usando Nominatim, ele é da OpenStreetMap, é gratuito e não precisa de chave de API, mas tem limite de requisições. Para evitar bloqueios, foi colocaco um "delay" de 1 segundo por requisição (por isso, quando os pontos de radares demoram alguns segundos para serem totalmentes carregados).
async function geocodificarEndereco(endereco) {

    var enderecoLimpo = limparEndereco(endereco);

    if (!enderecoLimpo) {
        return null;
    }

    var url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=br&q=${encodeURIComponent(enderecoLimpo)}`;

    var resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error(`Erro no Nominatim: HTTP ${resposta.status}`);
    }

    var dados = await resposta.json();

    if (!dados || dados.length === 0) {

        console.warn(
            "Endereço não encontrado:",
            enderecoLimpo
        );

        return null;
    }

    return {
        latitude: Number(dados[0].lat),
        longitude: Number(dados[0].lon)
    };
}


// Adicionar camada do OpenStreetMap, isso é a parte visual do mapa, o "fundo" que aparece atrás dos pinos de radares e da localização do técnico.
function adicionarCamadaDoMapa() {

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);
}


// Parte do código onde o define o visual dos pinos de radares:
// Gera um SVG de pin com a cor escolhida
function createPinSvgDataUrl(color, size = 36) {

    const w = size;
    const h = Math.round(size * 1.4);

    const svg = `
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="${w}"
            height="${h}"
            viewBox="0 0 24 34"
            fill="none"
        >
            <path
                d="M12 0C7.03 0 3 4.03 3 9c0 7.5 9 25 9 25s9-17.5 9-25c0-4.97-4.03-9-9-9z"
                fill="${color}"
            />

            <circle
                cx="12"
                cy="9"
                r="4.5"
                fill="#fff"
            />
        </svg>
    `;

    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}


// Cria o ícone utilizado pelo Leaflet
function createPinIcon(color, size = 36) {

    return L.icon({
        iconUrl: createPinSvgDataUrl(color, size),

        iconSize: [30, 42],

        iconAnchor: [15, 42],

        popupAnchor: [0, -38]

    });
}


// Pins dos radares
const pinCritico = createPinIcon("#dc2626");

const pinImportante = createPinIcon("#eab308");


// Carregar radares no mapa
async function carregarRadaresNoMapa() {

    var pontosParaEnquadrar = [];

    if (
        latitudeTecnico !== null &&
        longitudeTecnico !== null
    ) {

        pontosParaEnquadrar.push([
            latitudeTecnico,
            longitudeTecnico
        ]);
    }

    for (let i = 0; i < radares.length; i++) {

        let radar = radares[i];

        try {

            // Busca as coordenadas do endereço do radar
            var coordenadas = await geocodificarEndereco(
                radar.endereco
            );

            if (!coordenadas) {
                continue;
            }

            radar.latitude = coordenadas.latitude;
            radar.longitude = coordenadas.longitude;


            // Escolhe o pin conforme a prioridade
            var icone = radar.critico
                ? pinCritico
                : radar.importante
                    ? pinImportante
                    : null;


            var marcador;


            // Radar crítico ou importante: utiliza pin
            if (icone) {

                marcador = L.marker(
                    [radar.latitude, radar.longitude],
                    {
                        icon: icone,
                        title: radar.nome
                    }
                ).addTo(camadaRadares);

            } else {

                // Radar sem alerta: mantém círculo cinza
                marcador = L.circleMarker(
                    [radar.latitude, radar.longitude],
                    {
                        radius: 9,
                        color: "#64748b",
                        fillColor: "#64748b",
                        fillOpacity: 1,
                        weight: 2
                    }
                ).addTo(camadaRadares);
            }


            // Informações exibidas ao clicar no marcador
            marcador.bindPopup(`
                <strong>${radar.nome}</strong><br>
                <b>Endereço:</b> ${radar.endereco}<br>
                <b>Prioridade:</b> ${radar.prioridade}<br>
                <b>Status:</b> ${radar.status}
            `);


            // Selecionar radar ao clicar
            marcador.on("click", function () {

                selecionarRadar(radar);

            });


            // Adiciona o ponto para ajustar o zoom
            pontosParaEnquadrar.push([
                radar.latitude,
                radar.longitude
            ]);


        } catch (erro) {

            console.error(
                "Erro ao localizar radar:",
                radar.nome,
                erro
            );
        }


        // Intervalo entre consultas ao Nominatim
        if (i < radares.length - 1) {

            await esperar(1100);

        }
    }


    // Ajusta o zoom para mostrar os pontos encontrados
    if (pontosParaEnquadrar.length > 1) {

        mapa.fitBounds(pontosParaEnquadrar, {
            padding: [30, 30]
        });

    } else if (pontosParaEnquadrar.length === 1) {

        mapa.setView(pontosParaEnquadrar[0], 14);

    }
}

// Adicionar legenda ao mapa
function addLegend(map) {

    var legend = L.control({
        position: "topleft"
    });

    legend.onAdd = function () {

        var div = L.DomUtil.create(
            "div",
            "legend leaflet-bar"
        );

        div.innerHTML = `

            <div class="legend-title">
                Legenda
            </div>

            <div class="legend-row">
                <span class="legend-swatch"
                    style="background:#2e8cea">
                </span>
                Sua localização
            </div>

            <div class="legend-row">
                <span class="legend-swatch"
                    style="background:#dc2626">
                </span>
                Radar crítico
            </div>

            <div class="legend-row">
                <span class="legend-swatch"
                    style="background:#eab308">
                </span>
                Radar importante
            </div>

        `;

        return div;
    };

    legend.addTo(map);
}

// Inicializar mapa
function inicializarMapa(latitude, longitude, localizacaoDisponivel) {

    var centroPadrao = [-23.5505, -46.6333];

    var centro = localizacaoDisponivel
        ? [latitude, longitude]
        : centroPadrao;


    // Inicializa somente uma vez
    if (mapa === null) {

        mapa = L.map("mapa").setView(centro, 13);

        adicionarCamadaDoMapa();

        camadaRadares = L.layerGroup().addTo(mapa);

        // Adiciona a legenda somente uma vez
        addLegend(mapa);

    } else {

        mapa.setView(centro, 13);

        camadaRadares.clearLayers();

        if (marcadorTecnico !== null) {

            mapa.removeLayer(marcadorTecnico);

            marcadorTecnico = null;

        }
    }


    // Marcador azul do técnico
    if (localizacaoDisponivel) {

        marcadorTecnico = L.circleMarker(
            [latitude, longitude],
            {
                radius: 10,
                color: "#1d4ed8",
                fillColor: "#2e8cea",
                fillOpacity: 0.8,
                weight: 3
            }
        )
        .addTo(mapa)
        .bindPopup("Você está aqui!");

    } else {

        document.getElementById("distanciaKm").textContent =
            "Localização indisponível";

        console.warn(
            "GPS indisponível. Mapa aberto em São Paulo."
        );
    }
    // Carregar radares depois de inicializar o mapa
    carregarRadaresNoMapa();
}

// Selecionar radar e preencher os cards
function selecionarRadar(radar) {

    document.getElementById("horarioAlerta").textContent =
        radar.horarioAlerta || "Não disponível";

    document.getElementById("tempoManutencao").textContent =
        radar.tempoManutencao || "Não disponível";

    document.getElementById("componentesAlerta").textContent =
        radar.componentesAlerta.length > 0
            ? radar.componentesAlerta.join(" | ")
            : "Nenhum";

    document.getElementById("horarioAlerta").textContent =
    radar.horarioAlerta
        ? new Date(radar.horarioAlerta).toLocaleString("pt-BR")
        : "Não disponível";


    // Calcular distância entre técnico e radar
    if (
        latitudeTecnico !== null &&
        longitudeTecnico !== null &&
        radar.latitude !== null &&
        radar.longitude !== null
    ) {

        var pontoTecnico = L.latLng(
            latitudeTecnico,
            longitudeTecnico
        );

        var pontoRadar = L.latLng(
            radar.latitude,
            radar.longitude
        );

        var distanciaMetros = pontoTecnico.distanceTo(pontoRadar);

        var distanciaKm = distanciaMetros / 1000;

        document.getElementById("distanciaKm").textContent =
            `${distanciaKm.toFixed(2)} km`;

    } else {

        document.getElementById("distanciaKm").textContent =
            "Localização indisponível";
    }

    // Armazena UUID e componentes do radar no sessionStorage

    console.log("Radar selecionado:", radar.nome);

    sessionStorage.setItem("UUID_RADAR", radar.uuid);

    sessionStorage.setItem(
        "COMPONENTES_RADAR",
        JSON.stringify(radar.componentesAlerta || [])
    );

    console.log("UUID:", sessionStorage.getItem("UUID_RADAR"));

    console.log(
        "Componentes:",
        JSON.parse(sessionStorage.getItem("COMPONENTES_RADAR"))
    );

        buscarMediaManutencao(
        radar.uuid,
        radar.componentesAlerta
    );
}
// Iniciar a busca
buscarRadaresTecnico();
