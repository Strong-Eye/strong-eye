faixa = document.getElementById("faixa");

var qtdSaudavel = 0, qtdAtencao = 0, qtdCritico = 0;

let radares = [];
let nomes = {};

var radarId = 1;
var empresaId = sessionStorage.getItem("ID_EMPRESA");

const URL_API = `https://hinb3hr6sb.execute-api.us-east-1.amazonaws.com/empresas/${empresaId}`;

const largura = faixa.clientWidth;
const parte = largura / 14;

function formatarData(data) {
    // a API manda 2026-12-02, aqui vira 02/12/2026
    let partes = data.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function criarRadar(idRadar, nome, componente, bloco) {
    let previsoes = bloco.previsao;

    // procura o primeiro dia em que a previsão passa do alerta
    let indice = -1;
    for(let i=0;i<previsoes.length;i++) {
        if(previsoes[i].estourou_alerta === true) {
            indice = i;
            break;
        }
    }

    let radar = {
        id_radar: idRadar,
        nome: nome,
        componente: componente,
        inclinacao: (previsoes[1].previsao - previsoes[0].previsao).toFixed(2),
        rquadrado: bloco.confiabilidade * 100,
        parametro: bloco.valor_alerta
    };

    if(indice === -1) {
        // não estoura nos 14 dias: fica no fim da faixa
        radar.valor = 14;
        radar.dataPrevista = "Sem estouro previsto";
    } else {
        // valor = quantos dias faltam para estourar (0 = já no primeiro dia da previsão)
        radar.valor = indice;
        radar.dataPrevista = formatarData(previsoes[indice].data);
    }

    return radar;
}

function montarRadares(lista) {
    let chaves = ["cpu", "ram", "disco"];
    let nomesComponentes = ["CPU", "RAM", "Disco"];

    for(let i=0;i<lista.length;i++) {
        let nome = nomes[lista[i].id_radar];
        if(!nome) {
            nome = "Radar " + lista[i].id_radar;
        }

        // de cada radar fica só o componente que vai estourar primeiro
        let maisProximo = null;

        for(let j=0;j<chaves.length;j++) {
            let bloco = lista[i][chaves[j]];
            if(!bloco) {
                continue;
            }

            let candidato = criarRadar(lista[i].id_radar, nome, nomesComponentes[j], bloco);
            if(maisProximo === null || candidato.valor < maisProximo.valor) {
                maisProximo = candidato;
            }
        }

        if(maisProximo !== null) {
            radares.push(maisProximo);
        }
    }
}

function carregarDados() {
    fetch(URL_API + "/leitura")
        .then(resposta => resposta.json())
        .then(leitura => {
            // o nome do radar vem do JSON de leitura (campo maquina)
            for(let i=0;i<leitura.dados.length;i++) {
                nomes[leitura.dados[i].id_radar] = leitura.dados[i].maquina;
            }
            return fetch(URL_API + "/previsao");
        })
        .then(resposta => resposta.json())
        .then(previsao => {
            montarRadares(previsao.dados);

            if(radares.length > 0) {
                exibirRadaresFaixa();
                atualizarKPIs();
            } else {
                titulo.innerHTML = "Nenhum radar com previsão disponível";
            }
        })
        .catch(erro => {
            console.log(erro);
            titulo.innerHTML = "Não foi possível carregar os dados";
        });
}

function exibirRadaresFaixa() {
    for(let i=0;i<radares.length;i++) {
        let x = radares[i].valor * parte;

        faixa.innerHTML += `
            <div class="position-absolute top-50 translate-middle gap-1" style="left: ${x}px"; onclick="atualizarIndicadorRadarAtual(${i})">
                <div class="bg-dark text-white rounded-circle ponto-radar"></div>
                <p class="small text-white position-absolute top-100 start-50 text-nowrap">
                    ${radares[i].nome} - ${radares[i].componente}
                </p>
            </div>
        `

        atribuirEstado(i)
    }

    atualizarIndicadorRadarAtual(encontrarRadarMaisCritico());
}

function atualizarIndicadorRadarAtual(i) {
    document.getElementById("enviar-aviso").innerHTML = `<i class="fa-solid fa-file-pdf me-2"></i>Realizar download do arquivo`;

    radarId = radares[i].id_radar;

    titulo.innerHTML = radares[i].nome;
    subtitulo.innerHTML = `Exibindo informações do componente: ${radares[i].componente}`;
    badgeSev.innerText = radares[i].estado;
    atualizaBadge(i);
    kData.innerHTML = radares[i].dataPrevista;
    kTaxa.innerHTML = radares[i].inclinacao  + "%";
    kR2.innerHTML = radares[i].rquadrado  + "%";
    kParam.innerHTML = radares[i].parametro  + "%";
}

function atualizaBadge(i) {
    badgeSev.classList.remove('bg-danger','bg-warning','bg-success','text-white')
    if(radares[i].estado === 'Crítico') {
        badgeSev.classList.add('bg-danger','text-white')
    } else if(radares[i].estado === 'Atenção') {
        badgeSev.classList.add('bg-warning')
    } else {
        badgeSev.classList.add('bg-success','text-white')
    }
}

function atribuirEstado(i) {
    if(radares[i].valor >= 7) {
        radares[i].estado = "Saudável"
        qtdSaudavel++;
        return;
    }

    
    if(radares[i].valor >= 3) {
        radares[i].estado = "Atenção"
        qtdAtencao++;
        return;
    }

    radares[i].estado = "Crítico"
    qtdCritico++;
    return;
}

function encontrarRadarMaisCritico() {
    let menor = radares[0].valor;
    let idx = 0;
    
    for(let i=1;i<radares.length;i++) {
        if(radares[i].valor < menor) {
            menor = radares[i].valor;
            idx = i;
        }
    }

    return idx;
}

function atualizarKPIs() {
    kCriticos.innerHTML = qtdCritico;
    kAtencao.innerHTML = qtdAtencao;
    kSaudaveis.innerHTML = qtdSaudavel;
    kProximo.innerHTML = radares[encontrarRadarMaisCritico()].nome;
}


async function baixarRelatorio() {
    try {
        document.getElementById("enviar-aviso").innerHTML = "Baixando arquivo...";

        const resposta = await fetch(
            `https://82aw3a5xre.execute-api.us-east-1.amazonaws.com/relatorios/empresas/${empresaId}/radares/${radarId}`,
            {
                method: "POST"
            }
        );

        if (!resposta.ok) {
            throw new Error("Erro ao gerar relatório: " + resposta.status);
        }

        const pdf = await resposta.blob();
        const url = URL.createObjectURL(pdf);

        const link = document.createElement("a");
        link.href = url;
        link.download = "relatorio.pdf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        console.log("PDF recebido com sucesso!");
        console.log("Tamanho:", pdf.size / 1024, "KB");

        document.getElementById("enviar-aviso").innerHTML = "Arquivo baixado com sucesso!";
    } catch (erro) {
        console.error("Erro:", erro);
        document.getElementById("enviar-aviso").innerHTML = "Não foi possível baixar o relatório.";
    }
}

function verNoRadar() {
    window.location.href = `dashboard-previsao.html?radarId=${radarId}`;
}

carregarDados();