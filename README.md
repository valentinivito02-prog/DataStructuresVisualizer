# Data Structures Visualizer

Un'applicazione web interattiva progettata per esplorare e comprendere le principali strutture dati attraverso rappresentazioni visive e operazioni in tempo reale.

Il progetto combina **C++20**, **WebAssembly** e **JavaScript** per rendere disponibili nel browser implementazioni native delle strutture dati, attraverso un'interfaccia interattiva.

Gli utenti possono selezionare una struttura dati, eseguire le operazioni supportate e osservare visivamente come cambia il suo stato interno.

## Funzionalità

### Strutture dati supportate

L'applicazione implementa attualmente quattro strutture dati fondamentali:

| Struttura dati | Descrizione | Operazioni principali |
|---|---|---|
| Dynamic Array | Array ridimensionabile dinamicamente in base alla capacità necessaria | Push Back, Insert, Remove At, Get, Set |
| Linked List | Struttura lineare composta da nodi collegati tra loro tramite riferimenti | Push Front, Push Back, Insert, Pop Front, Pop Back, Remove, Get, Find |
| Stack | Struttura dati basata sul principio LIFO (Last-In, First-Out) | Push, Pop, Top |
| Queue | Struttura dati basata sul principio FIFO (First-In, First-Out) | Enqueue, Dequeue, Front |

Ogni struttura mette inoltre a disposizione operazioni aggiuntive, come il recupero della dimensione, la verifica dello stato di vuoto, la cancellazione degli elementi e la conversione del contenuto in una rappresentazione array.

### Visualizzazione interattiva

- Visualizzazione dedicata per ciascuna struttura dati.
- Aggiornamento in tempo reale dopo l'esecuzione delle operazioni.
- Rappresentazione visiva degli elementi e delle rispettive posizioni.
- Controlli interattivi per l'esecuzione delle operazioni.
- Selezione dinamica delle strutture dati.
- Gestione delle animazioni per gli aggiornamenti delle visualizzazioni.

### Componenti aggiuntivi dell'interfaccia

- Navigazione tra le diverse strutture dati.
- Pannello per la gestione delle operazioni.
- Pannello di stato e visualizzazione dei risultati.
- Pannello dedicato al codice.
- Dashboard che integra i diversi componenti dell'applicazione.

## Tecnologie utilizzate

### Core

- **C++20** – implementazione delle strutture dati.
- **CMake** – configurazione del progetto e gestione della compilazione.
- **Ninja** – sistema di build utilizzato per la compilazione.

### WebAssembly

- **Emscripten** – compilazione del codice C++ in WebAssembly.
- **Embind** – interoperabilità tra le classi C++ e JavaScript.
- **WebAssembly** – esecuzione nel browser delle implementazioni C++ compilate.

### Frontend

- **HTML5** – definizione della struttura dell'applicazione.
- **CSS3** – gestione del layout, dello stile e del design responsive.
- **JavaScript (ES Modules)** – gestione della logica applicativa, dei componenti dell'interfaccia e dell'interazione con WebAssembly.

### Testing

- **Test C++** – verifica delle implementazioni native delle strutture dati.
- **Node.js** – esecuzione dei test JavaScript e dei test relativi a WebAssembly.
- **Test nel browser** – verifica del funzionamento integrato dell'applicazione.

## Architettura

Il progetto adotta un'architettura modulare che separa le implementazioni delle strutture dati, il livello di interoperabilità WebAssembly, la logica frontend e i componenti dedicati alla visualizzazione.

```text
DataStructuresVisualizer/
│
├── cpp/
│   ├── include/
│   │   ├── DynamicArray.hpp
│   │   ├── LinkedList.hpp
│   │   ├── Stack.hpp
│   │   └── Queue.hpp
│   │
│   └── src/
│       ├── DynamicArray.cpp
│       ├── LinkedList.cpp
│       ├── Stack.cpp
│       ├── Queue.cpp
│       ├── main.cpp
│       └── wasm_bindings.cpp
│
├── web/
│   ├── css/
│   │   ├── reset.css
│   │   ├── variables.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   ├── visualizations.css
│   │   └── responsive.css
│   │
│   ├── js/
│   │   ├── core/
│   │   ├── dashboard/
│   │   ├── structures/
│   │   ├── ui/
│   │   ├── visualizers/
│   │   ├── wasm/
│   │   └── main.js
│   │
│   └── index.html
│
├── tests/
│   ├── cpp/
│   ├── wasm_smoke_test.js
│   ├── wasm_dynamic_array_tests.js
│   ├── wasm_linked_list_tests.js
│   ├── wasm_stack_tests.js
│   ├── wasm_queue_tests.js
│   └── *.mjs
│
├── CMakeLists.txt
└── README.md
```

### Componenti architetturali

**1. Core C++**

Le quattro strutture dati sono implementate utilizzando C++20.

Le rispettive implementazioni sono indipendenti dall'interfaccia browser e possono essere compilate e testate anche in ambiente nativo.

**2. Livello WebAssembly**

Il file `wasm_bindings.cpp` espone le classi C++ a JavaScript attraverso Embind.

Emscripten genera il loader JavaScript e il corrispondente modulo WebAssembly:

- `dsv_engine.js`
- `dsv_engine.wasm`

Questo consente all'applicazione browser di inizializzare il modulo e interagire direttamente con le implementazioni C++ originali.

**3. Adapter JavaScript delle strutture dati**

La directory `structures/` contiene gli adapter JavaScript, responsabili di fornire un'interfaccia uniforme tra il frontend e le strutture dati esposte tramite WebAssembly.

