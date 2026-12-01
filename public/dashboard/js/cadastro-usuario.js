let membroSelecionado = null;

function criarCodigoAtivacao() {
  let caracteres = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let codigo = "";

  for (let i = 0; i < 5; i++) {
    let caracter = Math.floor(Math.random() * caracteres.length);
    codigo += caracteres[caracter];
  }

  return codigo;
}

// mostra o código (ou "-" se não houver) e habilita/desabilita o botão de copiar
function exibirCodigo(codigo) {
  exibicao_codigo.innerText = codigo || '-';
  document.getElementById('btn-copiar').disabled = !codigo;
}

async function copiarCodigo() {
  const codigo = exibicao_codigo.innerText.trim();
  if (!codigo || codigo === '-') return;

  try {
    await navigator.clipboard.writeText(codigo);
  } catch (erro) {
    // fallback para páginas sem https
    const campo = document.createElement('textarea');
    campo.value = codigo;
    document.body.appendChild(campo);
    campo.select();
    document.execCommand('copy');
    campo.remove();
  }

  const botao = document.getElementById('btn-copiar');
  botao.innerHTML = '<i class="fa-solid fa-check"></i> Copiado';
  setTimeout(() => botao.innerHTML = '<i class="fa-solid fa-copy"></i> Copiar', 1500);
}

function abrirModal(id) {
  document.getElementById(id).classList.add('aberto');
}

function fecharModal(id) {
  document.getElementById(id).classList.remove('aberto');
}

async function cadastrarCodigo() {
  var idUsuarioVar = sessionStorage.getItem("ID_USUARIO");
  var codigoVar = criarCodigoAtivacao();
  var idEmpresaVar = sessionStorage.getItem("ID_EMPRESA");
  var cargoVar = cargo_input.value;

  const resposta = await fetch('/codigo/cadastrar', {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      idUsuarioServer: idUsuarioVar,
      codigoServer: codigoVar,
      idEmpresaServer: idEmpresaVar,
      cargoServer: cargoVar
    })
  });

  if (!resposta.ok) {
    mostrarToast("Algo deu errado e o código não pode ser gerado.", 'erro');
    return;
  }

  listarCodigos();
  mostrarToast(`Código ${codigoVar} gerado com sucesso!`);
}

// e-mail com mais de 19 caracteres: 16 + "..."
const limitarEmail = (email) =>
  typeof email === 'string' && email.length > 19 ? email.slice(0, 16) + '...' : email;

// código com usuário atribuído = e-mail diferente de "-"
const temUsuario = (membro) => membro.email && membro.email != "-";

function criarBotaoAcao(membro) {
  const botao = document.createElement('button');
  botao.type = 'button';

  if (temUsuario(membro)) {
    // código em uso: lápis abre o modal para atualizar/excluir o usuário
    botao.className = 'button button--contorno button--icone hv-elevar';
    botao.title = 'Editar membro';
    botao.innerHTML = '<i class="fa-solid fa-pen"></i>';
    botao.onclick = () => abrirModalMembro(membro);
  } else {
    // código sem usuário: lixeira exclui só o código
    botao.className = 'button button--danger button--icone hv-elevar';
    botao.title = 'Excluir código';
    botao.innerHTML = '<i class="fa-solid fa-trash"></i>';
    botao.onclick = () => pedirDeletarCodigo(membro.codigo_ativacao);
  }

  return botao;
}

// igual ao criarLinhaFila da tela de incidentes, com a coluna de ação no final
function criarLinhaMembro(colunas, membro) {
  const linha = document.createElement('div');
  linha.className = 'row';

  for (let i = 0; i < colunas.length; i++) {
    const texto = colunas[i];
    const coluna = document.createElement('div');
    coluna.className = 'wrapper';

    const span = document.createElement('span');
    span.className = 'text text--bold';
    span.textContent = texto ?? '-';

    coluna.appendChild(span);
    linha.appendChild(coluna);
  }

  const acao = document.createElement('div');
  acao.className = 'wrapper coluna-acao';
  acao.appendChild(criarBotaoAcao(membro));
  linha.appendChild(acao);

  return linha;
}

