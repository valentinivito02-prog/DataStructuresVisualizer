/* ============================================
   DATA STRUCTURES VISUALIZER
   DASHBOARD CONTROLLER
   ============================================ */

import { AnimationManager } from "../core/animation-manager.js";

import { Navigation } from "../ui/navigation.js";
import { Controls } from "../ui/controls.js";
import { StatusPanel } from "../ui/status-panel.js";
import { CodePanel } from "../ui/code-panel.js";

import { ArrayVisualizer } from "../visualizers/array-visualizer.js";
import { LinkedListVisualizer } from "../visualizers/linked-list-visualizer.js";
import { StackVisualizer } from "../visualizers/stack-visualizer.js";
import { QueueVisualizer } from "../visualizers/queue-visualizer.js";


/* ============================================
   STRUCTURE DEFINITIONS
   ============================================ */

const STRUCTURE_DEFINITIONS = {

    "dynamic-array": {
        label: "Array dinamico",
        Visualizer: ArrayVisualizer
    },

    "linked-list": {
        label: "Lista concatenata",
        Visualizer: LinkedListVisualizer
    },

    "stack": {
        label: "Pila",
        Visualizer: StackVisualizer
    },

    "queue": {
        label: "Coda",
        Visualizer: QueueVisualizer
    }

};


/* ============================================
   DASHBOARD CONTROLLER
   ============================================ */

export class DashboardController {

    constructor({
        application,
        documentRef = globalThis.document
    } = {}) {

        if (
            !application ||
            typeof application.isInitialized !== "function" ||
            typeof application.getStructureManager !== "function" ||
            typeof application.getActiveStructure !== "function" ||
            typeof application.getActiveStructureName !== "function" ||
            typeof application.selectStructure !== "function"
        ) {
            throw new TypeError(
                "L'istanza Application non è valida."
            );
        }

        if (
            !documentRef ||
            typeof documentRef.getElementById !== "function"
        ) {
            throw new TypeError(
                "Il riferimento al documento non è valido."
            );
        }

        this.application = application;
        this.document = documentRef;

        this.structureManager = null;

        this.header = null;
        this.sidebar = null;
        this.visualizationContainer = null;
        this.inspector = null;
        this.footer = null;

        this.visualizationMount = null;
        this.controlsMount = null;
        this.statusMount = null;
        this.codeMount = null;

        this.animationManager = null;

        this.navigation = null;
        this.controls = null;
        this.statusPanel = null;
        this.codePanel = null;

        this.visualizer = null;

        this.activeStructure = null;

        this.initialized = false;
        this.destroyed = false;
        this.operationInProgress = false;

        this.boundHandleBeforeUnload =
            this.handleBeforeUnload.bind(this);
    }


    /* ========================================
       VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "Il DashboardController è stato distrutto."
            );
        }
    }


    ensureInitialized() {

        this.ensureAlive();

        if (!this.initialized) {
            throw new Error(
                "Il DashboardController non è stato inizializzato."
            );
        }
    }


    ensureNotEmpty(adapter, structureName) {

        if (adapter.size() === 0) {

            throw new RangeError(
                `Impossibile eseguire l'operazione: ${structureName} è vuota.`
            );
        }
    }


    validateExistingIndex(adapter, index, structureName) {

        if (
            !Number.isSafeInteger(index) ||
            index < 0 ||
            index >= adapter.size()
        ) {

            throw new RangeError(
                `Indice non valido per ${structureName}: ${index}.`
            );
        }
    }


    /* ========================================
       INITIALIZATION
       ======================================== */

    initialize() {

        this.ensureAlive();

        if (this.initialized) {
            return;
        }

        if (!this.application.isInitialized()) {
            throw new Error(
                "Application deve essere inizializzata prima della dashboard."
            );
        }

        try {

            this.structureManager =
                this.application.getStructureManager();

            if (
                !this.structureManager ||
                typeof this.structureManager.getStructure !== "function"
            ) {
                throw new Error(
                    "StructureManager non disponibile o non valido."
                );
            }

            this.resolveContainers();

            this.createDashboardLayout();

            this.animationManager =
                new AnimationManager();

            this.createUIComponents();

            this.createInitialVisualizer();

            this.registerLifecycleEvents();

            this.initialized = true;

            console.info(
                "[DASHBOARD] Dashboard inizializzata correttamente."
            );

        } catch (error) {

            this.cleanupComponents();

            this.structureManager = null;

            throw error;
        }
    }


