
/* ============================================
   DATA STRUCTURES VISUALIZER
   NAVIGATION
   ============================================ */


/* ============================================
   STRUCTURE DEFINITIONS
   ============================================ */

const STRUCTURE_DEFINITIONS = [

    {
        name: "dynamic-array",
        label: "Array dinamico",
        description: "Memoria contigua ridimensionabile.",
        icon: "▦",
        color: "array"
    },

    {
        name: "linked-list",
        label: "Lista concatenata",
        description: "Nodi collegati tramite puntatori.",
        icon: "⇄",
        color: "linked-list"
    },

    {
        name: "stack",
        label: "Pila",
        description: "Ultimo a entrare, primo a uscire (LIFO).",
        icon: "▤",
        color: "stack"
    },

    {
        name: "queue",
        label: "Coda",
        description: "Primo a entrare, primo a uscire (FIFO).",
        icon: "⇥",
        color: "queue"
    }

];


/* ============================================
   NAVIGATION
   ============================================ */

export class Navigation {

    constructor({
        container,
        onSelect
    } = {}) {

        if (
            !container ||
            typeof container.appendChild !== "function"
        ) {
            throw new TypeError(
                "Il contenitore della navigazione non è valido."
            );
        }

        if (typeof onSelect !== "function") {
            throw new TypeError(
                "La callback onSelect deve essere una funzione."
            );
        }

        this.container = container;
        this.onSelect = onSelect;

        this.activeStructure = null;

        this.items = new Map();

        this.destroyed = false;

        this.boundHandleSelection =
            this.handleSelection.bind(this);

        this.createInterface();
    }


    /* ========================================
       VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "Il pannello di navigazione è stato distrutto."
            );
        }
    }


    validateStructure(name) {

        if (
            typeof name !== "string" ||
            !STRUCTURE_DEFINITIONS.some(
                structure => structure.name === name
            )
        ) {
            throw new RangeError(
                `Struttura non riconosciuta: ${name}`
            );
        }
    }


    /* ========================================
       INTERFACE CREATION
       ======================================== */

    createInterface() {

        this.container.innerHTML = `
            <div class="nav-group">

                <div class="nav-heading">

                    <div class="nav-heading-icon">

                        <svg
                            class="nav-brand-icon"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 64 64"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <defs>
                                <linearGradient
                                    id="nav-icon-gradient"
                                    x1="0"
                                    y1="0"
                                    x2="1"
                                    y2="1"
                                >
                                    <stop offset="0%" stop-color="#70b7ff"/>
                                    <stop offset="100%" stop-color="#b49aff"/>
                                </linearGradient>
                            </defs>

                            <g
                                fill="none"
                                stroke="url(#nav-icon-gradient)"
                                stroke-width="4"
                                stroke-linecap="round"
                            >
                                <path d="M20 20 H44 V44 H20 Z"/>
                                <path
                                    d="M20 20 L44 44 M44 20 L20 44"
                                    opacity=".65"
                                />
                            </g>

                            <g
                                fill="#17213b"
                                stroke="url(#nav-icon-gradient)"
                                stroke-width="3"
                            >
                                <circle cx="20" cy="20" r="6"/>
                                <circle cx="44" cy="20" r="6"/>
                                <circle cx="20" cy="44" r="6"/>
                                <circle cx="44" cy="44" r="6"/>
                            </g>

                        </svg>

                    </div>

                    <div class="nav-heading-content">

                        <h2 class="nav-group-title">
                            Strutture dati
                        </h2>

                        <p class="nav-group-description">
                            Seleziona una struttura da esplorare
                        </p>

                    </div>

                </div>

                <div
                    class="navigation-items"
                    data-role="navigation-items"
                    aria-label="Elenco delle strutture dati"
                ></div>

                <div class="nav-footer">

                    <span
                        class="nav-footer-indicator"
                        aria-hidden="true"
                    ></span>

                    <span>
                        4 strutture disponibili
                    </span>

                </div>

            </div>
        `;

        this.itemsContainer = this.container.querySelector(
            '[data-role="navigation-items"]'
        );

        if (!this.itemsContainer) {
            throw new Error(
                "Impossibile creare il contenitore degli elementi di navigazione."
            );
        }

        for (const structure of STRUCTURE_DEFINITIONS) {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "nav-item";
            button.dataset.structure = structure.name;

            button.setAttribute(
                "aria-pressed",
                "false"
            );

            button.setAttribute(
                "title",
                `Esplora ${structure.label.toLowerCase()}`
            );

            button.innerHTML = `
                <span
                    class="navigation-icon navigation-icon-${structure.color}"
                    aria-hidden="true"
                >
                    ${structure.icon}
                </span>

                <span class="navigation-content">

                    <span class="navigation-label">
                        ${structure.label}
                    </span>

                    <span class="navigation-description">
                        ${structure.description}
                    </span>

                </span>

                <span
                    class="navigation-active-indicator"
                    aria-hidden="true"
                ></span>
            `;

            button.addEventListener(
                "click",
                this.boundHandleSelection
            );

            this.itemsContainer.appendChild(button);

            this.items.set(
                structure.name,
                button
            );
        }
    }


    /* ========================================
       STRUCTURE SELECTION
       ======================================== */

    setActiveStructure(name) {

        this.ensureAlive();

        this.validateStructure(name);

        this.activeStructure = name;

        for (const [structureName, button] of this.items) {

            const isActive =
                structureName === name;

            button.classList.toggle(
                "active",
                isActive
            );

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );
        }
    }


    /* ========================================
       EVENT HANDLING
       ======================================== */

    async handleSelection(event) {

        this.ensureAlive();

        const button = event.currentTarget;

        if (!button) {
            return;
        }

        const structure =
            button.dataset.structure;

        this.validateStructure(structure);

        if (structure === this.activeStructure) {
            return;
        }

        try {

            await this.onSelect(structure);

            if (this.destroyed) {
                return;
            }

            this.setActiveStructure(structure);

        } catch (error) {

            if (this.destroyed) {
                return;
            }

            console.error(
                "[NAVIGATION] Errore durante la selezione:",
                error
            );
        }
    }


    /* ========================================
       RESOURCE MANAGEMENT
       ======================================== */

    destroy() {

        if (this.destroyed) {
            return;
        }

        for (const button of this.items.values()) {

            button.removeEventListener(
                "click",
                this.boundHandleSelection
            );
        }

        this.items.clear();

        this.container.innerHTML = "";

        this.activeStructure = null;

        this.container = null;
        this.itemsContainer = null;
        this.onSelect = null;

        this.destroyed = true;
    }

}
