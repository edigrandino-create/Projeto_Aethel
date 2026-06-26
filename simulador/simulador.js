const fs = require('fs');
const path = require('path');

// Configurações Globais
const INTERVALO_MS = 10000; // 10 segundos por ciclo
const CSV_FILE_PATH = path.join(__dirname, 'telemetria_sensores.csv');

// Estado Inicial do Parque Industrial (3 Máquinas Independentes)
let maquinas = [
    {
        assetId: 'FRESADORA_01',
        type: 'L', // Low Quality Asset
        udi: 1000,
        airTemp: 298.0,
        procTemp: 308.0,
        speed: 1500,
        torque: 40.0,
        toolWear: 0,
        status: 'RUNNING', // RUNNING | MAINTENANCE
        ciclosManutencao: 0,
        limiteToolWear: Math.floor(Math.random() * (240 - 200 + 1)) + 200
    },
    {
        assetId: 'FRESADORA_02',
        type: 'M', // Medium Quality Asset
        udi: 2000,
        airTemp: 300.0,
        procTemp: 310.0,
        speed: 1500,
        torque: 40.0,
        toolWear: 40,
        status: 'RUNNING',
        ciclosManutencao: 0,
        limiteToolWear: Math.floor(Math.random() * (240 - 200 + 1)) + 200
    },
    {
        assetId: 'FRESADORA_03',
        type: 'H', // High Quality Asset
        udi: 3000,
        airTemp: 302.0,
        procTemp: 312.0,
        speed: 1500,
        torque: 40.0,
        toolWear: 120,
        status: 'RUNNING',
        ciclosManutencao: 0,
        limiteToolWear: Math.floor(Math.random() * (240 - 200 + 1)) + 200
    }
];