**4. Core applicativo**

La directory `core/` contiene i principali componenti della logica applicativa, tra cui:

- Inizializzazione dell'applicazione.
- Gestione delle strutture dati.
- Gestione delle animazioni.

**5. Dashboard e interfaccia utente**

Le directory `dashboard/` e `ui/` coordinano i componenti dell'interfaccia, la navigazione, i controlli delle operazioni, la visualizzazione dello stato e il pannello del codice.

**6. Livello di visualizzazione**

La directory `visualizers/` contiene componenti dedicati alla rappresentazione visiva delle quattro strutture dati.

Ogni visualizzatore gestisce la rappresentazione della struttura corrispondente e ne aggiorna la visualizzazione in seguito all'esecuzione delle operazioni.

## Requisiti

Per compilare ed eseguire il progetto sono necessari i seguenti strumenti:

- Compilatore compatibile con C++20 (GCC o Clang).
- CMake versione 3.20 o superiore.
- Ninja.
- Emscripten SDK.
- Node.js.
- Python 3 (per avviare il server HTTP locale).

Prima di configurare la compilazione WebAssembly, è necessario attivare l'ambiente Emscripten.

## Installazione e avvio

### 1. Clonazione del repository

```bash
git clone <repository-url>
cd DataStructuresVisualizer
```

### 2. Compilazione del progetto C++ nativo

Configurare la compilazione:

```bash
cmake -S . -B build -G Ninja
```

Compilare il progetto:

```bash
cmake --build build
```

Eseguire la suite di test nativi:

```bash
ctest --test-dir build --output-on-failure
```

### 3. Compilazione del modulo WebAssembly

Assicurarsi che l'ambiente Emscripten sia disponibile.

Configurare la compilazione WebAssembly:

```bash
emcmake cmake -S . -B build-wasm -G Ninja
```

Compilare il target WebAssembly:

```bash
cmake --build build-wasm --target dsv_wasm
```

I file generati vengono collocati nella directory:

```text
build-wasm/
├── dsv_engine.js
└── dsv_engine.wasm
```

L'applicazione browser carica questi file per accedere alle implementazioni C++.

### 4. Esecuzione dei test JavaScript

Dalla directory principale del progetto, eseguire le suite di test JavaScript:

```powershell
$tests = Get-ChildItem .\tests\*.mjs | ForEach-Object { $_.FullName }
node --test $tests
```

Eseguire lo smoke test WebAssembly:

```powershell
node .\tests\wasm_smoke_test.js
```

È inoltre possibile eseguire singolarmente i file di test dedicati alle quattro strutture dati WebAssembly.

### 5. Avvio dell'applicazione web

Per servire correttamente il frontend e le risorse WebAssembly è necessario utilizzare un server HTTP locale.

Dalla directory principale del progetto, eseguire:

```bash
python -m http.server 8000
```

Aprire il seguente indirizzo nel browser:

```text
http://localhost:8000/web/
```

L'applicazione inizializzerà automaticamente il modulo WebAssembly e renderà disponibili le quattro strutture dati attraverso la dashboard.

## Testing

Il testing rappresenta una componente fondamentale del progetto.

Le suite di test coprono i diversi livelli dell'applicazione:

| Area di test | Copertura |
|---|---|
| C++ nativo | Implementazioni delle strutture dati |
| WebAssembly | Classi C++ esposte e relative operazioni |
| Adapter JavaScript | Interazione con WebAssembly |
| Core applicativo | Inizializzazione e gestione delle strutture dati |
| Animation Manager | Comportamento delle animazioni |
| Visualizzatori | Rappresentazione delle strutture dati |
| Componenti UI | Navigazione, controlli, pannello di stato e pannello del codice |
| Dashboard Controller | Integrazione dei componenti frontend |

### Risultati attuali dei test

Di seguito sono riportati i risultati ottenuti durante lo sviluppo:

| Suite di test | Risultato |
|---|---:|
| Test C++ nativi | 19 superati |
| Suite di test JavaScript (`.mjs`) | 281 superati |
| Test WebAssembly delle strutture dati | 42 superati |
| Smoke test WebAssembly | Superato |
| Integrazione nel browser | Inizializzazione e operazioni manuali verificate |

Tutte e quattro le strutture dati sono state inoltre verificate manualmente attraverso l'interfaccia del browser.

## Principi di progettazione

Il progetto segue diversi principi di ingegneria del software:

- **Modularità:** ogni componente possiede responsabilità ben definite.
- **Separazione delle responsabilità:** strutture dati, logica applicativa, interfaccia utente e visualizzazione sono organizzate in moduli distinti.
- **Interoperabilità:** le implementazioni C++ vengono esposte a JavaScript attraverso WebAssembly ed Embind.
- **Riusabilità:** i componenti frontend e gli adapter delle strutture dati sono progettati per essere riutilizzabili.
- **Testabilità:** i componenti vengono verificati attraverso suite di test automatici dedicate.
- **Manutenibilità:** l'organizzazione modulare del progetto facilita le modifiche e le evoluzioni future.

## Possibili sviluppi futuri

Tra le possibili estensioni del progetto:

- Implementazione di ulteriori strutture dati e algoritmi.
- Introduzione di funzionalità di visualizzazione e animazione più avanzate.
- Confronto delle prestazioni tra diverse strutture dati.
- Aggiunta di spiegazioni didattiche per le singole operazioni.
- Ulteriori miglioramenti in termini di accessibilità e usabilità.

## Autore

Valentini Vito