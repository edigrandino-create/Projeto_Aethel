# 🏭 Aethel — Dashboard de Monitoramento Industrial em Tempo Real

> **Portfólio de Aprendizado em Power BI** · 2º Projeto · Nível Intermediário

---

## 🎬 Demo — Monitoramento em Tempo Real

> Dashboard funcionando ao vivo: dados injetados a cada 10 segundos, semáforos alternando entre OK e `!` durante falhas, e drillthrough para diagnóstico de causa raiz.

![Demo em tempo real](docs/demo.gif)

| Aba Gestão (Visão Gerencial) | Aba Monitoramento (Visão Operacional) |
|:---:|:---:|
| ![Aba Gestão](docs/screenshot_gestao.png) | ![Aba Monitoramento](docs/screenshot_monitoramento.png) |

---

## 🎓 Ficha do Projeto de Aprendizado

> Esta seção existe porque acredito que **transparência sobre o processo de aprendizado** é tão importante quanto o resultado final. Recrutadores e colegas merecem entender não só *o que* foi feito, mas *como* e *o que ficou para evoluir*.

### 1. 🎯 Objetivos de Aprendizado

Os conceitos que este projeto teve como foco praticar e consolidar:

- **Pipeline de dados end-to-end:** Projetar e executar todo o fluxo de dados, da geração (simulador IoT em Node.js) até a visualização no Power BI, sem depender de datasets prontos
- **DAX — Medidas temporais:** Desenvolver medidas que isolam e calculam janelas de tempo dinamicamente a partir de timestamps brutos, sem colunas de turno ou auxiliares
- **DAX — Medidas de estado em tempo real:** Criar lógica que captura o estado *mais recente* de cada ativo, não uma agregação histórica
- **Design orientado ao operador:** Construir um painel de *situational awareness* — sem slicers, sem interação manual — projetado para ser fixo em um monitor de chão de fábrica
- **Modelagem Star Schema com dados de IoT:** Adaptar o modelo dimensional (Kimball) para um contexto de alta frequência de dados (leituras a cada 10 segundos)

### 2. ⏱️ Tempo de Execução

**Total: ~18 horas**

| Fase | Horas | Descrição |
|------|-------|-----------|
| 🔍 Pesquisa e Definição | 3h | Estudo do dataset AI4I 2020, definição das personas (gerente e operador), escopo do simulador |
| 🤖 Simulador IoT | 5h | Desenvolvimento do motor de simulação em Node.js com física modelada, ciclo de manutenção e fila de gravação assíncrona — **desenvolvido com auxílio de IA** para poupar tempo e focar no desenvolvimento do dashboard |
| 🧱 Estrutura e Modelagem | 4h | Construção do Star Schema, tabela calendário em DAX, medidas de tempo real |
| 🎨 Interface Visual | 6h | Design das abas, semáforos de status, cards com formatação condicional por meta, drillthrough |

### 3. 📋 Autoavaliação de Resultados

**O que foi bem:**
A separação entre as duas personas ficou clara e intencional: a Aba de Gestão entrega a visão de frequência de falhas para o gerente de planta, enquanto a Aba de Monitoramento entrega diagnóstico de causa raiz para o operador ou engenheiro de confiabilidade. O drillthrough entre elas cria uma navegação contextual que resolve uma dor real: sair do "quantas falhas?" para o "por quê está falhando?".

**O que ainda está em desenvolvimento:**
O modelo semântico tem oportunidade de maturação: as dimensões `dMaquina` e `dProduto` ainda são rasas (poucas colunas de atributos), o que limita análises mais granulares no futuro. O caminho do CSV no Power Query ainda está hardcoded — o próximo passo seria parametrizar via Parâmetro do Power Query para facilitar a portabilidade.

**Sobre o uso de IA no projeto:**
O simulador IoT (`simulador.js`) foi desenvolvido com auxílio de IA — a decisão foi intencional e estratégica: Node.js não é o foco de aprendizado deste projeto. Terceirizar a geração do dado para a IA permitiu concentrar as horas disponíveis no que realmente importava: modelagem dimensional, DAX e design do dashboard. Considero o uso de IA como ferramenta de produtividade parte legítima do fluxo de trabalho moderno, desde que o desenvolvedor entenda o que está sendo gerado e por quê.

