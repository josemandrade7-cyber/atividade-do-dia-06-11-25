let fila = [];
let historico = [];
let totalAtendidos = 0;
let horarios = [];

let contadorNormal = 0;
let contadorPref = 0;

// Relógio digital
function atualizaHora() {
  const agora = new Date();
  document.getElementById("horaAtual").textContent = agora.toLocaleTimeString();
}
setInterval(atualizaHora, 1000);
atualizaHora();

// Geração de senha
document.getElementById("btnNormal").addEventListener("click", () => gerarSenha("normal"));
document.getElementById("btnPreferencial").addEventListener("click", () => gerarSenha("preferencial"));
document.getElementById("btnChamar").addEventListener("click", chamarProximo);

// Modal agendamento
const modal = document.getElementById("modal");
document.getElementById("btnVirtual").addEventListener("click", () => modal.style.display = "flex");
document.getElementById("cancelarAgendamento").addEventListener("click", () => modal.style.display = "none");
document.getElementById("confirmarAgendamento").addEventListener("click", confirmarAgendamento);

function gerarSenha(tipo) {
  let senha = "";
  if (tipo === "normal") {
    contadorNormal++;
    senha = `N-${contadorNormal.toString().padStart(3, "0")}`;
  } else {
    contadorPref++;
    senha = `P-${contadorPref.toString().padStart(3, "0")}`;
  }

  fila.push({ tipo, senha, prioridade: tipo === "preferencial" ? 2 : 1 });
  atualizarFila();
}

// Exibir fila
function atualizarFila() {
  const div = document.getElementById("lista-fila");
  div.innerHTML = "";
  fila.forEach(item => {
    const card = document.createElement("div");
    card.classList.add("card-senha");
    if (item.tipo === "preferencial") card.classList.add("preferencial");
    card.textContent = `${item.senha} - ${item.tipo.toUpperCase()}`;
    div.appendChild(card);
  });
}

// Chamar próximo com prioridade (3:1 dinâmica)
let contNormal = 0;
function chamarProximo() {
  if (fila.length === 0) {
    document.getElementById("emAtendimento").textContent = "Nenhum paciente na fila.";
    return;
  }

  let proximo;
  // Mantém proporção 3 preferenciais para 1 normal, baseado em peso
  const pref = fila.filter(f => f.tipo === "preferencial");
  const norm = fila.filter(f => f.tipo === "normal");

  if ((contNormal === 0 || pref.length >= 3) && pref.length > 0) {
    proximo = fila.splice(fila.findIndex(f => f.tipo === "preferencial"), 1)[0];
    contNormal++;
  } else if (norm.length > 0) {
    proximo = fila.splice(fila.findIndex(f => f.tipo === "normal"), 1)[0];
    contNormal = 0;
  }

  if (!proximo) return;

  document.getElementById("emAtendimento").textContent = proximo.senha;
  historico.unshift(proximo.senha);
  horarios.push(new Date());
  totalAtendidos++;

  atualizarHistorico();
  atualizarTMA();
  atualizarFila();
}

function atualizarHistorico() {
  const lista = document.getElementById("ultimasChamadas");
  lista.innerHTML = historico.slice(0, 5).map(s => `<li>${s}</li>`).join("");
  document.getElementById("totalAtendidos").textContent = totalAtendidos;
}

function atualizarTMA() {
  if (horarios.length < 2) return;
  let totalSegundos = 0;
  for (let i = 1; i < horarios.length; i++) {
    totalSegundos += (horarios[i] - horarios[i - 1]) / 1000;
  }
  const media = totalSegundos / (horarios.length - 1);
  document.getElementById("tma").textContent = `${media.toFixed(1)} seg`;
}

// Agendamento Virtual
function confirmarAgendamento() {
  const nome = document.getElementById("nomeVirtual").value;
  const data = document.getElementById("dataVirtual").value;
  const hora = document.getElementById("horaVirtual").value;

  if (!nome || !data || !hora) {
    alert("Preencha todos os campos!");
    return;
  }

  alert(`✅ Atendimento virtual agendado para ${nome} em ${data} às ${hora}.`);
  modal.style.display = "none";

  // Limpar campos
  document.getElementById("nomeVirtual").value = "";
  document.getElementById("dataVirtual").value = "";
  document.getElementById("horaVirtual").value = "";
}