    /* ========================================
       DOM CONTAINERS
       ======================================== */

    resolveContainers() {

        this.header =
            this.document.getElementById("app-header");

        this.sidebar =
            this.document.getElementById("app-sidebar");

        this.visualizationContainer =
            this.document.getElementById(
                "visualization-container"
            );

        this.inspector =
            this.document.getElementById("app-inspector");

        this.footer =
            this.document.getElementById("app-footer");

        const containers = [
            this.header,
            this.sidebar,
            this.visualizationContainer,
            this.inspector,
            this.footer
        ];

        if (containers.some(container => !container)) {
            throw new Error(
                "Uno o più contenitori della dashboard non sono disponibili."
            );
        }
    }


    /* ========================================
       DASHBOARD LAYOUT
       ======================================== */

    createDashboardLayout() {

        
this.header.innerHTML = `
    <div class="header-brand">

        <div class="header-brand-icon" aria-hidden="true">
            <svg
                class="header-logo-svg"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 64 64"
                role="img"
            >
                <defs>
                    <linearGradient id="header-logo-bg" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#17264a"/>
                        <stop offset="100%" stop-color="#0b1020"/>
                    </linearGradient>

                    <linearGradient id="header-logo-nodes" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#70b7ff"/>
                        <stop offset="100%" stop-color="#b49aff"/>
                    </linearGradient>
                </defs>

                <rect
                    width="64"
                    height="64"
                    rx="16"
                    fill="url(#header-logo-bg)"
                />

                <g
                    fill="none"
                    stroke="url(#header-logo-nodes)"
                    stroke-width="4"
                    stroke-linecap="round"
                >
                    <path d="M20 20 H44 V44 H20 Z"/>
                    <path d="M20 20 L44 44 M44 20 L20 44" opacity=".65"/>
                </g>

                <g
                    fill="#0f1930"
                    stroke="url(#header-logo-nodes)"
                    stroke-width="3"
                >
                    <circle cx="20" cy="20" r="6"/>
                    <circle cx="44" cy="20" r="6"/>
                    <circle cx="20" cy="44" r="6"/>
                    <circle cx="44" cy="44" r="6"/>
                </g>
            </svg>
        </div>

        <div class="header-brand-content">
            <span class="header-title">
                Data Structures Visualizer
            </span>
        </div>

    </div>

    <div class="header-status">
    </div>
`;



        this.visualizationContainer.innerHTML = `
            <div class="dashboard-workspace">

                <section
                    class="dashboard-visualization-section"
                    aria-label="Visualizzazione della struttura dati"
                >
                    <div
                        id="dashboard-visualization-mount"
                    ></div>
                </section>

                <section
                    class="dashboard-controls-section"
                    aria-label="Operazioni sulla struttura"
                >
                    <div
                        id="dashboard-controls-mount"
                    ></div>
                </section>

            </div>
        `;


        this.inspector.innerHTML = `
            <div class="dashboard-inspector">

                <section
                    class="inspector-status-section"
                    aria-label="Stato della struttura"
                >
                    <div
                        id="dashboard-status-mount"
                    ></div>
                </section>

                <section
                    class="inspector-code-section"
                    aria-label="Esempi di codice"
                >
                    <div
                        id="dashboard-code-mount"
                    ></div>
                </section>

            </div>
        `;


        this.visualizationMount =
            this.document.getElementById(
                "dashboard-visualization-mount"
            );

        this.controlsMount =
            this.document.getElementById(
                "dashboard-controls-mount"
            );

        this.statusMount =
            this.document.getElementById(
                "dashboard-status-mount"
            );

        this.codeMount =
            this.document.getElementById(
                "dashboard-code-mount"
            );

        const mounts = [
            this.visualizationMount,
            this.controlsMount,
            this.statusMount,
            this.codeMount
        ];

        if (mounts.some(mount => !mount)) {
            throw new Error(
                "Impossibile creare i contenitori interni della dashboard."
            );
        }
    }


    /* ========================================
       UI COMPONENTS
       ======================================== */

    createUIComponents() {

        this.navigation = new Navigation({
            container: this.sidebar,

            onSelect: async (name) => {
                await this.selectStructure(name);
            }
        });


        this.controls = new Controls({
            container: this.controlsMount,

            onOperation: async (operation) => {
                return this.executeOperation(operation);
            },

            onClear: async ({ structure }) => {
                return this.clearStructure(structure);
            }
        });


        this.statusPanel = new StatusPanel({
            container: this.statusMount
        });


        this.codePanel = new CodePanel({
            container: this.codeMount
        });


        this.statusPanel.setWasmStatus(true);
    }