**Surpresa positiva:**
A lógica de `INT(Timestamp)` para isolar o dia atual de simulação sem depender de `TODAY()` foi a solução mais criativa do projeto. O dado não existe "hoje" no sentido do calendário — existe no "último dia simulado". Resolver isso sem funções de time intelligence padrão foi o maior desafio técnico e a maior satisfação.

**Próximos passos pessoais:**
Implementar métricas clássicas de confiabilidade industrial (MTBF — Mean Time Between Failures) e parametrizar a fonte de dados para que o projeto seja portável sem alteração manual do caminho.

---

## 📌 Sobre o Projeto

Dashboard de **monitoramento em tempo real** construído sobre o dataset público **AI4I 2020 Predictive Maintenance** (UCI Machine Learning Repository). O objetivo foi simular o ambiente de IoT industrial de uma empresa fictícia — **Aethel Engenharia & Ativos S.A.** — operando um parque de 3 fresadoras CNC, e entregar um painel capaz de detectar falhas e diagnosticar causas raiz em tempo real.

> ⚠️ **Nota de contexto:** Este não é um dashboard de análise histórica ou estratégica. É um painel de **situational awareness** — projetado para ficar fixo em um monitor na sala de operações. A ausência de slicers e filtros interativos é intencional: o operador precisa de uma leitura instantânea, não de uma ferramenta de exploração.

---

## 🎯 Perguntas de Negócio Respondidas

| # | Pergunta | Persona |
|---|----------|---------| 
| 1 | Qual é a taxa de falhas por hora do parque hoje? Estamos dentro da meta? | Gerente de Planta |
| 2 | Quantas máquinas estão operando agora? Alguma está em falha? | Gerente de Planta |
| 3 | Qual tipo de falha está ocorrendo mais no parque? (TWF, PWF, HDF, OSF, RNF) | Gerente de Planta |
| 4 | Qual o estado atual de cada máquina individualmente? | Operador / Engenheiro |
| 5 | Qual o nível atual de desgaste de ferramenta e estresse mecânico de cada ativo? | Operador / Engenheiro |
| 6 | Existe correlação visual entre Torque, RPM e ocorrência de falhas de potência? | Engenheiro de Confiabilidade |

---

## 🗂️ Estrutura do Relatório

O relatório é dividido em **duas abas** com design no estilo **Industrial Dark** (fundo escuro `#0F172A`, cards com destaque de cor, tipografia limpa):

### 🏢 Aba 1 — Gestão (Visão Gerencial)

Desenvolvida para o **gerente de planta**, foca na saúde global do parque e no cumprimento de metas de confiabilidade.

- **Cards KPI:** Produção do Dia · Falhas do Parque · Máquinas Ativas · Total Falhas/Hora (com meta) · Falhas/Hora por Fresadora
- **Formatação condicional:** Card de Falhas/Hora fica vermelho quando acima de 0,6 (meta do parque = soma das 3 metas individuais de 0,2)
- **Gráfico de Rosca:** Distribuição de falhas por tipo (TWF, PWF, HDF, OSF, RNF) — frequência relativa de cada modo de falha
- **Gráfico de Barras Agrupadas:** Falhas por tipo e por máquina — compara o perfil de falha entre os 3 ativos
- **Gráfico de Barras Simples:** Total de falhas por máquina no dia

![Aba Gestão — Visão Gerencial](docs/screenshot_gestao.png)
*Aba 1: KPIs de confiabilidade, distribuição de falhas por tipo e comparativo entre as 3 fresadoras.*

### 🛠️ Aba 2 — Monitoramento de Comportamento (Visão Operacional)

Desenvolvida para o **operador de plantão e engenheiro de confiabilidade**, focada em diagnóstico de estado e causa raiz.

