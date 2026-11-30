const API_ENDPOINT = "/previsao/atualizarDados";

const COMPONENT_CONFIG = [
  {
    name: "CPU",
    readingKey: "CPU",
    predictionKey: "cpu",
    alertKey: "Valor alerta CPU",
    callKey: "Valor chamado CPU",
  },
  {
    name: "RAM",
    readingKey: "RAM",
    predictionKey: "ram",
    alertKey: "Valor alerta RAM",
    callKey: "Valor chamado RAM",
  },
  {
    name: "Disco",
    readingKey: "DISCO",
    predictionKey: "disco",
    alertKey: "Valor alerta DISCO",
    callKey: "Valor chamado DISCO",
  },
];

let dadosPrevisao = null;
let selectedComponent = "CPU";
let selectedPeriod = "7 d";

function setText(id, value) {
  const element = document.getElementById(id);
  if (element && value !== undefined && value !== null) {
    element.textContent = value;
  }
}

function obterRadar() {
  const params = new URLSearchParams(window.location.search);
  const empresaId =
    params.get("empresaId") || sessionStorage.getItem("ID_EMPRESA");
  const radarId =
    params.get("radarId") || sessionStorage.getItem("ID_RADAR");

  if (!empresaId || !radarId) {
    throw new Error(
      "A página precisa ser aberta com os parâmetros empresaId e radarId."
    );
  }

  return { empresaId, radarId };
}

function exigirNumero(valor, nomeCampo) {
  const numero = Number(valor);

  if (valor === null || valor === undefined || !Number.isFinite(numero)) {
    throw new Error(`O dado ${nomeCampo} está ausente ou inválido.`);
  }

  return numero;
}

function localizarRadar(payload, radarId, tipo) {
  if (!payload || !Array.isArray(payload.dados)) {
    if (!payload || !payload.dados || typeof payload.dados !== "object") {
      throw new Error(`O JSON de ${tipo} não contém "dados".`);
    }

    const radar = payload.dados[String(radarId)];

    if (!radar) {
      throw new Error(`O radar ${radarId} não foi encontrado em ${tipo}.`);
    }

    return radar;
  }

  const radar = payload.dados.find(
    (item) => item && String(item.id_radar) === String(radarId)
  );

  if (!radar) {
    throw new Error(`O radar ${radarId} não foi encontrado em ${tipo}.`);
  }

  return radar;
}

function localizarLeitura(radar, readingKey) {
  if (!radar || typeof radar !== "object") {
    throw new Error("Os dados de leitura do radar estão ausentes.");
  }

  const componente = Array.isArray(radar.componentes)
    ? radar.componentes.find((item) => item && item[readingKey])
    : null;
  const leitura = radar[readingKey] || (componente && componente[readingKey]);

  if (!leitura || typeof leitura !== "object") {
    throw new Error(`A leitura de ${readingKey} não foi encontrada no radar.`);
  }

  return leitura;
}