    /* ========================================
       INITIAL VISUALIZER
       ======================================== */

    createInitialVisualizer() {

        const name =
            this.application.getActiveStructureName();

        this.activateStructure(name);

        this.navigation.setActiveStructure(name);
    }


    /* ========================================
       VISUALIZER FACTORY
       ======================================== */

    createVisualizer(name) {

        const definition =
            STRUCTURE_DEFINITIONS[name];

        if (!definition) {
            throw new RangeError(
                `Visualizzatore non riconosciuto: ${name}`
            );
        }

        const adapter =
            this.structureManager.getStructure(name);

        if (!adapter) {
            throw new Error(
                `Adapter non disponibile: ${name}`
            );
        }

        return new definition.Visualizer({
            container: this.visualizationMount,
            adapter,
            animationManager: this.animationManager
        });
    }


    /* ========================================
       STRUCTURE ACTIVATION
       ======================================== */

    activateStructure(name) {

        this.ensureAlive();

        const definition =
            STRUCTURE_DEFINITIONS[name];

        if (!definition) {
            throw new RangeError(
                `Struttura non riconosciuta: ${name}`
            );
        }

        const adapter =
            this.structureManager.getStructure(name);

        if (!adapter) {
            throw new Error(
                `Adapter non disponibile: ${name}`
            );
        }

        const previousStructure =
            this.activeStructure;

        const previousVisualizer =
            this.visualizer;

        try {

            /*
             * Distruzione del visualizer precedente.
             * L'operazione è inclusa nel blocco try
             * per consentire il tentativo di rollback.
             */

            if (previousVisualizer) {

                previousVisualizer.destroy();

                this.visualizer = null;
            }


            const nextVisualizer =
                this.createVisualizer(name);

            this.visualizer = nextVisualizer;

            this.activeStructure = name;


            /*
             * Aggiornamento dei componenti UI.
             */

            this.controls.setStructure(name);

            this.statusPanel.setStructure(name);

            this.statusPanel.setElementCount(
                adapter.size()
            );

            this.codePanel.setStructure(name);

            this.statusPanel.setMessage(
                `${definition.label} selezionata.`,
                "success"
            );

        } catch (error) {

            /*
             * Pulizia del visualizer eventualmente creato.
             */

            if (this.visualizer) {

                try {

                    this.visualizer.destroy();

                } catch (cleanupError) {

                    console.error(
                        "[DASHBOARD] Errore durante la pulizia del nuovo visualizer:",
                        cleanupError
                    );
                }

                this.visualizer = null;
            }

            this.activeStructure = null;

            /*
             * Tentativo di ripristino della struttura precedente.
             */

            if (previousStructure) {

                try {

                    const restoredVisualizer =
                        this.createVisualizer(previousStructure);

                    this.visualizer = restoredVisualizer;

                    this.activeStructure =
                        previousStructure;

                    const previousAdapter =
                        this.structureManager.getStructure(
                            previousStructure
                        );

                    this.controls.setStructure(
                        previousStructure
                    );

                    this.statusPanel.setStructure(
                        previousStructure
                    );

                    this.statusPanel.setElementCount(
                        previousAdapter.size()
                    );

                    this.codePanel.setStructure(
                        previousStructure
                    );

                } catch (restoreError) {

                    console.error(
                        "[DASHBOARD] Impossibile ripristinare la struttura precedente:",
                        restoreError
                    );

                    this.visualizer = null;
                    this.activeStructure = null;
                }
            }

            throw error;
        }
    }


    /* ========================================
       STRUCTURE SELECTION
       ======================================== */

    async selectStructure(name) {

        this.ensureInitialized();

        if (this.operationInProgress) {
            throw new Error(
                "Attendere il completamento dell'operazione corrente."
            );
        }

        if (
            typeof name !== "string" ||
            !Object.prototype.hasOwnProperty.call(
                STRUCTURE_DEFINITIONS,
                name
            )
        ) {
            throw new RangeError(
                `Struttura non riconosciuta: ${name}`
            );
        }

        if (name === this.activeStructure) {
            return;
        }

        const previousStructure =
            this.activeStructure;

        try {

            this.application.selectStructure(name);

            this.activateStructure(name);

            this.statusPanel.addActivity(
                `Passaggio a ${STRUCTURE_DEFINITIONS[name].label}`,
                "↔"
            );

            console.info(
                `[DASHBOARD] Struttura attiva: ${name}`
            );

        } catch (error) {

            if (previousStructure) {

                try {

                    this.application.selectStructure(
                        previousStructure
                    );

                } catch (rollbackError) {

                    console.error(
                        "[DASHBOARD] Errore durante il ripristino della struttura:",
                        rollbackError
                    );
                }
            }

            throw error;
        }
    }


