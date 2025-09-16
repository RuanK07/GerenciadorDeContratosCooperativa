// Global variables
let rawData = [];
let processedData = [];

// DOM Elements
const fileInput = document.getElementById("fileInput");
const uploadArea = document.getElementById("uploadArea");
const fileInfo = document.getElementById("fileInfo");
const fileName = document.getElementById("fileName");
const dashboardSection = document.querySelector(".dashboard"); // Renomeado para evitar conflito com ID

// Filters
const mesFilter = document.getElementById("mesFilter");
const setorFilter = document.getElementById("setorFilter");
const contratoFilter = document.getElementById("contratoFilter");

// Table
const tableBody = document.getElementById("tableBody");
const exportBtn = document.getElementById("exportBtn");

// Contract cards container
const contractCards = document.getElementById("contractCards");

// Tabs
const tabButtons = document.querySelectorAll(".tab-button");
const tabContents = document.querySelectorAll(".tab-content");

// Section buttons and content
const showTableBtn = document.getElementById("showTableBtn");
const showContractsBtn = document.getElementById("showContractsBtn");
const tableSection = document.getElementById("tableSection");
const contractAnalysisSection = document.getElementById("contractAnalysisSection");

// Initialize the application


function initializeEventListeners() {
    // File upload events
    uploadArea.addEventListener("click", () => fileInput.click());
    uploadArea.addEventListener("dragover", handleDragOver);
    uploadArea.addEventListener("dragleave", handleDragLeave);
    uploadArea.addEventListener("drop", handleDrop);
    fileInput.addEventListener("change", handleFileSelect);

    // Filter events
    mesFilter.addEventListener("change", applyFilters);
    setorFilter.addEventListener("change", applyFilters);
    contratoFilter.addEventListener("change", applyFilters);

    // Export button
    exportBtn.addEventListener("click", exportData);

    // Tab navigation
    tabButtons.forEach(button => {
        button.addEventListener("click", () => {
            const tabId = button.dataset.tab;
            showTab(tabId);
        });
    });

    // Section visibility buttons
    showTableBtn.addEventListener("click", () => {
        tableSection.classList.toggle("hidden");
        if (!tableSection.classList.contains("hidden")) {
            applyFilters(); // Chamar applyFilters para garantir que os dados filtrados sejam usados
            renderSectorPieChart(processedData); // Renderizar o gráfico quando a seção for exibida
        } else {
            if (sectorPieChartInstance) {
                sectorPieChartInstance.destroy(); // Destruir o gráfico quando a seção for ocultada
            }
        }
    });

    showContractsBtn.addEventListener("click", () => {
        contractAnalysisSection.classList.toggle("hidden");
        if (!contractAnalysisSection.classList.contains("hidden")) {
            applyFilters(); // Chamar applyFilters para garantir que os dados filtrados sejam usados
        }
    });
}

function showTab(tabId) {
    tabContents.forEach(content => {
        content.classList.remove("active");
    });
    tabButtons.forEach(button => {
        button.classList.remove("active");
    });

    document.getElementById(tabId).classList.add("active");
    document.querySelector(`.tab-button[data-tab="${tabId}"]`).classList.add("active");
}

function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add("dragover");
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove("dragover");
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove("dragover");
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        processFile(files[0]);
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        processFile(file);
    }
}

function processFile(file) {
    const fileExtension = file.name.split(".").pop().toLowerCase();
    
    if (!["xlsx", "xls", "csv"].includes(fileExtension)) {
        alert("Por favor, selecione um arquivo Excel (.xlsx, .xls) ou CSV (.csv)");
        return;
    }

    fileName.textContent = file.name;
    fileInfo.style.display = "flex";

    const reader = new FileReader();
    
    if (fileExtension === "csv") {
        reader.onload = function(e) {
            const csv = e.target.result;
            parseCSV(csv);
        };
        reader.readAsText(file);
    } else {
        reader.onload = function(e) {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: "array" });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            parseExcel(jsonData);
        };
        reader.readAsArrayBuffer(file);
    }
}