function renderizarMembros(membros) {
  const lista = document.getElementById('lista-membros');
  const linhasAntigas = lista.querySelectorAll('.row:not(.lista-rolagem__cabecalho)');
  for (let i = 0; i < linhasAntigas.length; i++) {
    linhasAntigas[i].remove();
  }

  if (membros.length === 0) {
    const vazio = document.createElement('div');
    vazio.className = 'row';
    vazio.innerHTML = '<span class="text">Nenhum usuário encontrado!</span>';
    lista.appendChild(vazio);
    return;
  }

  for (let i = 0; i < membros.length; i++) {
    const m = membros[i];
    const linha = criarLinhaMembro(
      [m.nome, m.cargo, limitarEmail(m.email), m.data_criacao, m.codigo_ativacao, m.status],
      m
    );

    // e-mail completo ao passar o mouse
    linha.children[2].firstChild.title = m.email ?? '';

    lista.appendChild(linha);
  }
}


// o último código gerado é o de maior id_codigo (id da tabela codigo_ativacao, vindo do /codigo/listar/)
function membroComMaiorIdCodigo(membros) {
  const comId = membros.filter((m) => Number.isFinite(Number(m.id_codigo)));
  if (comId.length === 0) return membros[membros.length - 1];

  return comId.reduce((maior, m) => Number(m.id_codigo) > Number(maior.id_codigo) ? m : maior);
}

function buscarMembros(filtro, pesquisa) {
  return fetch('/codigo/listar/', {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      idUsuarioServer: sessionStorage.getItem("ID_USUARIO"),
      idEmpresaServer: sessionStorage.getItem("ID_EMPRESA"),
      filtroServer: filtro,
      paramPesquisaServer: pesquisa
    })
  }).then((resposta) => resposta.json())
    .then((json) => Array.isArray(json) ? json : []);
}

// lista sem busca e com o filtro padrão, para a busca não mudar o código exibido
function carregarUltimoCodigo() {
  return buscarMembros('1', '').then((membros) => {
    exibirCodigo(membroComMaiorIdCodigo(membros)?.codigo_ativacao);
    return membros;
  });
}

function listarCodigos() {
  const filtro = select_filtro.value;
  const pesquisa = ipt_pesquisa.value || "";

  if (filtro === '1' && !pesquisa) {
    // visão padrão: uma só requisição serve para a lista e para o último código
    carregarUltimoCodigo().then(renderizarMembros);
  } else {
    buscarMembros(filtro, pesquisa).then(renderizarMembros);
    carregarUltimoCodigo();
  }
}

async function deletarCodigo(codigo) {
  fetch(`/codigo/deletar/${codigo}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json"
    }
  }).then(function (resposta) {
    if (resposta.ok) {
      listarCodigos();
      mostrarToast('Código excluído com sucesso!');
    } else {
      mostrarToast("Algo deu errado e o código não pode ser apagado.", 'erro');
    }
  });
}

// ---- modal do lápis (atualizar / excluir usuário) ----

function abrirModalMembro(membro) {
  membroSelecionado = membro;

  document.getElementById('membro-nome').textContent = membro.nome ?? '-';
  document.getElementById('membro-email').textContent = membro.email ?? '-';

  // pré-seleciona o cargo atual do usuário
  const selectCargo = document.getElementById('cargo2_input2');
  const opcao = [...selectCargo.options].find((o) => o.textContent.trim() === String(membro.cargo).trim());
  if (opcao) selectCargo.value = opcao.value;

  abrirModal('modal-membro');
}

function deletarUsuario(id) {
  fetch(`/usuarios/remover/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json"
    }
  }).then(function (resposta) {
    if (resposta.ok) {
      fecharModal('modal-membro');
      listarCodigos();
      mostrarToast('Membro excluído com sucesso!');
    } else {
      mostrarToast("Algo deu errado e o usuário não pode ser apagado.", 'erro');
    }
  });
}

function remover() {
  if (!membroSelecionado) {
    mostrarToast("Selecione um usuário para remover!", 'erro');
    return;
  }

  deletarUsuario(membroSelecionado.id);
}

function atualizarUsuario(codigo, cargo) {
  fetch(`/codigo/atualizar/`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      codigoServer: codigo,
      cargoServer: cargo
    })
  }).then(function (resposta) {
    if (resposta.ok) {
      fecharModal('modal-membro');
      listarCodigos();
      mostrarToast('Alterações salvas com sucesso!');
    } else {
      mostrarToast("Algo deu errado e o código não pode ser atualizado.", 'erro');
    }
  });
}

function atualizar() {
  if (!membroSelecionado) {
    mostrarToast("Selecione um membro para atualizar!", 'erro');
    return;
  }

  let cargo = document.getElementById("cargo2_input2").value;
  atualizarUsuario(membroSelecionado.codigo_ativacao, cargo);
}

