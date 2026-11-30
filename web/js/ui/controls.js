/* ============================================
   DATA STRUCTURES VISUALIZER
   CONTROLS
   ============================================ */


/* ============================================
   OPERATION DEFINITIONS
   ============================================ */

const OPERATION_DEFINITIONS = {

    "dynamic-array": [
        {
            name: "pushBack",
            label: "Aggiungi in fondo",
            description: "Aggiungi un elemento alla fine dell'array.",
            fields: ["value"]
        },
        {
            name: "insert",
            label: "Inserisci elemento",
            description: "Inserisci un elemento in una posizione specifica.",
            fields: ["index", "value"]
        },
        {
            name: "removeAt",
            label: "Rimuovi per indice",
            description: "Rimuovi un elemento specificando il suo indice.",
            fields: ["index"]
        },
        {
            name: "get",
            label: "Leggi elemento",
            description: "Recupera un elemento specificando il suo indice.",
            fields: ["index"]
        },
        {
            name: "set",
            label: "Modifica elemento",
            description: "Sostituisci un elemento in una posizione specifica.",
            fields: ["index", "value"]
        }
    ],

    "linked-list": [
        {
            name: "pushFront",
            label: "Inserisci in testa",
            description: "Aggiungi un elemento all'inizio della lista.",
            fields: ["value"]
        },
        {
            name: "pushBack",
            label: "Inserisci in coda",
            description: "Aggiungi un elemento alla fine della lista.",
            fields: ["value"]
        },
        {
            name: "insert",
            label: "Inserisci per indice",
            description: "Inserisci un elemento in una posizione specifica.",
            fields: ["index", "value"]
        },
        {
            name: "popFront",
            label: "Rimuovi dalla testa",
            description: "Rimuovi il primo elemento della lista.",
            fields: []
        },
        {
            name: "popBack",
            label: "Rimuovi dalla coda",
            description: "Rimuovi l'ultimo elemento della lista.",
            fields: []
        },
        {
            name: "removeAt",
            label: "Rimuovi per indice",
            description: "Rimuovi un elemento specificando il suo indice.",
            fields: ["index"]
        },
        {
            name: "remove",
            label: "Rimuovi valore",
            description: "Rimuovi la prima occorrenza di un determinato valore.",
            fields: ["value"]
        },
        {
            name: "get",
            label: "Leggi elemento",
            description: "Recupera un elemento specificando il suo indice.",
            fields: ["index"]
        },
        {
            name: "find",
            label: "Cerca valore",
            description: "Trova l'indice corrispondente a un determinato valore.",
            fields: ["value"]
        },
        {
            name: "contains",
            label: "Verifica presenza",
            description: "Verifica se un determinato valore è presente nella lista.",
            fields: ["value"]
        }
    ],

    "stack": [
        {
            name: "push",
            label: "Inserisci in cima",
            description: "Aggiungi un elemento in cima alla pila.",
            fields: ["value"]
        },
        {
            name: "pop",
            label: "Rimuovi dalla cima",
            description: "Rimuovi l'elemento in cima alla pila.",
            fields: []
        },
        {
            name: "top",
            label: "Leggi elemento in cima",
            description: "Recupera l'elemento in cima alla pila.",
            fields: []
        }
    ],

    "queue": [
        {
            name: "enqueue",
            label: "Inserisci in coda",
            description: "Aggiungi un elemento in fondo alla coda.",
            fields: ["value"]
        },
        {
            name: "dequeue",
            label: "Rimuovi dalla testa",
            description: "Rimuovi il primo elemento della coda.",
            fields: []
        },
        {
            name: "front",
            label: "Leggi elemento in testa",
            description: "Recupera il primo elemento della coda.",
            fields: []
        }
    ]

};


/* ============================================
   STRUCTURE LABELS
   ============================================ */

const STRUCTURE_LABELS = {

    "dynamic-array": "Array dinamico",
    "linked-list": "Lista concatenata",
    "stack": "Pila",
    "queue": "Coda"

};


/* ============================================
   FIELD DEFINITIONS
   ============================================ */