function normalizarDadosBrutos(payload, empresaId, radarId) {
  if (!payload || !payload.leitura || !payload.previsao) {
    throw new Error(
      'A rota local deve devolver o par de JSONs: {"leitura": ..., "previsao": ...}.'
    );
  }

  const leituraApi = payload.leitura;
  const previsaoApi = payload.previsao;

  [leituraApi, previsaoApi].forEach((resposta, index) => {
    if (
      resposta.empresa_id !== undefined &&
      String(resposta.empresa_id) !== String(empresaId)
    ) {
      const tipo = index === 0 ? "leitura" : "previsão";
      throw new Error(`A resposta de ${tipo} pertence a outra empresa.`);
    }
  });

  const radarLeitura = localizarRadar(leituraApi, radarId, "leitura");
  const radarPrevisao = localizarRadar(previsaoApi, radarId, "previsão");
  const componentes = {};

  COMPONENT_CONFIG.forEach((config) => {
    const leitura = localizarLeitura(radarLeitura, config.readingKey);
    const previsao = radarPrevisao[config.predictionKey];

    if (!previsao || !Array.isArray(previsao.previsao)) {
      throw new Error(`A previsão de ${config.name} está ausente ou inválida.`);
    }

  const historico = Array.isArray(leitura.historico)
    ? leitura.historico.map((ponto, index) => {
        const registro = ponto && typeof ponto === "object" ? ponto : null;

        return {
          data: registro && registro.horario
            ? registro.horario
            : `Leitura ${index + 1}`,
          valor: exigirNumero(
            registro ? registro.valor : ponto,
            `${config.name}.histórico`
          ),
        };
      })
    : [];

    const previsoes = previsao.previsao.map((ponto) => ({
      data: ponto.data,
      valor: exigirNumero(ponto.previsao, `${config.name}.previsão`),
      clima: ponto.clima || null,
    }));

    const confiabilidade = exigirNumero(
      previsao.confiabilidade,
      `${config.name}.confiabilidade`
    );

    if (confiabilidade < 0 || confiabilidade > 1) {
      throw new Error(`A confiabilidade de ${config.name} deve estar entre 0 e 1.`);
    }

    const limiteAlerta = exigirNumero(
      previsao.valor_alerta ?? radarLeitura[config.alertKey],
      `${config.name}.limiteAlerta`
    );
    const limiteChamado = exigirNumero(
      radarLeitura[config.callKey],
      `${config.name}.limiteChamado`
    );

    if (limiteAlerta < 0 || limiteChamado < 0) {
      throw new Error(`Os limites de ${config.name} não podem ser negativos.`);
    }

    componentes[config.name] = {
      atual: exigirNumero(leitura.ultimo_valor, `${config.name}.atual`),
      historico,
      previsao: previsoes,
      limiteAlerta,
      limiteChamado,
      confiabilidade,
    };
  });

  return {
    radar: {
      id: radarId,
      uuid: radarLeitura.uuid || radarPrevisao.uuid || "",
      modelo: radarLeitura.maquina || "",
      ultimaColeta: radarLeitura["data/hora"] || "",
    },
    componentes,
  };
}

async function carregarDadosPrevisao(empresaId, radarId) {
  if (!empresaId || !radarId) {
    throw new Error("Informe ID da empresa e ID do radar para carregar os dados.");
  }

  const url =
    `${API_ENDPOINT}/${encodeURIComponent(empresaId)}/` +
    `${encodeURIComponent(radarId)}`;
  const response = await fetch(url);
  let payload;

  try {
    payload = await response.json();
  } catch (error) {
    throw new Error("A rota local não devolveu uma resposta JSON válida.");
  }

  if (!response.ok) {
      console.error("Status:", response.status, "Corpo:", payload);
      throw new Error(
        payload.error || `Falha ao carregar os dados: HTTP ${response.status}.`
      );
  }

  dadosPrevisao = normalizarDadosBrutos(payload, empresaId, radarId);
  renderizarDashboard();
  return dadosPrevisao;
}

function mostrarEstadoCarregamento(carregando) {
  const loading = document.getElementById("dashboardLoading");
  const error = document.getElementById("dashboardError");
  const dashboard = document.getElementById("previsaoDashboard");

  if (loading) loading.hidden = !carregando;
  if (error && carregando) error.hidden = true;
  if (dashboard) dashboard.setAttribute("aria-busy", String(carregando));
}

function mostrarErro(mensagem) {
  const error = document.getElementById("dashboardError");
  const loading = document.getElementById("dashboardLoading");

  if (loading) loading.hidden = true;
  setText("dashboardErrorMessage", mensagem);
  if (error) error.hidden = false;
  mostrarEstadoCarregamento(false);
}

function iniciarDashboard() {
  mostrarEstadoCarregamento(true);

  try {
    const { empresaId, radarId } = obterRadar();
    carregarDadosPrevisao(empresaId, radarId)
      .then(() => {
        mostrarEstadoCarregamento(false);
      })
      .catch((error) => {
        console.error("Erro ao carregar dashboard:", error);
        mostrarErro(error.message);
      });
  } catch (error) {
    mostrarErro(error.message);
  }
}

window.StrongEyePrevisao = {
  carregar: carregarDadosPrevisao,
};

