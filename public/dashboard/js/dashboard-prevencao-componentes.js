faixa = document.getElementById("faixa");

var qtdSaudavel = 0, qtdAtencao = 0, qtdCritico = 0;

let radares = [
    {
        nome: "Radar SP-01",
        componente: "RAM",
        valor: 0.7,
        dataPrevista: "17/11/2026",
        inclinacao: 0.12,
        rquadrado: 0.91,
        parametro: 80
    },
    {
        nome: "Radar RJ-05",
        componente: "CPU",
        valor: 3.1,
        dataPrevista: "19/11/2026",
        inclinacao: 0.08,
        rquadrado: 0.84,
        parametro: 80
    },
    {
        nome: "Radar SP-02",
        componente: "Disco",
        valor: 5.3,
        dataPrevista: "19/11/2026",
        inclinacao: 0.03,
        rquadrado: 0.78,
        parametro: 80
    },
]

const largura = faixa.clientWidth;
const parte = largura / 14;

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
    titulo.innerHTML = radares[i].nome;
    subtitulo.innerHTML = `Exibindo informações do componente: ${radares[i].componente}`;
    badgeSev.innerText = radares[i].estado;
    atualizaBadge(i);
    kData.innerHTML = radares[i].dataPrevista;
    kTaxa.innerHTML = radares[i].inclinacao;
    kR2.innerHTML = radares[i].rquadrado;
    kParam.innerHTML = radares[i].parametro;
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

exibirRadaresFaixa();
atualizarKPIs();