    /* ========================================
       ACTIVE STRUCTURE ACCESS
       ======================================== */

    getActiveAdapter() {

        this.ensureInitialized();

        const adapter =
            this.application.getActiveStructure();

        if (!adapter) {
            throw new Error(
                "Nessun adapter attivo disponibile."
            );
        }

        return adapter;
    }


    /* ========================================
       OPERATION DISPATCH
       ======================================== */

    async executeOperation({
        structure,
        operation,
        args
    } = {}) {

        this.ensureInitialized();

        if (this.operationInProgress) {
            throw new Error(
                "È già in corso un'operazione."
            );
        }

        if (structure !== this.activeStructure) {
            throw new Error(
                "La struttura selezionata non corrisponde a quella attiva."
            );
        }

        if (
            typeof operation !== "string" ||
            operation.trim().length === 0
        ) {
            throw new TypeError(
                "Nome dell'operazione non valido."
            );
        }

        if (
            !args ||
            typeof args !== "object" ||
            Array.isArray(args)
        ) {
            throw new TypeError(
                "Argomenti dell'operazione non validi."
            );
        }

        this.operationInProgress = true;

        try {

            const adapter =
                this.getActiveAdapter();

            const result =
                await this.dispatchOperation(
                    adapter,
                    operation,
                    args
                );

            /*
             * L'operazione potrebbe essere stata interrotta
             * dalla distruzione della dashboard.
             */

            this.ensureInitialized();

            this.refreshStructureState();

            this.codePanel.setOperation(operation);

            this.statusPanel.setMessage(
                "Operazione completata correttamente.",
                "success"
            );

            this.statusPanel.addActivity(
                `${STRUCTURE_DEFINITIONS[structure].label}: ${operation}`,
                "✓"
            );

            return result;

        } catch (error) {

            /*
             * Dopo la distruzione non dobbiamo più accedere
             * ai componenti UI o tentare sincronizzazioni.
             */

            if (this.destroyed) {
                throw error;
            }

            /*
             * Se l'operazione modifica l'adapter e
             * successivamente fallisce durante l'animazione,
             * riallineiamo la visualizzazione allo stato reale.
             */

            try {

                if (this.visualizer) {
                    this.visualizer.update();
                }

                const adapter =
                    this.getActiveAdapter();

                if (this.statusPanel) {

                    this.statusPanel.setElementCount(
                        adapter.size()
                    );
                }

            } catch (syncError) {

                console.error(
                    "[DASHBOARD] Errore durante la sincronizzazione:",
                    syncError
                );
            }

            if (this.statusPanel) {

                this.statusPanel.setMessage(
                    error.message || "Operazione non riuscita.",
                    "error"
                );
            }

            throw error;

        } finally {

            this.operationInProgress = false;
        }
    }


    /* ========================================
       OPERATION IMPLEMENTATION
       ======================================== */

    async dispatchOperation(adapter, operation, args) {

        this.ensureInitialized();

        switch (this.activeStructure) {

            case "dynamic-array":
                return this.executeArrayOperation(
                    adapter,
                    operation,
                    args
                );

            case "linked-list":
                return this.executeLinkedListOperation(
                    adapter,
                    operation,
                    args
                );

            case "stack":
                return this.executeStackOperation(
                    adapter,
                    operation,
                    args
                );

            case "queue":
                return this.executeQueueOperation(
                    adapter,
                    operation,
                    args
                );

            default:
                throw new Error(
                    "Struttura dati non supportata."
                );
        }
    }


    /* ========================================
       DYNAMIC ARRAY OPERATIONS
       ======================================== */