// ---- toast (aviso após confirmar) ----

function mostrarToast(mensagem, tipo = 'sucesso', duracao = 3500) {
  const toast = document.createElement('div');
  toast.className = `toast${tipo === 'erro' ? ' toast--erro' : ''}`;
  toast.style.setProperty('--toast-duracao', `${duracao}ms`);

  const icone = document.createElement('i');
  icone.className = tipo === 'erro' ? 'fa-solid fa-circle-xmark' : 'fa-solid fa-circle-check';

  const texto = document.createElement('span');
  texto.textContent = mensagem;

  toast.append(icone, texto);
  document.getElementById('toast-container').appendChild(toast);

  const fechar = () => {
    if (toast.classList.contains('toast--saindo')) return;
    toast.classList.add('toast--saindo');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  };

  toast.addEventListener('click', fechar);
  toast.addEventListener('animationend', (e) => {
    if (e.animationName === 'toast-barra') fechar();
  });
}

// ---- modal de confirmação (substitui os confirm()/alert() nativos) ----

let acaoPendente = null;

// campos: só mostra as linhas que vierem preenchidas (nome, email, cargoNovo/cargoAntigo, codigo)
function abrirConfirmacao({ titulo, campos, pergunta, textoBotao, executar }) {
  const porId = (id) => document.getElementById(id);

  porId('confirm-titulo').textContent = titulo;

  const camposConfirmacao = [['nome', 'confirm-nome'], ['email', 'confirm-email'], ['codigo', 'confirm-codigo']];
  for (let i = 0; i < camposConfirmacao.length; i++) {
    const [chave, id] = camposConfirmacao[i];
    porId(id).textContent = campos[chave] ?? '-';
    porId(`confirm-linha-${chave}`).style.display = campos[chave] === undefined ? 'none' : '';
  }

  porId('confirm-cargo-antigo').textContent = campos.cargoAntigo ?? '-';
  porId('confirm-cargo-novo').textContent = campos.cargoNovo ?? '-';
  porId('confirm-linha-cargo').style.display = campos.cargoNovo === undefined ? 'none' : '';

  porId('confirm-pergunta').textContent = pergunta;
  porId('confirm-aplicar-texto').textContent = textoBotao;

  acaoPendente = executar;
  abrirModal('modal-confirmar');
}

function pedirAtualizar() {
  if (!membroSelecionado) {
    mostrarToast("Selecione um membro para atualizar!", 'erro');
    return;
  }

  const select = document.getElementById('cargo2_input2');
  if (!select.value) {
    mostrarToast("Escolha um cargo antes de atualizar", 'erro');
    return;
  }

  abrirConfirmacao({
    titulo: `Confirmar alterações em ${membroSelecionado.nome ?? 'membro'}`,
    campos: {
      nome: membroSelecionado.nome ?? '-',
      email: membroSelecionado.email ?? '-',
      cargoAntigo: membroSelecionado.cargo ?? '-',
      cargoNovo: select.selectedOptions[0].textContent
    },
    pergunta: 'Deseja confirmar as alterações acima?',
    textoBotao: 'Confirmar alterações',
    executar: atualizar
  });
}

function pedirRemover() {
  if (!membroSelecionado) {
    mostrarToast("Selecione um usuário para remover!", 'erro');
    return;
  }

  abrirConfirmacao({
    titulo: `Excluir ${membroSelecionado.nome ?? 'membro'}?`,
    campos: {
      nome: membroSelecionado.nome ?? '-',
      email: membroSelecionado.email ?? '-'
    },
    pergunta: 'Essa ação não pode ser desfeita. Deseja excluir este membro?',
    textoBotao: 'Confirmar exclusão',
    executar: remover
  });
}

function pedirDeletarCodigo(codigo) {
  abrirConfirmacao({
    titulo: 'Excluir código?',
    campos: { codigo },
    pergunta: 'Essa ação não pode ser desfeita. Deseja excluir este código?',
    textoBotao: 'Confirmar exclusão',
    executar: () => deletarCodigo(codigo)
  });
}

document.getElementById('confirm-cancelar').onclick = () => {
  acaoPendente = null;
  fecharModal('modal-confirmar');
};

document.getElementById('confirm-aplicar').onclick = () => {
  const executar = acaoPendente;
  acaoPendente = null;
  fecharModal('modal-confirmar');

  if (executar) executar();
};

listarCodigos();