function atualizarFisica(maquina) {
    if (maquina.status === 'MAINTENANCE') {
        // Estado de Manutenção: Resfriando e zerado
        maquina.speed = 0;
        maquina.torque = 0;
        maquina.toolWear = 0;
        if (maquina.procTemp > maquina.airTemp) {
            maquina.procTemp -= 1.5; // Resfriamento gradual
        }
        maquina.ciclosManutencao++;
        
        // Após 5 ciclos (10 segundos), a equipe de manutenção conclui a revisão
        if (maquina.ciclosManutencao >= 5) {
            maquina.status = 'RUNNING';
            maquina.ciclosManutencao = 0;
            maquina.limiteToolWear = Math.floor(Math.random() * (240 - 200 + 1)) + 200;
            console.log('\x1b[32m%s\x1b[0m', `[⚙️ MANUTENÇÃO CONCLUÍDA] ${maquina.assetId} liberada para operação. Tipo: ${maquina.type}`);
        }
        return { failure: 0, twf: 0, hdf: 0, pwf: 0, osf: 0, rnf: 0 };
    }

    // --- OPERAÇÃO NORMAL (RUNNING) ---
    // 1. Temperatura do Ar (Random Walk suave independente por galpão/zona)
    maquina.airTemp += (Math.random() - 0.5) * 0.4;
    if (maquina.airTemp < 295.0) maquina.airTemp = 295.0;
    if (maquina.airTemp > 304.5) maquina.airTemp = 304.5;

    // 2. Rotação (Média em 1500 RPM com ruído)
    maquina.speed = Math.floor(1500 + (Math.random() - 0.5) * 300);
    if (maquina.speed < 1200) maquina.speed = 1200;
    if (maquina.speed > 1800) maquina.speed = 1800;

    // 3. Torque (Inversamente proporcional à rotação)
    const ruidoTorque = (Math.random() - 0.5) * 5;
    if (maquina.speed > 1600) {
        maquina.torque = 40.0 - (maquina.speed - 1500) * 0.05 + ruidoTorque;
    } else if (maquina.speed < 1400) {
        maquina.torque = 40.0 + (1500 - maquina.speed) * 0.1 + ruidoTorque;
    } else {
        maquina.torque = 40.0 + ruidoTorque;
    }
    if (maquina.torque < 5) maquina.torque = 5;

    // Forçar pico de estresse mecânico raro para simular falhas de energia/torque
    if (Math.random() < 0.02) {
        maquina.torque = 68.0; 
        maquina.speed = 950;
    }

    // 4. Temperatura do Processo (Baseada no Ar + Carga de esforço)
    const cargaEsforco = (maquina.torque * maquina.speed) / 60000;
    maquina.procTemp = maquina.airTemp + 10.0 + cargaEsforco + (Math.random() * 1.5);

    // 5. Acúmulo de Desgaste da Ferramenta
    maquina.toolWear += Math.random() > 0.5 ? 2 : 1;

    // --- PROCESSAMENTO DAS FLAGS DE FALHA (Dataset AI4I 2020) ---
    let twf = maquina.toolWear > maquina.limiteToolWear ? 1 : 0;
    let pwf = (maquina.torque > 65.0 && maquina.speed < 1000) ? 1 : 0;
    
    const deltaTemp = maquina.procTemp - maquina.airTemp;
    let hdf = (deltaTemp < 8.6 && maquina.speed > 1500) ? 1 : 0;

    let osf = 0;
    const estresseAcumulado = maquina.toolWear * maquina.torque;
    if (maquina.type === 'H' && estresseAcumulado > 11000) osf = 1;
    if (maquina.type === 'M' && estresseAcumulado > 12000) osf = 1;
    if (maquina.type === 'L' && estresseAcumulado > 13000) osf = 1;

    let rnf = Math.random() < 0.001 ? 1 : 0;

    let failure = (twf || hdf || pwf || osf || rnf) ? 1 : 0;

    if (failure === 1) {
        maquina.status = 'MAINTENANCE';
        console.log('\x1b[31m%s\x1b[0m', `[🚨 ALERTA DE QUEBRA] ${maquina.assetId} parou! Motivo: ${twf?'TWF ':''}${pwf?'PWF ':''}${hdf?'HDF ':''}${osf?'OSF ':''}${rnf?'RNF ':''}`);
    }

    return { failure, twf, hdf, pwf, osf, rnf };
}

// Inicialização/Idempotência do arquivo CSV
function inicializarCSV() {
    let precisaCriar = true;
    const cabecalhoEsperado = 'Timestamp,Asset_ID,UDI,Product_ID,Type,Air_temperature_K,Process_temperature_K,Rotational_speed_rpm,Torque_Nm,Tool_wear_min,Machine_failure,TWF,HDF,PWF,OSF,RNF\n';
    
    if (fs.existsSync(CSV_FILE_PATH)) {
        const conteudo = fs.readFileSync(CSV_FILE_PATH, 'utf8');
        if (conteudo.startsWith('Timestamp,Asset_ID')) {
            precisaCriar = false;
        }
    }
    
    if (precisaCriar) {
        fs.writeFileSync(CSV_FILE_PATH, cabecalhoEsperado, 'utf8');
        console.log('\x1b[36m%s\x1b[0m', `[📄 CSV Criado] Arquivo telemetria_sensores.csv inicializado com o novo cabeçalho (incluindo Asset_ID).`);
    } else {
        console.log('\x1b[36m%s\x1b[0m', `[📄 CSV Encontrado] Arquivo telemetria_sensores.csv existente e compatível. Dados serão acumulados.`);
    }
}

// Fila de Gravação em Memória para evitar travamentos de EBUSY
let filaDeGravacao = [];
let gravando = false;