    async executeArrayOperation(adapter, operation, args) {

        switch (operation) {

            case "pushBack": {

                adapter.pushBack(args.value);

                await this.visualizer.animateInsert(
                    adapter.size() - 1
                );

                this.ensureInitialized();

                return adapter.size();
            }


            case "insert": {

                adapter.insert(
                    args.index,
                    args.value
                );

                await this.visualizer.animateInsert(
                    args.index
                );

                this.ensureInitialized();

                return adapter.size();
            }


            case "removeAt": {

                this.validateExistingIndex(
                    adapter,
                    args.index,
                    "DynamicArray"
                );

                await this.visualizer.animateRemove(
                    args.index
                );

                this.ensureInitialized();

                const result =
                    adapter.removeAt(args.index);

                this.visualizer.update();

                return result;
            }


            case "get": {

                const result =
                    adapter.get(args.index);

                await this.visualizer.highlight(
                    args.index
                );

                this.ensureInitialized();

                return result;
            }


            case "set": {

                const result =
                    adapter.set(
                        args.index,
                        args.value
                    );

                this.visualizer.update();

                return result;
            }


            default:
                throw new RangeError(
                    `Operazione DynamicArray non supportata: ${operation}`
                );
        }
    }


    /* ========================================
       LINKED LIST OPERATIONS
       ======================================== */

    async executeLinkedListOperation(adapter, operation, args) {

        switch (operation) {

            case "pushFront": {

                adapter.pushFront(args.value);

                await this.visualizer.animateInsert(0);

                this.ensureInitialized();

                return adapter.size();
            }


            case "pushBack": {

                const index =
                    adapter.size();

                adapter.pushBack(args.value);

                await this.visualizer.animateInsert(index);

                this.ensureInitialized();

                return adapter.size();
            }


            case "insert": {

                adapter.insert(
                    args.index,
                    args.value
                );

                await this.visualizer.animateInsert(
                    args.index
                );

                this.ensureInitialized();

                return adapter.size();
            }


            case "popFront": {

                this.ensureNotEmpty(
                    adapter,
                    "LinkedList"
                );

                await this.visualizer.animateRemove(0);

                this.ensureInitialized();

                const result =
                    adapter.popFront();

                this.visualizer.update();

                return result;
            }


            case "popBack": {

                this.ensureNotEmpty(
                    adapter,
                    "LinkedList"
                );

                const index =
                    adapter.size() - 1;

                await this.visualizer.animateRemove(index);

                this.ensureInitialized();

                const result =
                    adapter.popBack();

                this.visualizer.update();

                return result;
            }


            case "removeAt": {

                this.validateExistingIndex(
                    adapter,
                    args.index,
                    "LinkedList"
                );

                await this.visualizer.animateRemove(
                    args.index
                );

                this.ensureInitialized();

                const result =
                    adapter.removeAt(args.index);

                this.visualizer.update();

                return result;
            }


            case "remove": {

                if (!adapter.contains(args.value)) {
                    return false;
                }

                const index =
                    adapter.find(args.value);

                this.validateExistingIndex(
                    adapter,
                    index,
                    "LinkedList"
                );

                await this.visualizer.animateRemove(index);

                this.ensureInitialized();

                const result =
                    adapter.remove(args.value);

                this.visualizer.update();

                return result;
            }


            case "get": {

                const result =
                    adapter.get(args.index);

                await this.visualizer.highlight(
                    args.index
                );

                this.ensureInitialized();

                return result;
            }


            case "find": {

                const result =
                    adapter.find(args.value);

                if (result < adapter.size()) {

                    await this.visualizer.highlight(
                        result
                    );

                    this.ensureInitialized();
                }

                return result;
            }


            case "contains":
                return adapter.contains(args.value);


            default:
                throw new RangeError(
                    `Operazione LinkedList non supportata: ${operation}`
                );
        }
    }


    /* ========================================
       STACK OPERATIONS
       ======================================== */

    async executeStackOperation(adapter, operation, args) {

        switch (operation) {

            case "push": {

                adapter.push(args.value);

                await this.visualizer.animatePush();

                this.ensureInitialized();

                return adapter.size();
            }


            case "pop": {

                this.ensureNotEmpty(
                    adapter,
                    "Stack"
                );

                await this.visualizer.animatePop();

                this.ensureInitialized();

                const result =
                    adapter.pop();

                this.visualizer.update();

                return result;
            }


            case "top": {

                const result =
                    adapter.top();

                await this.visualizer.highlightTop();

                this.ensureInitialized();

                return result;
            }


            default:
                throw new RangeError(
                    `Operazione Stack non supportata: ${operation}`
                );
        }
    }


    /* ========================================
       QUEUE OPERATIONS
       ======================================== */