const FIELD_DEFINITIONS = {

    value: {
        label: "Valore",
        placeholder: "Inserisci un numero intero",
        min: -2147483648,
        max: 2147483647
    },

    index: {
        label: "Indice",
        placeholder: "Inserisci un indice",
        min: 0,
        max: Number.MAX_SAFE_INTEGER
    }

};


/* ============================================
   CONTROLS
   ============================================ */

export class Controls {

    constructor({
        container,
        onOperation,
        onClear
    } = {}) {

        if (
            !container ||
            typeof container.appendChild !== "function"
        ) {
            throw new TypeError(
                "Il contenitore dei controlli non è valido."
            );
        }

        if (typeof onOperation !== "function") {
            throw new TypeError(
                "La callback onOperation deve essere una funzione."
            );
        }

        if (typeof onClear !== "function") {
            throw new TypeError(
                "La callback onClear deve essere una funzione."
            );
        }

        this.container = container;
        this.onOperation = onOperation;
        this.onClear = onClear;

        this.activeStructure = null;
        this.selectedOperation = null;

        this.fields = new Map();

        this.busy = false;
        this.destroyed = false;

        this.boundHandleSubmit =
            this.handleSubmit.bind(this);

        this.boundHandleOperationChange =
            this.handleOperationChange.bind(this);

        this.boundHandleClear =
            this.handleClear.bind(this);

        this.createInterface();
    }


    /* ========================================
       VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "Il pannello dei controlli è stato distrutto."
            );
        }
    }


    validateStructure(name) {

        if (
            typeof name !== "string" ||
            !Object.hasOwn(OPERATION_DEFINITIONS, name)
        ) {
            throw new RangeError(
                `Struttura non riconosciuta: ${name}`
            );
        }
    }


    getFieldValue(name) {

        const input = this.fields.get(name);

        if (!input) {
            throw new Error(
                `Campo ${name} non disponibile.`
            );
        }

        const rawValue = input.value.trim();

        if (rawValue === "") {
            throw new RangeError(
                `Il campo ${FIELD_DEFINITIONS[name].label} è obbligatorio.`
            );
        }

        if (!/^-?\d+$/.test(rawValue)) {
            throw new RangeError(
                `${FIELD_DEFINITIONS[name].label} deve essere un numero intero.`
            );
        }

        const value = Number(rawValue);

        const definition = FIELD_DEFINITIONS[name];

        if (
            !Number.isSafeInteger(value) ||
            value < definition.min ||
            value > definition.max
        ) {
            throw new RangeError(
                `Valore non valido per ${definition.label}.`
            );
        }

        return value;
    }


    /* ========================================
       INTERFACE CREATION
       ======================================== */

    createInterface() {

        this.container.innerHTML = `
            <section class="panel controls-panel">

                <div class="panel-header">

                    <div>
                        <h2 class="card-title">Operazioni</h2>

                        <p class="card-description">
                            Interagisci con la struttura dati selezionata.
                        </p>
                    </div>

                    <span
                        class="badge badge-primary"
                        data-role="structure-badge"
                    >
                        Nessuna selezione
                    </span>

                </div>

                <div class="panel-body">

                    <form
                        class="controls-form"
                        data-role="controls-form"
                        novalidate
                    >

                        <div class="form-group">

                            <label
                                class="form-label"
                                for="operation-select"
                            >
                                Operazione
                            </label>

                            <select
                                class="form-select"
                                id="operation-select"
                                data-role="operation-select"
                                required
                            >
                                <option value="">
                                    Seleziona un'operazione
                                </option>
                            </select>

                        </div>

                        <div
                            class="controls-description"
                            data-role="operation-description"
                            aria-live="polite"
                        >
                            Seleziona un'operazione per iniziare.
                        </div>

                        <div
                            class="controls-fields"
                            data-role="fields"
                        ></div>

                        <div class="controls-actions">

                            <button
                                type="submit"
                                class="btn btn-primary"
                                data-role="execute-button"
                                disabled
                            >
                                Esegui operazione
                            </button>

                            <button
                                type="button"
                                class="btn btn-danger"
                                data-role="clear-button"
                                disabled
                            >
                                Svuota
                            </button>

                        </div>

                    </form>

                    <div
                        class="controls-feedback"
                        data-role="feedback"
                        role="status"
                        aria-live="polite"
                    ></div>

                </div>

            </section>
        `;

        this.form = this.container.querySelector(
            '[data-role="controls-form"]'
        );

        this.operationSelect = this.container.querySelector(
            '[data-role="operation-select"]'
        );

        this.description = this.container.querySelector(
            '[data-role="operation-description"]'
        );

        this.fieldsContainer = this.container.querySelector(
            '[data-role="fields"]'
        );

        this.executeButton = this.container.querySelector(
            '[data-role="execute-button"]'
        );

        this.clearButton = this.container.querySelector(
            '[data-role="clear-button"]'
        );

        this.feedback = this.container.querySelector(
            '[data-role="feedback"]'
        );

        this.structureBadge = this.container.querySelector(
            '[data-role="structure-badge"]'
        );

        this.form.addEventListener(
            "submit",
            this.boundHandleSubmit
        );

        this.operationSelect.addEventListener(
            "change",
            this.boundHandleOperationChange
        );

        this.clearButton.addEventListener(
            "click",
            this.boundHandleClear
        );
    }