function parseCSV(csv) {
    const lines = csv.split("\n");
    const headers = lines[0].split(",").map(h => h.trim());
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim()) {
            const values = lines[i].split(",").map(v => v.trim());
            const row = {};
            headers.forEach((header, index) => {
                row[header] = values[index] || "";
            });
            data.push(row);
        }
    }
    
    processRawData(data);
}

function parseExcel(jsonData) {
    if (jsonData.length < 3) {
        alert("A planilha deve ter pelo menos 3 linhas (cabeçalho e dados)");
        return;
    }

    // Assumindo que a linha 2 (índice 1) contém os cabeçalhos
    const headers = jsonData[1];
    const data = [];
    
    // Processar dados a partir da linha 3 (índice 2)
    for (let i = 2; i < jsonData.length; i++) {
        const row = jsonData[i];
        if (row && row.length > 0 && row[0]) { // Verificar se a linha não está vazia
            const rowData = {};
            headers.forEach((header, index) => {
                if (header) {
                    rowData[header] = row[index] || "";
                }
            });
            data.push(rowData);
        }
    }
    
    processRawData(data);
}

function processRawData(data) {
    rawData = data;
    
    // Mapear e limpar os dados
    processedData = data.map(row => {
        // Normalizar nomes das colunas
        const normalizedRow = {};
        Object.keys(row).forEach(key => {
            const normalizedKey = key.toString().trim().toUpperCase();
            normalizedRow[normalizedKey] = row[key];
        });
        
        return {
            mes: normalizedRow["MES"] || normalizedRow["MÊS"] || "",
            setor: normalizedRow["SETOR"] || "",
            valor: parseFloat(normalizedRow["VALOR"]?.toString().replace(/[^\d.-]/g, "") || 0),
            tetoMensal: parseFloat(normalizedRow["TETO MENSAL"]?.toString().replace(/[^\d.-]/g, "") || 0),
            saldoAtual: parseFloat(normalizedRow["SALDO ATUAL"]?.toString().replace(/[^\d.-]/g, "") || 0),
            vencimento: normalizedRow["VENCIMENTO ATA/CONTRATO"] || normalizedRow["VENCIMENTO"] || "",
            nup: normalizedRow["NUP"] || "",
            contrato: normalizedRow["CONTRATO"] || "",
            observacoes: normalizedRow["OBSERVAÇÕES"] || normalizedRow["OBSERVACOES"] || "",
            aditivos: parseFloat(normalizedRow["ADITIVOS DO CONTRATO"]?.toString().replace(/[^\d.-]/g, "") || 0),
            statusOriginal: normalizedRow["STATUS"] || "" // Adiciona o status original da planilha
        };
    }).filter(row => row.setor && row.valor > 0); // Filtrar linhas válidas

    if (processedData.length === 0) {
        alert("Nenhum dado válido foi encontrado na planilha. Verifique se as colunas estão nomeadas corretamente.");
        return;
    }

    // Calcular campos adicionais
    processedData = processedData.map(row => ({
        ...row,
        tetoAnual: row.tetoMensal * 12,
        orcamentoTotal: (row.tetoMensal * 12) + row.aditivos,
        utilizacaoPercent: row.tetoMensal > 0 ? (row.valor / row.tetoMensal * 100) : 0,
    }));

    // Agrupar dados por contrato para determinar o status mais recente
    const contractStatusMap = {};
    processedData.forEach(row => {
        const contrato = row.contrato;
        const mes = row.mes;
        const statusOriginal = row.statusOriginal;

        if (contrato) {
            if (!contractStatusMap[contrato]) {
                contractStatusMap[contrato] = { latestMes: '', latestStatus: null };
            }

            // Comparar meses para encontrar o mais recente com status
            if (statusOriginal && statusOriginal.trim() !== '') {
                // Simples comparação de string para o mês, pode ser melhorado com Date objects se o formato do mês for consistente (YYYY-MM)
                if (contractStatusMap[contrato].latestMes === '' || mes > contractStatusMap[contrato].latestMes) {
                    contractStatusMap[contrato].latestMes = mes;
                    contractStatusMap[contrato].latestStatus = getContractStatus(row);
                }
            }
        }
    });

    // Atribuir o status mais recente a todas as linhas do mesmo contrato
    processedData = processedData.map(row => ({
        ...row,
        status: contractStatusMap[row.contrato]?.latestStatus || { text: "SEM STATUS", class: "status-active" }
    }));

    // Mostrar dashboard e popular dados
    showTab("dashboard"); // Mudar para a aba do dashboard após o upload
    populateFilters();
    
    // Scroll para o dashboard
    dashboardSection.scrollIntoView({ behavior: "smooth" });
}