const RadarData = {
  labels: ["CPU", "RAM", "Disco"],
  datasets: [
    {
      label: "Atual",
      data: [],
      fill: true,
      backgroundColor: "rgba(54, 162, 235, 0.2)",
      borderColor: "rgb(54, 162, 235)",
      pointBackgroundColor: "rgb(54, 162, 235)",
      pointBorderColor: "#fff",
    },
    {
      label: "Maior previsto no período",
      data: [],
      fill: true,
      backgroundColor: "rgba(255, 159, 64, 0.2)",
      borderColor: "rgb(255, 159, 64)",
      pointBackgroundColor: "rgb(255, 159, 64)",
      pointBorderColor: "#fff",
    },
    {
      label: "Limite de alerta",
      data: [],
      fill: false,
      borderDash: [5, 5],
      borderColor: "rgb(255, 99, 132)",
      pointBackgroundColor: "rgb(255, 99, 132)",
    },
  ],
};

const PrevisaoData = {
  labels: [],

  datasets: [
    {
      label: "Últimas coletas",
      data: [],
      borderColor: "rgba(148, 163, 184, 0.8)",
      backgroundColor: "rgba(148, 163, 184, 0.12)",
      borderWidth: 1.5,
      tension: 0.3,
      pointRadius: 2,
    },
    {
      label: "Previsão",
      data: [],
      borderColor: "rgb(255, 159, 64)",
      backgroundColor: "rgba(255, 159, 64, 0.2)",
      borderDash: [5, 5],
      borderWidth: 3,
      tension: 0.3,
      pointRadius: 4,
    },
    {
      label: "Limite de alerta",
      data: [],
      borderColor: "rgb(255, 99, 132)",
      borderDash: [5, 5],
      borderWidth: 1,
      pointRadius: 0,
      fill: false,
    }
  ]
};

const RadarConfig = {
  type: "radar",
  data: RadarData,
  options: {
    responsive: true,
    maintainAspectRatio: false,

    elements: {
      line: {
        borderWidth: 2,
      },
    },

    scales: {
      r: {
        min: 0,
        max: 100,

        ticks: {
          color: "white",
          backdropColor: "transparent",
          stepSize: 25,
        },

        pointLabels: {
          color: "white",
        },
        grid: {
        color: '#ffffff8c' 
      },
      angleLines: {
        color: '#ffffff59' 
      }
      },
    },
  },
};

const PrevisaoConfig = {
  type: "line",

  data: PrevisaoData,

  options: {
    responsive: true,
    maintainAspectRatio: false,

    scales: {
      y: {
        min: 0,
        max: 100,
        title: {
          display: true,
          text: "Utilização (%)"
        },
        grid: {
        color: '#ffffff00' 
      },
        border: {
        color: '#ffffff00'
      }
      },

      x: {
        title: {
          display: true,
          text: "Últimas coletas e dias previstos"
        },
        grid: {
        color: '#ffffff00' 
      },
        border: {
        color: '#ffffff' 
      }
      }
    }
  }
};


const PrevisaoChart = new Chart(
  document.getElementById("PrevisaoChart"),
  PrevisaoConfig
);
const RadarChart = new Chart(
  document.getElementById("RadarChart"),
  RadarConfig
);


const componentNames = ["CPU", "RAM", "Disco"];

function obterComponenteSelecionado() {
  if (!dadosPrevisao) return null;
  return dadosPrevisao.componentes[selectedComponent];
}

function obterPrevisoesDoPeriodo(componente) {
  const diasSolicitados = Number.parseInt(selectedPeriod, 10);
  return componente.previsao.slice(0, diasSolicitados);
}

function calcularEstatisticas(valores) {
  if (valores.length === 0) return null;

  const soma = valores.reduce((total, valor) => total + valor, 0);
  return {
    media: soma / valores.length,
    maior: Math.max(...valores),
    menor: Math.min(...valores),
  };
}

function classificarComponente(componente, previsoes = componente.previsao) {
  if (!previsoes.length) {
    return "Sem previsão";
  }

  const maiorPrevisto = Math.max(
    ...previsoes.map((ponto) => ponto.valor)
  );

  if (maiorPrevisto >= componente.limiteChamado) {
    return "Crítico";
  }

  if (maiorPrevisto >= componente.limiteAlerta) {
    return "Atenção";
  }

  return "Normal";
}