    /* ========================================
       STRUCTURE SELECTION
       ======================================== */

    setStructure(name) {

        this.ensureAlive();

        if (this.busy) {
            throw new Error(
                "Impossibile cambiare struttura durante un'operazione."
            );
        }

        this.validateStructure(name);

        this.activeStructure = name;
        this.selectedOperation = null;

        this.fields.clear();

        this.operationSelect.innerHTML = `
            <option value="">
                Seleziona un'operazione
            </option>
        `;

        for (const operation of OPERATION_DEFINITIONS[name]) {

            const option = document.createElement("option");

            option.value = operation.name;
            option.textContent = operation.label;

            this.operationSelect.appendChild(option);
        }

        this.structureBadge.textContent =
            STRUCTURE_LABELS[name];

        this.fieldsContainer.innerHTML = "";

        this.description.textContent =
            "Seleziona un'operazione per iniziare.";

        this.clearFeedback();

        this.updateButtons();
    }


    /* ========================================
       OPERATION SELECTION
       ======================================== */

    handleOperationChange() {

        this.ensureAlive();

        if (this.busy) {
            return;
        }

        const operationName =
            this.operationSelect.value;

        this.selectedOperation = null;

        this.fields.clear();

        this.fieldsContainer.innerHTML = "";

        if (!operationName || !this.activeStructure) {

            this.description.textContent =
                "Seleziona un'operazione per iniziare.";

            this.updateButtons();

            return;
        }

        const operation =
            OPERATION_DEFINITIONS[this.activeStructure]
                .find(item => item.name === operationName);

        if (!operation) {

            this.showError(
                "Operazione non riconosciuta."
            );

            this.updateButtons();

            return;
        }

        this.selectedOperation = operation;

        this.description.textContent =
            operation.description;

        for (const fieldName of operation.fields) {
            this.createField(fieldName);
        }

        this.clearFeedback();

        this.updateButtons();
    }


    /* ========================================
       FIELD CREATION
       ======================================== */

    createField(name) {

        const definition = FIELD_DEFINITIONS[name];

        const group = document.createElement("div");

        group.className = "form-group";

        const label = document.createElement("label");

        label.className = "form-label";
        label.textContent = definition.label;

        const input = document.createElement("input");

        input.className = "form-input";
        input.type = "number";
        input.name = name;
        input.placeholder = definition.placeholder;
        input.required = true;
        input.step = "1";
        input.min = String(definition.min);
        input.max = String(definition.max);

        label.htmlFor = `control-${name}`;
        input.id = `control-${name}`;

        group.appendChild(label);
        group.appendChild(input);

        this.fieldsContainer.appendChild(group);

        this.fields.set(name, input);
    }


    /* ========================================
       OPERATION EXECUTION
       ======================================== */

