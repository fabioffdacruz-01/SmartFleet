// SMARTFLEET - SISTEMA DE GESTÃO DE FROTAS
// Projeto Integrador Final
// Fabio Cruz e Vinicius

const API = "https://6b0c5c884c1437f1e5153af2.mockapi.io";

const API_VEICULOS = `${API}/veiculos`;
const API_ENTREGAS = `${API}/entregas`;

let veiculos = [];
let entregas = [];

const $ = id => document.getElementById(id);

// FORMATAÇÃO MONETÁRIA

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// FORMATAÇÃO DE DATA

function formatarData(data) {
    if (!data) return "-";

    const partes = data.substring(0, 10).split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// SEGURANÇA NA EXIBIÇÃO DOS TEXTOS

function textoSeguro(valor) {
    const elemento = document.createElement("div");
    elemento.textContent = String(valor ?? "");
    return elemento.innerHTML;
}

// COMUNICAÇÃO COM A API

async function requisicao(url, metodo = "GET", dados = null) {
    const opcoes = {
        method: metodo
    };

    if (dados !== null) {
        opcoes.headers = {
            "Content-Type": "application/json"
        };

        opcoes.body = JSON.stringify(dados);
    }

    const resposta = await fetch(url, opcoes);

    if (!resposta.ok) {
        throw new Error(`Erro HTTP: ${resposta.status}`);
    }

    return resposta.json();
}

// CARREGAR DADOS

async function carregarDados() {
    try {
        const resultado = await Promise.all([
            requisicao(API_VEICULOS),
            requisicao(API_ENTREGAS)
        ]);

        veiculos = resultado[0];
        entregas = resultado[1];

        atualizarDashboard();
        exibirVeiculos();
        exibirEntregas();
        atualizarSelectVeiculos();

    } catch (erro) {
        console.error(erro);
        alert("Erro ao carregar os dados da API.");
    }
}

// DASHBOARD

function atualizarDashboard() {

    $("totalVeiculos").textContent = veiculos.length;

    $("totalDisponiveis").textContent =
        veiculos.filter(v => v.status === "Disponível").length;

    $("totalTransito").textContent =
        veiculos.filter(v => v.status === "Em Trânsito").length;

    $("totalManutencao").textContent =
        veiculos.filter(v => v.status === "Manutenção").length;

    $("totalEntregas").textContent = entregas.length;

    const valorTotal = entregas.reduce(
        (total, entrega) => total + Number(entrega.valor_carga || 0),
        0
    );

    $("valorTotal").textContent = formatarMoeda(valorTotal);
}

// EXIBIR VEÍCULOS

function exibirVeiculos() {

    const lista = $("listaVeiculos");

    const pesquisa = $("pesquisaVeiculo").value.toLowerCase();

    const filtro = $("filtroStatus").value;

    lista.innerHTML = "";

    const filtrados = veiculos.filter(v => {

        const texto =
            `${v.placa} ${v.modelo} ${v.motorista}`.toLowerCase();

        return texto.includes(pesquisa) &&
            (!filtro || v.status === filtro);
    });

    if (filtrados.length === 0) {
        lista.textContent = "Nenhum veículo encontrado.";
        return;
    }

    filtrados.forEach(v => {

        let classeCard = "";
        let classeStatus = "";

        if (v.status === "Disponível") {
            classeCard = "disponivel";
            classeStatus = "disponivel";
        }

        if (v.status === "Em Trânsito") {
            classeCard = "transito";
            classeStatus = "transito";
        }

        if (v.status === "Manutenção") {
            classeCard = "erro";
            classeStatus = "manutencao";
        }

        const card = document.createElement("article");

        card.className = `card ${classeCard}`;

        card.innerHTML = `
            <h3>🚛 ${textoSeguro(v.modelo)}</h3>

            <span class="status ${classeStatus}">
                ${textoSeguro(v.status)}
            </span>

            <p><strong>Placa:</strong>
                ${textoSeguro(v.placa)}
            </p>

            <p><strong>Motorista:</strong>
                ${textoSeguro(v.motorista)}
            </p>

            <div class="acoes">
                <button class="btn-editar">Editar</button>
                <button class="btn-excluir">Excluir</button>
            </div>
        `;

        card.querySelector(".btn-editar")
            .addEventListener("click", () => editarVeiculo(v.id));

        card.querySelector(".btn-excluir")
            .addEventListener("click", () => excluirVeiculo(v.id));

        lista.appendChild(card);
    });
}

// CADASTRAR E ATUALIZAR VEÍCULO

$("formVeiculo").addEventListener("submit", async function(evento) {

    evento.preventDefault();

    const id = $("veiculoEdicaoId").value;

    const dados = {
        placa: $("placa").value.trim().toUpperCase(),
        modelo: $("modelo").value.trim(),
        motorista: $("motorista").value.trim(),
        status: $("status").value
    };

    if (!dados.placa || !dados.modelo || !dados.motorista) {
        alert("Preencha todos os campos.");
        return;
    }

    const placaDuplicada = veiculos.some(v =>
        v.placa.toUpperCase() === dados.placa &&
        String(v.id) !== id
    );

    if (placaDuplicada) {
        alert("Esta placa já está cadastrada.");
        return;
    }

    const botao = $("btnVeiculo");
    botao.disabled = true;

    try {

        if (id) {
            await requisicao(
                `${API_VEICULOS}/${id}`,
                "PUT",
                dados
            );
        } else {
            await requisicao(
                API_VEICULOS,
                "POST",
                dados
            );
        }

        this.reset();

        $("veiculoEdicaoId").value = "";
        botao.textContent = "Salvar Veículo";

        await carregarDados();

        alert("Veículo salvo com sucesso!");

    } catch (erro) {
        console.error(erro);
        alert("Erro ao salvar o veículo.");
    } finally {
        botao.disabled = false;
    }
});

// EDITAR VEÍCULO

function editarVeiculo(id) {

    const veiculo = veiculos.find(v => v.id === id);

    if (!veiculo) return;

    $("veiculoEdicaoId").value = veiculo.id;
    $("placa").value = veiculo.placa;
    $("modelo").value = veiculo.modelo;
    $("motorista").value = veiculo.motorista;
    $("status").value = veiculo.status;

    $("btnVeiculo").textContent = "Atualizar Veículo";

    $("formVeiculo").scrollIntoView({
        behavior: "smooth"
    });
}

// EXCLUIR VEÍCULO

async function excluirVeiculo(id) {

    const possuiEntregas = entregas.some(
        e => String(e.veiculoId) === String(id)
    );

    if (possuiEntregas) {
        alert("Este veículo possui entregas vinculadas.");
        return;
    }

    if (!confirm("Deseja realmente excluir este veículo?")) {
        return;
    }

    try {

        await requisicao(
            `${API_VEICULOS}/${id}`,
            "DELETE"
        );

        await carregarDados();

    } catch (erro) {
        console.error(erro);
        alert("Erro ao excluir o veículo.");
    }
}

// ATUALIZAR LISTA DE VEÍCULOS NO FORMULÁRIO

function atualizarSelectVeiculos() {

    const select = $("veiculoId");

    const selecionado = select.value;

    select.innerHTML =
        '<option value="">Selecione o veículo</option>';

    veiculos.forEach(v => {

        if (
            v.status === "Manutenção" &&
            String(v.id) !== selecionado
        ) return;

        const option = document.createElement("option");

        option.value = v.id;

        option.textContent =
            `${v.placa} - ${v.modelo}`;

        option.disabled = v.status === "Manutenção";

        select.appendChild(option);
    });

    select.value = selecionado;
}

// EXIBIR ENTREGAS

function exibirEntregas() {

    const lista = $("listaEntregas");

    lista.innerHTML = "";

    if (entregas.length === 0) {
        lista.textContent = "Nenhuma entrega cadastrada.";
        return;
    }

    entregas.forEach(entrega => {

        const veiculo = veiculos.find(
            v => String(v.id) === String(entrega.veiculoId)
        );

        const card = document.createElement("article");

        card.className = "card";

        card.innerHTML = `

            <h3>📦 Entrega #${textoSeguro(entrega.id)}</h3>

            <p><strong>Veículo:</strong>
                ${textoSeguro(veiculo ? veiculo.modelo : "Não encontrado")}
            </p>

            <p><strong>Placa:</strong>
                ${textoSeguro(veiculo ? veiculo.placa : "-")}
            </p>

            <p><strong>Valor da carga:</strong>
                ${formatarMoeda(entrega.valor_carga)}
            </p>

            <div class="rodape-card">
                <span>📍 ${textoSeguro(entrega.destino)}</span>
                <span>📅 ${textoSeguro(formatarData(entrega.prazo))}</span>
            </div>

            <div class="acoes">
                <button class="btn-editar">Editar</button>
                <button class="btn-excluir">Excluir</button>
            </div>
        `;

        card.querySelector(".btn-editar")
            .addEventListener("click", () => editarEntrega(entrega.id));

        card.querySelector(".btn-excluir")
            .addEventListener("click", () => excluirEntrega(entrega.id));

        lista.appendChild(card);
    });
}

// CADASTRAR E ATUALIZAR ENTREGA

$("formEntrega").addEventListener("submit", async function(evento) {

    evento.preventDefault();

    const id = $("entregaEdicaoId").value;

    const dados = {
        veiculoId: $("veiculoId").value,
        destino: $("destino").value.trim(),
        valor_carga: Number($("valorCarga").value),
        prazo: $("prazo").value
    };

    const veiculo = veiculos.find(
        v => String(v.id) === dados.veiculoId
    );

    if (!veiculo || veiculo.status === "Manutenção") {
        alert("Selecione um veículo apto para entrega.");
        return;
    }

    if (!dados.destino || !dados.prazo) {
        alert("Preencha todos os campos.");
        return;
    }

    const botao = $("btnEntrega");

    botao.disabled = true;

    try {

        if (id) {
            await requisicao(
                `${API_ENTREGAS}/${id}`,
                "PUT",
                dados
            );
        } else {
            await requisicao(
                API_ENTREGAS,
                "POST",
                dados
            );
        }

        this.reset();

        $("entregaEdicaoId").value = "";

        botao.textContent = "Salvar Entrega";

        await carregarDados();

        alert("Entrega salva com sucesso!");

    } catch (erro) {
        console.error(erro);
        alert("Erro ao salvar a entrega.");
    } finally {
        botao.disabled = false;
    }
});

// EDITAR ENTREGA

function editarEntrega(id) {

    const entrega = entregas.find(e => e.id === id);

    if (!entrega) return;

    $("entregaEdicaoId").value = entrega.id;
    $("veiculoId").value = entrega.veiculoId;
    $("destino").value = entrega.destino;
    $("valorCarga").value = entrega.valor_carga;
    $("prazo").value = entrega.prazo.substring(0, 10);

    $("btnEntrega").textContent = "Atualizar Entrega";

    $("formEntrega").scrollIntoView({
        behavior: "smooth"
    });
}

// EXCLUIR ENTREGA

async function excluirEntrega(id) {

    if (!confirm("Deseja realmente excluir esta entrega?")) {
        return;
    }

    try {

        await requisicao(
            `${API_ENTREGAS}/${id}`,
            "DELETE"
        );

        await carregarDados();

    } catch (erro) {
        console.error(erro);
        alert("Erro ao excluir a entrega.");
    }
}

// EVENTOS DE PESQUISA E FILTRO

$("pesquisaVeiculo").addEventListener(
    "input",
    exibirVeiculos
);

$("filtroStatus").addEventListener(
    "change",
    exibirVeiculos
);

// INICIALIZAÇÃO DO SISTEMA

carregarDados();

// ATUALIZAÇÃO AUTOMÁTICA A CADA 30 SEGUNDOS

setInterval(() => {
    carregarDados();
}, 30000);