function atualizarPill(id, texto) {
  const element = document.getElementById(id);
  if (!element) return;

  element.textContent = texto;

  if (texto === "Crítico") {
    element.style.backgroundColor = "var(--color-danger-bg)";
    element.style.color = "var(--color-danger)";
  } else if (texto === "Atenção") {
    element.style.backgroundColor = "rgba(245, 165, 36, 0.18)";
    element.style.color = "var(--color-warning)";
  } else if (texto === "Sem previsão") {
    element.style.backgroundColor = "var(--color-bg)";
    element.style.color = "var(--color-text-muted)";
  } else {
    element.style.backgroundColor = "var(--color-success-bg)";
    element.style.color = "var(--color-success)";
  }
}

function atualizarResumoGeral() {
  const itens = componentNames.map((nome) => {
    const componente = dadosPrevisao.componentes[nome];
    const previsoes = obterPrevisoesDoPeriodo(componente);

    const maiorPrevisto = previsoes.length
      ? Math.max(...previsoes.map((ponto) => ponto.valor))
      : null;

    return {
      nome,
      componente,
      estado: classificarComponente(componente, previsoes),
      maiorPrevisto,
      indiceRisco: maiorPrevisto !== null
        ? componente.limiteAlerta > 0
          ? maiorPrevisto / componente.limiteAlerta
          : maiorPrevisto
        : 0,
    };
  });

  const ordemEstado = {
    Normal: 0,
    "Atenção": 1,
    "Crítico": 2,
    "Sem previsão": -1,
  };

  const estadosValidos = itens.filter(
    (item) => item.estado !== "Sem previsão"
  );

  const estadoGeral = estadosValidos.length
    ? estadosValidos.reduce(
        (maior, item) =>
          ordemEstado[item.estado] > ordemEstado[maior]
            ? item.estado
            : maior,
        "Normal"
      )
    : "Sem previsão";

  const quantidadeAlerta = itens.filter(
    (item) =>
      item.estado === "Atenção" || item.estado === "Crítico"
  ).length;

  const itensComPrevisao = itens.filter(
    (item) => item.maiorPrevisto !== null
  );

  const maiorRisco = itensComPrevisao.length
    ? [...itensComPrevisao].sort(
        (a, b) => b.indiceRisco - a.indiceRisco
      )[0]
    : null;

  setText("overallStatus", estadoGeral);
  setText("alertCount", `${quantidadeAlerta} de ${itens.length}`);

  if (maiorRisco) {
    setText("highestRisk", maiorRisco.nome);

    setText(
      "riskDetail",
      `${maiorRisco.maiorPrevisto.toFixed(1)}% · alerta ${maiorRisco.componente.limiteAlerta}%`
    );

    setText(
      "radarInsight",
      `Maior valor previsto: ${maiorRisco.nome} (${maiorRisco.maiorPrevisto.toFixed(1)}%).`
    );
  } else {
    setText("highestRisk", "Indisponível");
    setText("riskDetail", "Nenhuma previsão disponível");
    setText("radarInsight", "Não há previsões para analisar.");
  }

  setText(
    "radarTitle",
    `RAD-${String(dadosPrevisao.radar.id).padStart(3, "0")}`
  );

  atualizarPill("headerStatus", estadoGeral);
}