function getContractStatus(row) {
    // Usar apenas o status da coluna STATUS da planilha
    if (row.statusOriginal && row.statusOriginal.trim() !== "") {
        const status = row.statusOriginal.trim().toUpperCase();
        
        // Mapear os status da planilha para as classes CSS apropriadas
        switch (status) {
            case "VENCIDO":
                return { text: "VENCIDO", class: "status-danger" };
            case "EM EXECUÇÃO":
            case "EM EXECUCAO":
                return { text: "EM EXECUÇÃO", class: "status-active" };
            case "AGUARDANDO PUBLICAÇÃO DO ADITIVO":
            case "AGUARDANDO PUBLICACAO DO ADITIVO":
                return { text: "AGUARDANDO PUBLICAÇÃO DO ADITIVO", class: "status-warning" };
            default:
                return { text: status, class: "status-active" };
        }
    }
    
    // Se não houver status na planilha, retornar status padrão
    return { text: "SEM STATUS", class: "status-active" };
}

function populateFilters() {
    // Limpar filtros
    mesFilter.innerHTML = "<option value=\"\">Todos os meses</option>";
    setorFilter.innerHTML = "<option value=\"\">Todos os setores</option>";
    contratoFilter.innerHTML = "<option value=\"\">Todos os contratos</option>";

    // Obter valores únicos
    const meses = [...new Set(processedData.map(row => row.mes))].filter(Boolean).sort();
    const setores = [...new Set(processedData.map(row => row.setor))].filter(Boolean).sort();
    const contratos = [...new Set(processedData.map(row => row.contrato))].filter(Boolean).sort();

    // Popular filtros
    meses.forEach(mes => {
        const option = document.createElement("option");
        option.value = mes;
        option.textContent = mes;
        mesFilter.appendChild(option);
    });

    setores.forEach(setor => {
        const option = document.createElement("option");
        option.value = setor;
        option.textContent = setor;
        setorFilter.appendChild(option);
    });

    contratos.forEach(contrato => {
        const option = document.createElement("option");
        option.value = contrato;
        option.textContent = contrato;
        contratoFilter.appendChild(option);
    });
}

function applyFilters() {
    const mesValue = mesFilter.value;
    const setorValue = setorFilter.value;
    const contratoValue = contratoFilter.value;

    const filteredData = processedData.filter(row => {
        return (!mesValue || row.mes === mesValue) &&
               (!setorValue || row.setor === setorValue) &&
               (!contratoValue || row.contrato === contratoValue);
    });

    createContractCards(filteredData);
    renderSectorPieChart(filteredData);
    renderMonthlyBarChart(filteredData);
}