- **Semáforos de Status:** F01 / F02 / F03 com indicador OK/! (estado no último segundo registrado)
- **Status por Modo de Falha:** RNF · PWF · TWF · HDF — semáforo individual por tipo de falha
- **Tabela de Ocorrências:** Filtro visual `Machine_failure = 1` + Top N = 200 no Timestamp — exibe apenas os 200 registros de falha mais recentes
- **Gauges:** Tool_Wear/Min e Estresse Mecânico (`Tool_wear × Torque`) com escala visual
- **Gráficos de Linha:** Filtro visual Top N = 30 no Timestamp — janela deslizante das 30 leituras mais recentes, criando o efeito de atualização em tempo real sem DAX

> **Técnica de janela em tempo real:** Em vez de calcular datas via DAX, os gráficos de série temporal usam o filtro nativo **Top N no Timestamp** do Power BI. Com N = 30 (ou N = 1 para o estado instantâneo), o visual sempre exibe as leituras mais recentes automaticamente a cada atualização — simples, eficiente e sem overhead de medida.

A aba possui **dois modos de interação:**

1. **Clicar em uma fresadora (F01 / F02 / F03):** Filtra todos os visuais da página para exibir apenas os dados daquele ativo — status dos modos de falha, gauges e séries temporais passam a refletir exclusivamente aquela máquina
2. **Clicar em uma linha da tabela de falhas:** Filtra os visuais para o instante exato daquela ocorrência — é possível ver os valores de Torque, RPM, Temperatura e Desgaste no momento preciso em que a falha foi registrada, permitindo diagnóstico de causa raiz pós-evento

Acessível via **drillthrough** a partir da Aba 1, com filtro automático por `Machine_failure`.

![Aba Monitoramento — Visão Operacional](docs/screenshot_monitoramento.png)
*Aba 2: Semáforos de status por máquina e modo de falha, gauges de desgaste e estresse, e séries temporais de telemetria.*

---

## 🏗️ Arquitetura & Pipeline de Dados

```
┌──────────────────────┐    append a cada     ┌──────────────────┐    Star Schema    ┌──────────────────┐
│  Simulador IoT       │ ─── 10 segundos ───▶ │  CSV Local       │ ── Import Mode ──▶│  Power BI        │
│  (Node.js)           │                      │  telemetria_     │                   │  Dashboard       │
│                      │                      │  sensores.csv    │                   │                  │
│  3 máquinas em       │                      │                  │                   │  Aba 1: Gestão   │
│  paralelo com        │                      │  16 colunas      │                   │  Aba 2: Monitor. │
│  física simulada     │                      │  por leitura     │                   │  (drillthrough)  │
└──────────────────────┘                      └──────────────────┘                   └──────────────────┘
```

O simulador em Node.js modela o comportamento físico real das máquinas:
- **Temperatura do ar:** Random walk com limites físicos (295K–304.5K)
- **Rotação (RPM):** Média de 1500 com ruído (±300 RPM)
- **Torque:** Inversamente proporcional à rotação + ruído + picos de sobrecarga raros (2% de chance por ciclo)
- **Temperatura de processo:** Calculada a partir do ar + carga de esforço (`torque × RPM / 60000`)
- **Desgaste da ferramenta:** Acúmulo incremental de 1 a 2 min por ciclo
- **Ciclo de manutenção automático:** Máquina para ao falhar e retorna operacional após 5 ciclos (~50s)
- **Fila de gravação assíncrona:** Previne erros `EBUSY` quando o Power BI lê o arquivo simultaneamente

---

## 🧱 Modelagem de Dados (Star Schema)

O projeto aplica a arquitetura dimensional de Kimball com uma tabela fato central e três dimensões:

```
                        ┌─────────────────┐
                        │   dCalendario   │
                        │ (Dimensão Tempo)│
                        └────────┬────────┘
                                 │
┌──────────┐    ┌────────────────▼────────────────────┐    ┌───────────┐
│ dMaquina │◄───│        telemetria_sensores           │───►│ dProduto  │
│(Dim.Ativo)│   │           (Tabela Fato)              │    │(Dim.Prod.)│
└──────────┘    └─────────────────────────────────────┘    └───────────┘
```