function atualizarKpis() {
  const componente = obterComponenteSelecionado();
  const previsoes = obterPrevisoesDoPeriodo(componente);
  const estatisticas = calcularEstatisticas(
    previsoes.map((ponto) => ponto.valor)
  );
  const status = classificarComponente(componente, previsoes);
  const diasSolicitados = Number.parseInt(selectedPeriod, 10);
  const cruzamento = previsoes.find(
    (ponto) => ponto.valor >= componente.limiteAlerta
  );
 const maiorPrevisto = estatisticas ? estatisticas.maior : null;

const faltam = maiorPrevisto !== null
  ? componente.limiteAlerta - maiorPrevisto
  : null;

  setText("detailTitle", `${selectedComponent} · previsão para ${selectedPeriod}`);
  setText("currentValue", `${componente.atual.toFixed(1)}%`);
  setText(
    "averageValue",
    estatisticas ? `${estatisticas.media.toFixed(1)}%` : "Indisponível"
  );
  setText(
    "maxValue",
    estatisticas ? `${estatisticas.maior.toFixed(1)}%` : "Indisponível"
  );
  setText(
    "minValue",
    estatisticas ? `${estatisticas.menor.toFixed(1)}%` : "Indisponível"
  );
  setText(
  "toLimitLabel",
  faltam === null
    ? "Limite previsto" : faltam >= 0 ? "Falta até o alerta previsto" : "Acima do alerta previsto"
  );

  setText(
    "toLimit",
    faltam === null ? "—" : `${Math.abs(faltam).toFixed(1)}%`
  );
  setText(
    "timeToLimit",
    cruzamento
      ? cruzamento.data
      : `Não prevista em ${previsoes.length} dias`
  );
  setText(
    "reliability",
    `${(componente.confiabilidade * 100).toFixed(1)}%`
  );
  setText(
    "confidenceStatus",
    `Confiabilidade estimada ${(componente.confiabilidade * 100).toFixed(1)}%`
  );
  atualizarPill("componentStatus", status);

  const avisoPeriodo = document.getElementById("periodDataNotice");
  if (avisoPeriodo) {
    const incompleto = previsoes.length < diasSolicitados;
    avisoPeriodo.hidden = !incompleto;
    avisoPeriodo.textContent = incompleto
      ? `A API retornou ${previsoes.length} de ${diasSolicitados} dias para este período.`
      : "";
  }
}

function atualizarGraficoPrevisao() {
  const componente = obterComponenteSelecionado();
  const historico = componente.historico.slice(-3);
  const previsoes = obterPrevisoesDoPeriodo(componente);
  const totalPontos = historico.length + previsoes.length;

  PrevisaoChart.data.labels = [
    ...historico.map((ponto, index) => {
      const coletasAnteriores = historico.length - index - 1;
      return coletasAnteriores
        ? `Coleta -${coletasAnteriores}`
        : "Atual";
    }),
    ...previsoes.map((ponto) =>
      String(ponto.data || "").split(/[T ]/)[0]
    ),
  ];
  PrevisaoChart.data.datasets[0].data = [
    ...historico.map((ponto) => ponto.valor),
    ...previsoes.map(() => null),
  ];
  PrevisaoChart.data.datasets[1].data = [
    ...historico.map((ponto, index) =>
      index === historico.length - 1 ? ponto.valor : null
    ),
    ...previsoes.map((ponto) => ponto.valor),
  ];
  PrevisaoChart.data.datasets[2].data = Array(totalPontos).fill(
    componente.limiteAlerta
  );
  PrevisaoChart.update();
}

function atualizarGraficoRadar() {
  const componentes = componentNames.map(
    (nome) => dadosPrevisao.componentes[nome]
  );

  RadarChart.data.labels = componentNames;
  RadarChart.data.datasets[0].data = componentes.map(
    (componente) => componente.atual
  );
  RadarChart.data.datasets[1].data = componentes.map((componente) => {
    const previsoes = obterPrevisoesDoPeriodo(componente);
    return previsoes.length
      ? Math.max(...previsoes.map((ponto) => ponto.valor))
      : null;
  });
  RadarChart.data.datasets[2].data = componentes.map(
    (componente) => componente.limiteAlerta
  );
  RadarChart.data.datasets[1].label = `Maior previsto (${selectedPeriod})`;
  RadarChart.update();
}