function createContractCards(data = processedData) {
    contractCards.innerHTML = "";
    
    // Agrupar dados por contrato
    const contractData = {};
    data.forEach(row => {
        if (!contractData[row.contrato]) {
            contractData[row.contrato] = {
                contrato: row.contrato,
                valorEmpenhadoCalculado: 0,
                tetoTotal: 0,
                saldoAtual: 0,
                vencimento: row.vencimento,
                setores: new Set(),
                status: row.status
            };
        }
        // O valor empenhado agora é calculado com base na nova lógica
        contractData[row.contrato].valorEmpenhadoCalculado = (row.tetoMensal * 12 + row.aditivos) - row.saldoAtual;
        contractData[row.contrato].tetoTotal = (row.tetoMensal * 12) + row.aditivos;
        contractData[row.contrato].saldoAtual = row.saldoAtual;
        contractData[row.contrato].setores.add(row.setor);
    });

    Object.values(contractData).forEach(contract => {
        const utilizacao = contract.tetoTotal > 0 ? (contract.valorEmpenhadoCalculado / contract.tetoTotal * 100) : 0;
        
        const card = document.createElement("div");
        card.className = "contract-card";
        card.dataset.contract = contract.contrato;
        card.addEventListener("click", () => showContractDetails(contract.contrato));
        card.innerHTML = `
            <div class=\"contract-header\">
                <div class=\"contract-number\">${contract.contrato}</div>
                <div class=\"contract-status ${contract.status.class}\">${contract.status.text}</div>
            </div>
            <div class=\"contract-info\">
                <div class=\"contract-info-item\">
                    <span class=\"contract-info-label\">Valor Empenhado:</span>
                    <span class=\"contract-info-value\">${formatCurrency(contract.valorEmpenhadoCalculado)}</span>
                </div>
                <div class=\"contract-info-item\">
                    <span class=\"contract-info-label\">Teto Total:</span>
                    <span class=\"contract-info-value\">${formatCurrency(contract.tetoTotal)}</span>
                </div>
                <div class=\"contract-info-item\">
                    <span class=\"contract-info-label\">Saldo Atual:</span>
                    <span class=\"contract-info-value\">${formatCurrency(contract.saldoAtual)}</span>
                </div>
                <div class=\"contract-info-item\">
                    <span class=\"contract-info-label\">Vencimento:</span>
                    <span class=\"contract-info-value\">${formatDate(contract.vencimento)}</span>
                </div>

            </div>
            <div class=\"progress-bar\">
                <div class=\"progress-fill\" style=\"width: ${Math.min(utilizacao, 100)}%\"></div>
            </div>
            <div style=\"text-align: center; margin-top: 10px; font-size: 0.9rem; color: #718096;\">
                Utilização: ${utilizacao.toFixed(1)}%
            </div>
        `;
        contractCards.appendChild(card);
    });
}