| Tabela | Tipo | Descrição |
|--------|------|-----------|
| `telemetria_sensores` | Fato | Leituras de sensores a cada 10s: temperaturas, RPM, torque, desgaste e flags de falha |
| `dMaquina` | Dimensão | Identificação dos 3 ativos (`FRESADORA_01`, `_02`, `_03`) |
| `dProduto` | Dimensão | ID e categoria de qualidade do produto processado (L, M, H) |
| `dCalendario` | Dimensão Tempo | Hierarquia Ano → Mês → Dia, criada via DAX com `CALENDAR()` |
| `_Medidas` | Tabela de Medidas | Todas as métricas analíticas centralizadas (boas práticas de governança) |
| `_Rótulos` | Tabela de Rótulos | Medidas de display dinâmico (OK/!, F01/F02/F03) separadas das métricas |

---

## 🔧 Glossário de Falhas (Flags)

Baseado nas condições físicas do dataset **AI4I 2020 Predictive Maintenance**:

| Sigla | Nome Completo | Condição de Disparo |
|:-----:|---------------|---------------------|
| **TWF** | Tool Wear Failure | `Tool_wear_min` ultrapassa limite randômico por ativo (200–240 min) |
| **PWF** | Power Failure | Torque > 65 Nm **e** RPM < 1000 — sobrecarga mecânica |
| **HDF** | Heat Dissipation Failure | (Process_temp − Air_temp) < 8.6K **e** RPM > 1500 — resfriamento insuficiente |
| **OSF** | Overstrain Failure | `Tool_wear × Torque` excede: L > 13.000 · M > 12.000 · H > 11.000 |
| **RNF** | Random Failure | Falha aleatória com probabilidade de 0,1% por ciclo |
| **Machine_failure** | Falha Geral | `1` se qualquer flag acima for `1` |

---

## 📐 Principais Medidas DAX

Todas as medidas estão centralizadas nas tabelas dedicadas `_Medidas` e `_Rótulos`, seguindo boas práticas de governança do modelo semântico:

```dax
-- Taxa de Falhas do Parque no Dia (medida central)
Taxa_Falhas_Hoje =
VAR UltimoDiaSimulacao = INT(MAX(telemetria_sensores[Timestamp]))
VAR PrimeiroRowDoDia   = CALCULATE(MIN(telemetria_sensores[Timestamp]), INT(telemetria_sensores[Timestamp]) = UltimoDiaSimulacao)
VAR UltimoRowDoDia     = CALCULATE(MAX(telemetria_sensores[Timestamp]), INT(telemetria_sensores[Timestamp]) = UltimoDiaSimulacao)
VAR HorasTrabalhadas   = (UltimoRowDoDia - PrimeiroRowDoDia) * 24
VAR TotalFalhas        = CALCULATE(SUM(telemetria_sensores[Machine_failure]), INT(telemetria_sensores[Timestamp]) = UltimoDiaSimulacao)
RETURN DIVIDE(TotalFalhas, HorasTrabalhadas, 0)

-- Horas efetivas de operação a partir de timestamps brutos
Horas_Trabalho_Hoje =
VAR UltimoDiaSimulacao = INT(MAX(telemetria_sensores[Timestamp]))
VAR PrimeiroRowDoDia   = CALCULATE(MIN(telemetria_sensores[Timestamp]), INT(telemetria_sensores[Timestamp]) = UltimoDiaSimulacao)
VAR UltimoRowDoDia     = CALCULATE(MAX(telemetria_sensores[Timestamp]), INT(telemetria_sensores[Timestamp]) = UltimoDiaSimulacao)
RETURN (UltimoRowDoDia - PrimeiroRowDoDia) * 24

-- Contagem de máquinas sem falha no último segundo registrado
Total_Maquinas_Ativas =
VAR UltimoSegundo = MAX(telemetria_sensores[Timestamp])
RETURN CALCULATE(
    DISTINCTCOUNT(telemetria_sensores[Asset_ID]),
    FILTER(ALL(telemetria_sensores), telemetria_sensores[Timestamp] = UltimoSegundo && telemetria_sensores[Machine_failure] = 0)
)

-- Pico de estresse mecânico acumulado (Tool_wear × Torque)
Estresse_Fresadora_Total =
MAXX(telemetria_sensores, telemetria_sensores[Tool_wear_min] * telemetria_sensores[Torque_Nm])

-- Rótulo de status da máquina baseado no estado mais recente
Status_Maquina =
VAR UltimoTimestamp = MAX(telemetria_sensores[Timestamp])
VAR UltimoStatus    = CALCULATE(MAX(telemetria_sensores[Machine_failure]), telemetria_sensores[Timestamp] = UltimoTimestamp)
RETURN SWITCH(UltimoStatus, 1, "!", 0, "OK", " ")
```