    async handleSubmit(event) {

        event.preventDefault();

        this.ensureAlive();

        if (
            this.busy ||
            !this.activeStructure ||
            !this.selectedOperation
        ) {
            return;
        }

        try {

            const args = {};

            for (const fieldName of this.selectedOperation.fields) {
                args[fieldName] =
                    this.getFieldValue(fieldName);
            }

            const operationName =
                this.selectedOperation.name;

            this.setBusy(true);

            this.clearFeedback();

            const result = await this.onOperation({
                structure: this.activeStructure,
                operation: operationName,
                args
            });

            if (this.destroyed) {
                return;
            }

            this.showSuccess(
                this.formatResult(result)
            );

        } catch (error) {

            if (this.destroyed) {
                return;
            }

            this.showError(
                error.message || "Operazione non riuscita."
            );

        } finally {

            if (!this.destroyed) {
                this.setBusy(false);
            }
        }
    }


    /* ========================================
       CLEAR
       ======================================== */

    async handleClear() {

        this.ensureAlive();

        if (
            this.busy ||
            !this.activeStructure
        ) {
            return;
        }

        try {

            this.setBusy(true);

            this.clearFeedback();

            await this.onClear({
                structure: this.activeStructure
            });

            if (this.destroyed) {
                return;
            }

            this.showSuccess(
                "Struttura svuotata correttamente."
            );

        } catch (error) {

            if (this.destroyed) {
                return;
            }

            this.showError(
                error.message || "Impossibile svuotare la struttura."
            );

        } finally {

            if (!this.destroyed) {
                this.setBusy(false);
            }
        }
    }


    /* ========================================
       RESULT FORMATTING
       ======================================== */

    formatResult(result) {

        if (result === undefined) {
            return "Operazione completata correttamente.";
        }

        if (result === null) {
            return "Operazione completata. Nessun valore restituito.";
        }

        if (typeof result === "boolean") {
            return result
                ? "Risultato: vero"
                : "Risultato: falso";
        }

        if (
            typeof result === "string" ||
            typeof result === "number"
        ) {
            return `Risultato: ${result}`;
        }

        return "Operazione completata correttamente.";
    }


    /* ========================================
       FEEDBACK
       ======================================== */

    showSuccess(message) {

        this.feedback.textContent = message;

        this.feedback.className =
            "controls-feedback text-success";
    }


    showError(message) {

        this.feedback.textContent = message;

        this.feedback.className =
            "controls-feedback text-danger";
    }


    clearFeedback() {

        this.feedback.textContent = "";

        this.feedback.className =
            "controls-feedback";
    }


    /* ========================================
       BUTTON STATE
       ======================================== */

    updateButtons() {

        if (this.destroyed) {
            return;
        }

        const hasOperation =
            Boolean(this.selectedOperation);

        const hasStructure =
            Boolean(this.activeStructure);

        this.executeButton.disabled =
            this.busy || !hasOperation;

        this.clearButton.disabled =
            this.busy || !hasStructure;

        this.operationSelect.disabled =
            this.busy || !hasStructure;
    }


    setBusy(busy) {

        this.busy = Boolean(busy);

        this.executeButton.textContent =
            this.busy
                ? "Elaborazione..."
                : "Esegui operazione";

        this.updateButtons();

        for (const input of this.fields.values()) {
            input.disabled = this.busy;
        }
    }


    /* ========================================
       RESOURCE MANAGEMENT
       ======================================== */

    destroy() {

        if (this.destroyed) {
            return;
        }

        this.form.removeEventListener(
            "submit",
            this.boundHandleSubmit
        );

        this.operationSelect.removeEventListener(
            "change",
            this.boundHandleOperationChange
        );

        this.clearButton.removeEventListener(
            "click",
            this.boundHandleClear
        );

        this.fields.clear();

        this.container.innerHTML = "";

        this.activeStructure = null;
        this.selectedOperation = null;

        this.busy = false;
        this.destroyed = true;

        this.container = null;

        this.onOperation = null;
        this.onClear = null;
    }

}