function exportData() {
    const dataToExport = processedData.map(row => ({
        "Mês": row.mes,
        "Setor": row.setor,
        "Valor Empenhado": row.valorEmpenhadoCalculado,
        "Teto Mensal": row.tetoMensal,
        "Teto Anual": row.tetoAnual,
        "Saldo Atual": row.saldoAtual,
        "Utilização (%)": row.utilizacaoPercent.toFixed(2),
        "Contrato": row.contrato,
        "Vencimento": row.vencimento,
        "Status": row.status.text,
        "NUP": row.nup,
        "Observações": row.observacoes
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Análise de Empenhos");
    
    const fileName = `analise_empenhos_${new Date().toISOString().split("T")[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
}

// Utility functions
function formatCurrency(value) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL"
    }).format(value);
}

function formatDate(dateString) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("pt-BR");
}

function getUtilizationClass(percentage) {
    if (percentage >= 90) return "text-danger";
    if (percentage >= 70) return "text-warning";
    return "text-success";
}




function showContractDetails(contractNumber) {
    document.getElementById("contractAnalysisSection").classList.add("hidden");
    document.getElementById("contractDetailsSection").classList.remove("hidden");
    document.getElementById("contractDetailsTitle").textContent = contractNumber;

    const contractData = processedData.filter(row => row.contrato === contractNumber);

    if (contractData.length > 0) {
        // 1. Calcular a média de uso mensal
        let totalValor = 0;
        const monthsWithData = new Set();
        contractData.forEach(row => {
            totalValor += row.valor;
            if (row.mes) {
                monthsWithData.add(row.mes);
            }
        });

        const numberOfMonths = monthsWithData.size; // Usar o número de meses com dados
        const monthlyUsage = numberOfMonths > 0 ? totalValor / numberOfMonths : 0;

        // 2. Calcular a estimativa de duração
        const latestSaldoAtual = contractData[contractData.length - 1].saldoAtual; // Pega o saldo atual da última entrada do contrato
        const estimatedDuration = monthlyUsage > 0 ? latestSaldoAtual / monthlyUsage : 0;

        // Exibir os resultados
        document.getElementById("monthlyUsage").textContent = formatCurrency(monthlyUsage) + " / mês";
        document.getElementById("estimatedDuration").textContent = estimatedDuration.toFixed(1) + " meses";

        // TODO: Adicionar gráfico de uso mensal aqui

    } else {
        document.getElementById("monthlyUsage").textContent = "N/A";
        document.getElementById("estimatedDuration").textContent = "N/A";
    }
}

document.addEventListener("DOMContentLoaded", function() {
    initializeEventListeners();
    showTab("upload");

    const backToContractsBtn = document.getElementById("backToContractsBtn");
    if (backToContractsBtn) {
        backToContractsBtn.addEventListener("click", () => {
            document.getElementById("contractDetailsSection").classList.add("hidden");
            document.getElementById("contractAnalysisSection").classList.remove("hidden");
        });
    }
});









let sectorPieChartInstance = null;

function renderSectorPieChart(data) {
    const ctx = document.getElementById('sectorPieChart').getContext('2d');

    if (sectorPieChartInstance) {
        sectorPieChartInstance.destroy();
    }

    const sectorData = {};
    data.forEach(row => {
        if (row.setor) {
            sectorData[row.setor] = (sectorData[row.setor] || 0) + row.valor;
        }
    });

    const labels = Object.keys(sectorData);
    const values = Object.values(sectorData);

    const backgroundColors = [
        '#CC452B', '#2BCC45', '#2B45CC', '#CC2BCC', '#2BCCCC', '#CCCC2B',
        '#CC6A2B', '#2BCC6A', '#6A2BCC', '#CC2B6A', '#6ACC2B', '#2B6ACC'
    ];

    sectorPieChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: backgroundColors.slice(0, labels.length),
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        usePointStyle: true,
                        boxWidth: 10,
                        padding: 10,
                        font: {
                            size: 14
                        }
                    }
                },
                title: {
                    display: false
                }
            }
        }
    });
}




let monthlyBarChartInstance = null;

function renderMonthlyBarChart(data) {
    const ctx = document.getElementById("monthlyBarChart").getContext("2d");

    if (monthlyBarChartInstance) {
        monthlyBarChartInstance.destroy();
    }

    const monthlyData = {};
    data.forEach(row => {
        if (row.mes) {
            monthlyData[row.mes] = (monthlyData[row.mes] || 0) + row.valor;
        }
    });

    const labels = Object.keys(monthlyData).sort((a, b) => getMonthOrder(a) - getMonthOrder(b)); // Ordenar meses de janeiro a dezembro
    const values = labels.map(mes => monthlyData[mes]);

    monthlyBarChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Valor Empenhado",
                data: values,
                backgroundColor: "#009ffd",
                borderColor: "#2a2a72",
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Valor Empenhado (R$)"
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: "Mês"
                    }
                }
            }
        }
    });
}




function getMonthOrder(monthName) {
    const months = {
        "Janeiro": 1, "Fevereiro": 2, "Março": 3, "Abril": 4, "Maio": 5, "Junho": 6,
        "Julho": 7, "Agosto": 8, "Setembro": 9, "Outubro": 10, "Novembro": 11, "Dezembro": 12
    };
    return months[monthName];
}


