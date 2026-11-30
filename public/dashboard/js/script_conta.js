let campoNomeConta = document.getElementById('span_nome');
let campoEmailConta = document.getElementById('span_email');

campoNomeConta.innerText = sessionStorage.getItem("NOME_USUARIO");
campoEmailConta.innerText = sessionStorage.getItem("EMAIL_USUARIO");