    async executeQueueOperation(adapter, operation, args) {

        switch (operation) {

            case "enqueue": {

                adapter.enqueue(args.value);

                await this.visualizer.animateEnqueue();

                this.ensureInitialized();

                return adapter.size();
            }


            case "dequeue": {

                this.ensureNotEmpty(
                    adapter,
                    "Queue"
                );

                await this.visualizer.animateDequeue();

                this.ensureInitialized();

                const result =
                    adapter.dequeue();

                this.visualizer.update();

                return result;
            }


            case "front": {

                const result =
                    adapter.front();

                await this.visualizer.highlightFront();

                this.ensureInitialized();

                return result;
            }


            default:
                throw new RangeError(
                    `Operazione Queue non supportata: ${operation}`
                );
        }
    }


    /* ========================================
       CLEAR STRUCTURE
       ======================================== */

    async clearStructure(structure) {

        this.ensureInitialized();

        if (this.operationInProgress) {
            throw new Error(
                "È già in corso un'operazione."
            );
        }

        if (structure !== this.activeStructure) {
            throw new Error(
                "La struttura selezionata non è quella attiva."
            );
        }

        this.operationInProgress = true;

        try {

            const adapter =
                this.getActiveAdapter();

            adapter.clear();

            this.visualizer.clear();

            this.ensureInitialized();

            this.statusPanel.setElementCount(0);

            this.statusPanel.setMessage(
                "Struttura svuotata correttamente.",
                "success"
            );

            this.statusPanel.addActivity(
                `${STRUCTURE_DEFINITIONS[structure].label} svuotata`,
                "⌫"
            );

            return true;

        } catch (error) {

            if (this.destroyed) {
                throw error;
            }

            /*
             * Tentativo di sincronizzazione in caso di errore.
             */

            try {

                const adapter =
                    this.getActiveAdapter();

                if (this.visualizer) {
                    this.visualizer.update();
                }

                if (this.statusPanel) {

                    this.statusPanel.setElementCount(
                        adapter.size()
                    );
                }

            } catch (syncError) {

                console.error(
                    "[DASHBOARD] Errore durante il ripristino dopo Clear:",
                    syncError
                );
            }

            if (this.statusPanel) {

                this.statusPanel.setMessage(
                    error.message || "Impossibile svuotare la struttura.",
                    "error"
                );
            }

            throw error;

        } finally {

            this.operationInProgress = false;
        }
    }


    /* ========================================
       STATE SYNCHRONIZATION
       ======================================== */

    refreshStructureState() {

        this.ensureInitialized();

        const adapter =
            this.getActiveAdapter();

        this.statusPanel.setElementCount(
            adapter.size()
        );
    }


    /* ========================================
       LIFECYCLE EVENTS
       ======================================== */

    registerLifecycleEvents() {

        this.document.defaultView?.addEventListener(
            "beforeunload",
            this.boundHandleBeforeUnload
        );
    }


    handleBeforeUnload() {

        this.destroy();
    }


    /* ========================================
       COMPONENT CLEANUP
       ======================================== */

    cleanupComponents() {

        const components = [
            this.navigation,
            this.controls,
            this.statusPanel,
            this.codePanel,
            this.visualizer
        ];

        for (const component of components) {

            if (
                component &&
                typeof component.destroy === "function"
            ) {

                try {

                    component.destroy();

                } catch (error) {

                    console.error(
                        "[DASHBOARD] Errore durante la pulizia:",
                        error
                    );
                }
            }
        }

        this.navigation = null;
        this.controls = null;
        this.statusPanel = null;
        this.codePanel = null;
        this.visualizer = null;


        if (this.animationManager) {

            try {

                this.animationManager.destroy();

            } catch (error) {

                console.error(
                    "[DASHBOARD] Errore durante la distruzione delle animazioni:",
                    error
                );
            }
        }

        this.animationManager = null;
    }


    /* ========================================
       RESOURCE MANAGEMENT
       ======================================== */

    destroy() {

        if (this.destroyed) {
            return;
        }

        this.document.defaultView?.removeEventListener(
            "beforeunload",
            this.boundHandleBeforeUnload
        );

        this.cleanupComponents();

        this.application = null;
        this.structureManager = null;

        this.header = null;
        this.sidebar = null;
        this.visualizationContainer = null;
        this.inspector = null;
        this.footer = null;

        this.visualizationMount = null;
        this.controlsMount = null;
        this.statusMount = null;
        this.codeMount = null;

        this.activeStructure = null;

        this.initialized = false;
        this.operationInProgress = false;
        this.destroyed = true;

        console.info(
            "[DASHBOARD] Dashboard distrutta."
        );
    }

}