---

## ⚙️ Desafios Técnicos Superados

### 1. 🕐 Duas abordagens para isolamento temporal — DAX vs. filtro nativo
O projeto enfrentou o mesmo problema em dois contextos diferentes e resolveu de formas distintas:

- **Aba 1 — Medidas DAX:** Os KPIs de taxa de falhas e horas trabalhadas precisam de um "hoje simulado" calculado dinamicamente. A solução foi usar `INT(MAX(Timestamp))` dentro das medidas para extrair a data do registro mais recente e filtrar apenas aquele dia — sem depender de `TODAY()`, que retornaria a data real do sistema
- **Aba 2 — Gráficos de série temporal:** Os gráficos de linha precisam mostrar apenas as leituras mais recentes. A solução foi o filtro nativo **Top N no Timestamp** do Power BI (N = 30 para os gráficos, N = 1 para o estado instantâneo) — sem nenhum DAX, o visual sempre exibe as N leituras mais recentes a cada atualização

> 💡 **Aprendizado:** O mesmo problema — "mostrar apenas dados recentes" — tem soluções diferentes dependendo do contexto. Para métricas calculadas, o DAX com variáveis é o caminho. Para visuais de série temporal em tempo real, o filtro Top N nativo é mais simples, mais eficiente e mais fácil de manter.

### 2. ⚡ Conflito de Acesso Simultâneo ao CSV
O Power BI lê o arquivo CSV periodicamente para atualizar os dados, enquanto o simulador escreve nele continuamente. Sem tratamento, isso gera erros `EBUSY` (arquivo bloqueado). A solução foi implementar uma **fila de gravação assíncrona** no Node.js: as linhas geradas são enfileiradas em memória e escritas no arquivo apenas quando ele está disponível, com retry automático de 200ms em caso de conflito.

> 💡 **Aprendizado:** Integrar duas ferramentas que acessam o mesmo recurso exige pensar em concorrência — mesmo em projetos simples de arquivo local.

### 3. 🧩 Separação de Medidas vs. Rótulos no Modelo
As medidas de negócio (taxas, contagens, somas) e as medidas de display (OK/!, F01/F02) têm propósitos completamente diferentes. Misturá-las na mesma tabela gera ruído no modelo. A solução foi criar duas tabelas separadas: `_Medidas` para métricas analíticas e `_Rótulos` para elementos de interface.

---

## 🛠️ Stack & Ferramentas

| Ferramenta | Uso |
|------------|-----|
| **Node.js (JavaScript)** | Simulador IoT — geração de dados com física modelada e persistência em CSV |
| **Power BI Desktop** | Desenvolvimento do relatório e modelo semântico |
| **Power Query (M)** | Ingestão, tipagem e transformação dos dados do CSV |
| **DAX** | Criação de todas as métricas, dimensão de calendário e rótulos dinâmicos |
| **Formato `.pbip`** | Versionamento dos arquivos do modelo via Git (formato texto/JSON/TMDL) |

---

## 📊 Dataset