function atualizarClima() {
  const card = document.getElementById("weatherCard");

  if (!card || !dadosPrevisao) return;


  const previsoes = obterPrevisoesDoPeriodo(dadosPrevisao.componentes.CPU);

  const previsoesComClima = previsoes.filter(
    (ponto) => ponto.clima
  );

  const numeroValido = (valor) =>
    valor !== null &&
    valor !== undefined &&
    valor !== "" &&
    Number.isFinite(Number(valor));

  function calcularMediaClimatica(chave) {
    const valores = previsoesComClima
      .map((ponto) => ponto.clima[chave])
      .filter(numeroValido)
      .map(Number);

    if (valores.length === 0) return null;

    const soma = valores.reduce(
      (total, valor) => total + valor,
      0
    );

    return soma / valores.length;
  }

  const temperatura = calcularMediaClimatica("temperatura");
  const umidade = calcularMediaClimatica("umidade");
  const chuva = calcularMediaClimatica("probabilidade_chuva");

  const detalhes = [];

  if (temperatura !== null) {
    detalhes.push(`Temperatura média: ${temperatura.toFixed(1)}°C`);
  }

  if (umidade !== null) {
    detalhes.push(`Umidade média: ${umidade.toFixed(1)}%`);
  }

  const quantidadeDias = previsoesComClima.length;

  setText(
    "weatherCondition",
    quantidadeDias > 0
      ? `Média em ${quantidadeDias} dias com dados`
      : "Dados climáticos indisponíveis"
  );

  setText(
    "weatherDetails",
    detalhes.length
      ? detalhes.join(" · ")
      : "Detalhes climáticos indisponíveis"
  );

  setText(
    "weatherRisk",
    chuva !== null
      ? `${chuva.toFixed(1)}%`
      : "—"
  );

  card.hidden = false;
  card.style.display = "flex";
}

function renderizarDashboard() {
  if (!dadosPrevisao) return;

  const subtitle = [
    dadosPrevisao.radar.modelo,
    dadosPrevisao.radar.ultimaColeta
      ? `Última coleta: ${dadosPrevisao.radar.ultimaColeta}`
      : "",
  ].filter(Boolean);

  setText("radarSubtitle", subtitle.join(" · "));
  atualizarResumoGeral();
  atualizarKpis();
  atualizarGraficoPrevisao();
  atualizarGraficoRadar();
  atualizarClima();
  atualizarEstadoDosBotoes();

  window.dashboardData = {
    radar: dadosPrevisao.radar,
    component: selectedComponent,
    period: selectedPeriod,
    ...obterComponenteSelecionado(),
  };
}

function atualizarEstadoDosBotoes() {
  document.querySelectorAll("[data-component]").forEach((button) => {
    const ativo = button.dataset.component === selectedComponent;
    button.classList.toggle("active", ativo);
    button.setAttribute("aria-pressed", String(ativo));
  });

  document.querySelectorAll("[data-period]").forEach((button) => {
    const ativo = button.dataset.period === selectedPeriod;
    button.classList.toggle("active", ativo);
    button.setAttribute("aria-pressed", String(ativo));
  });
}

function updateDashboard() {
  renderizarDashboard();
}

document.querySelectorAll("[data-component]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedComponent = button.dataset.component;
    updateDashboard();
  });
});

document.querySelectorAll("[data-period]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedPeriod = button.dataset.period;
    updateDashboard();
  });
});

document.getElementById("previousComponent").addEventListener("click", () => {
  const index = componentNames.indexOf(selectedComponent);

  selectedComponent =
    componentNames[
      (index + componentNames.length - 1) % componentNames.length
    ];

  updateDashboard();
});

document.getElementById("nextComponent").addEventListener("click", () => {
  const index = componentNames.indexOf(selectedComponent);

  selectedComponent =
    componentNames[(index + 1) % componentNames.length];

  updateDashboard();
});

const technicianRows = document.getElementById("technicianRows");
if (technicianRows) {
  technicianRows.addEventListener("click", (event) => {
    const button = event.target.closest("[data-tech]");

    if (!button) return;

    document.querySelectorAll("#technicianRows tr").forEach((row) => {
      row.classList.remove("selected-tech");
    });

    button.closest("tr").classList.add("selected-tech");

    showToast(
      `${button.dataset.tech} selecionado para atendimento (demonstração).`
    );
  });
}

let toastTimer;

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

document.getElementById("retryDashboard").addEventListener("click", iniciarDashboard);

iniciarDashboard();