function processarFilaDeGravacao() {
    if (gravando || filaDeGravacao.length === 0) return;
    
    gravando = true;
    const blocoLinhas = filaDeGravacao[0];
    
    fs.appendFile(CSV_FILE_PATH, blocoLinhas, 'utf8', (err) => {
        gravando = false;
        if (err) {
            if (err.code === 'EBUSY' || err.code === 'EAGAIN') {
                // Tenta novamente em 200ms
                setTimeout(processarFilaDeGravacao, 200);
            } else {
                console.error('\x1b[31m%s\x1b[0m', `      [❌ Erro ao gravar no arquivo CSV]: ${err.message}`);
                filaDeGravacao.shift(); // Remove a entrada com erro para não travar o processo
                setTimeout(processarFilaDeGravacao, 10);
            }
        } else {
            filaDeGravacao.shift();
            console.log('\x1b[90m%s\x1b[0m', `      [💾 Gravado no CSV] Registros das máquinas sincronizados com o histórico.`);
            if (filaDeGravacao.length > 0) {
                setTimeout(processarFilaDeGravacao, 10);
            }
        }
    });
}

function obterTimestampLocal() {
    const tzo = -new Date().getTimezoneOffset();
    const dif = tzo >= 0 ? '+' : '-';
    const pad = (num) => String(num).padStart(2, '0');
    
    const now = new Date();
    const year = now.getFullYear();
    const month = pad(now.getMonth() + 1);
    const day = pad(now.getDate());
    const hours = pad(now.getHours());
    const minutes = pad(now.getMinutes());
    const seconds = pad(now.getSeconds());
    const ms = String(now.getMilliseconds()).padStart(3, '0');
    
    const offsetHours = pad(Math.floor(Math.abs(tzo) / 60));
    const offsetMinutes = pad(Math.abs(tzo) % 60);
    
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${ms}${dif}${offsetHours}:${offsetMinutes}`;
}

function processarCicloParque() {
    const timestamp = obterTimestampLocal();
    let linhasAEntrar = '';
    
    maquinas.forEach((maquina) => {
        const flags = atualizarFisica(maquina);
        
        // Gerar ID do produto combinando tipo com o UDI incremental
        const prefixo = maquina.type;
        const idProduto = `${prefixo}${String(maquina.udi).padStart(5, '0')}`;

        const airTempStr = maquina.airTemp.toFixed(2);
        const procTempStr = maquina.procTemp.toFixed(2);
        const torqueStr = maquina.torque.toFixed(2);

        // Formatação da linha CSV para a máquina atual
        linhasAEntrar += `${timestamp},${maquina.assetId},${maquina.udi},${idProduto},${maquina.type},${airTempStr},${procTempStr},${maquina.speed},${torqueStr},${maquina.toolWear},${flags.failure},${flags.twf},${flags.hdf},${flags.pwf},${flags.osf},${flags.rnf}\n`;

        // Formatação de Log Elegante por máquina
        const corStatus = maquina.status === 'MAINTENANCE' ? '\x1b[33m[🔧 MANUTENÇÃO]\x1b[0m' : '\x1b[32m[🟢 EM OPERAÇÃO]\x1b[0m';
        console.log(`${corStatus} ${maquina.assetId.padEnd(12)} | ID: ${idProduto} | Temp: ${procTempStr}K | RPM: ${String(maquina.speed).padStart(4)} | Torque: ${torqueStr.padStart(5)}Nm | Desgaste: ${String(maquina.toolWear).padStart(3)} min`);
        
        maquina.udi++;
    });

    // Enfileira as linhas geradas e inicia o processamento assíncrono
    filaDeGravacao.push(linhasAEntrar);
    processarFilaDeGravacao();
}

// Inicialização do Painel de Controle
console.clear();
console.log('=====================================================================');
console.log('🤖 SIMULADOR TELEMETRIA IOT - PARQUE INDUSTRIAL MULTI-ATIVOS (2026)');
console.log(`Configuração: PERSISTÊNCIA EM ARQUIVO LOCAL CSV (3 MÁQUINAS)`);
console.log('=====================================================================');

inicializarCSV();

setInterval(processarCicloParque, INTERVALO_MS);