- **Nome:** AI4I 2020 Predictive Maintenance Dataset
- **Fonte:** [UCI Machine Learning Repository](https://archive.ics.uci.edu/dataset/601/ai4i+2020+predictive+maintenance+dataset)
- **Base original:** 10.000 registros sintéticos de manutenção preditiva industrial
- **Adaptação neste projeto:** Dataset usado como referência para as condições físicas e flags de falha; os dados reais foram gerados pelo simulador Node.js customizado

---

## 🧠 Lições Aprendidas

- ✅ **O design começa na persona:** Saber que um operador de plantão não tem tempo para filtrar dados redefiniu todas as escolhas de interface — ausência de slicers é uma decisão de produto, não uma omissão
- ✅ **Dados sintéticos exigem lógica sintética:** Trabalhar com dados simulados forçou soluções DAX criativas que vão além do uso padrão das funções de Time Intelligence
- ✅ **Separar responsabilidades no modelo:** Tabelas de medidas e tabelas de rótulos têm propósitos distintos — misturá-las prejudica a manutenibilidade e a leitura do modelo
- ✅ **Pensar em concorrência:** Mesmo em projetos locais, dois processos acessando o mesmo arquivo ao mesmo tempo exige tratamento explícito

---

## 📁 Estrutura do Repositório

```
📁 Aethel/
├── 📄 README.md                            # Documentação do projeto
├── 📁 docs/                                # Screenshots dos dashboards
│   ├── 🖼️ screenshot_gestao.png
│   └── 🖼️ screenshot_monitoramento.png
├── 📁 simulador/                           # Simulador IoT em Node.js
│   ├── 📄 simulador.js                     # Motor de simulação com física modelada
│   ├── 📄 package.json
│   ├── 📄 .gitignore
│   └── 📄 telemetria_sensores.csv          # Dataset gerado (snapshot)
├── 📄 Projeto_Aethel.pbip                  # Arquivo de entrada do projeto
├── 📄 Projeto_Aethel.pbix                  # Versão binária (dados embutidos)
├── 📁 Projeto_Aethel.SemanticModel/        # Modelo semântico (tabelas, medidas, relacionamentos)
│   └── definition/
│       ├── tables/                         # telemetria_sensores, dMaquina, dProduto, dCalendario, _Medidas, _Rótulos
│       └── relationships.tmdl             # Relacionamentos do Star Schema
└── 📁 Projeto_Aethel.Report/              # Definição visual das páginas
    └── definition/
        └── pages/                         # Gestão · Monitoramento de Comportamento
```

---

## 🚀 Como Executar

### Pré-requisitos
- [Node.js](https://nodejs.org/) (v18+) — instalador disponível no site, processo next-next-finish
- [Power BI Desktop](https://powerbi.microsoft.com/desktop/)

### Opção A — Abrir direto (sem simulador)
1. Baixar o repositório
2. Abrir `Projeto_Aethel.pbix` no Power BI Desktop
3. Os dados já estão embutidos no arquivo — o dashboard abre funcionando

### Opção B — Rodar com simulador em tempo real
```bash
# 1. Entrar na pasta do simulador
cd simulador/

# 2. Iniciar o simulador (sem necessidade de npm install — zero dependências externas)
npm start
```
O simulador irá:
- Reutilizar o `telemetria_sensores.csv` existente (ou criar um novo)
- Injetar 3 linhas por ciclo (1 por máquina) a cada 10 segundos
- Exibir logs coloridos no terminal com status de cada ativo

Em seguida:
1. Abrir `Projeto_Aethel.pbip` no Power BI Desktop
2. Ajustar o caminho do CSV no Power Query (se necessário)
3. Configurar atualização automática a cada 10–30 segundos para monitoramento contínuo

---

## 👤 Autor

**Edigr** — Em processo de transição de carreira para Análise de Dados.
Este é o **2º projeto** desenvolvido como parte do portfólio de aprendizado em Power BI.

> *"O maior aprendizado deste projeto foi entender que dashboards de monitoramento e dashboards de análise são produtos completamente diferentes — e que confundir os dois compromete a utilidade dos dois."*

---

*⭐ Se este projeto foi útil para o seu aprendizado, deixe uma estrela no repositório!*
