/* ============================================
   DATA STRUCTURES VISUALIZER
   STATUS PANEL
   ============================================ */


/* ============================================
   STRUCTURE DEFINITIONS
   ============================================ */

const STRUCTURE_LABELS = {

    "dynamic-array": "Array dinamico",
    "linked-list": "Lista concatenata",
    "stack": "Pila",
    "queue": "Coda"

};

const ACTIVITY_LIMIT = 8;


/* ============================================
   STATUS PANEL
   ============================================ */

export class StatusPanel {

    constructor({
        container
    } = {}) {

        if (
            !container ||
            typeof container.appendChild !== "function"
        ) {
            throw new TypeError(
                "Il contenitore dello StatusPanel non è valido."
            );
        }

        this.container = container;

        this.wasmReady = false;

        this.activeStructure = null;

        this.elementCount = 0;

        this.destroyed = false;

        this.activityEntries = [];

        this.createInterface();
    }


    /* ========================================
       LIFECYCLE
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "Lo StatusPanel è stato distrutto."
            );
        }
    }


    createElement(tagName, className = "", text = "") {

        const element = document.createElement(tagName);

        if (className) {
            element.className = className;
        }

        if (text !== "") {
            element.textContent = String(text);
        }

        return element;
    }


    createInterface() {

        this.container.innerHTML = "";

        this.root = this.createElement(
            "div",
            "status-panel"
        );


        /* ====================================
           PANEL HEADER
           ==================================== */

        const header = this.createElement(
            "div",
            "panel-header status-panel-header"
        );

        const headerIcon = this.createElement(
            "div",
            "status-header-icon",
            "◈"
        );

        headerIcon.setAttribute(
            "aria-hidden",
            "true"
        );

        const headerContent = this.createElement(
            "div",
            "status-header-content"
        );

        const title = this.createElement(
            "h2",
            "panel-title",
            "Pannello di controllo"
        );

        const subtitle = this.createElement(
            "p",
            "status-header-subtitle",
            "Monitoraggio dell'applicazione"
        );

        headerContent.appendChild(title);
        headerContent.appendChild(subtitle);

        header.appendChild(headerIcon);
        header.appendChild(headerContent);


        /* ====================================
           ENGINE STATUS
           ==================================== */

        this.engineSection = this.createSection(
            "Stato del sistema"
        );

        const engineCard = this.createElement(
            "div",
            "engine-status-card"
        );

        const engineIndicator = this.createElement(
            "div",
            "status-indicator"
        );

        this.engineDot = this.createElement(
            "span",
            "status-dot status-dot-warning"
        );

        this.engineDot.setAttribute(
            "aria-hidden",
            "true"
        );

        this.engineLabel = this.createElement(
            "span",
            "engine-status-label",
            "Non inizializzato"
        );

        engineIndicator.appendChild(this.engineDot);
        engineIndicator.appendChild(this.engineLabel);

        const engineDescription = this.createElement(
            "p",
            "engine-status-description",
            "Motore WebAssembly"
        );

        engineCard.appendChild(engineIndicator);
        engineCard.appendChild(engineDescription);

        this.engineSection.content.appendChild(
            engineCard
        );


        /* ====================================
           STRUCTURE INFORMATION
           ==================================== */

        this.structureSection = this.createSection(
            "Struttura attiva"
        );

        const structureCard = this.createElement(
            "div",
            "active-structure-card"
        );

        const structureIcon = this.createElement(
            "span",
            "active-structure-icon",
            "▦"
        );

        structureIcon.setAttribute(
            "aria-hidden",
            "true"
        );

        this.structureName = this.createElement(
            "div",
            "status-value",
            "Nessuna"
        );

        structureCard.appendChild(structureIcon);
        structureCard.appendChild(this.structureName);

        this.structureSection.content.appendChild(
            structureCard
        );


        /* ====================================
           ELEMENT INFORMATION
           ==================================== */

        this.elementsSection = this.createSection(
            "Informazioni sulla struttura"
        );

        const countRow = this.createElement(
            "div",
            "status-info-row status-count-row"
        );

        const countLabelGroup = this.createElement(
            "div",
            "status-info-label-group"
        );

        const countIcon = this.createElement(
            "span",
            "status-info-icon",
            "#"
        );

        countIcon.setAttribute(
            "aria-hidden",
            "true"
        );

        const countLabel = this.createElement(
            "span",
            "status-info-label",
            "Elementi"
        );

        countLabelGroup.appendChild(countIcon);
        countLabelGroup.appendChild(countLabel);

        this.countValue = this.createElement(
            "span",
            "badge badge-primary",
            "0"
        );

        countRow.appendChild(countLabelGroup);
        countRow.appendChild(this.countValue);


        const stateRow = this.createElement(
            "div",
            "status-info-row status-state-row"
        );

        const stateLabelGroup = this.createElement(
            "div",
            "status-info-label-group"
        );

        const stateIcon = this.createElement(
            "span",
            "status-info-icon",
            "◉"
        );

        stateIcon.setAttribute(
            "aria-hidden",
            "true"
        );

        const stateLabel = this.createElement(
            "span",
            "status-info-label",
            "Stato"
        );

        stateLabelGroup.appendChild(stateIcon);
        stateLabelGroup.appendChild(stateLabel);

        this.structureState = this.createElement(
            "span",
            "badge badge-info",
            "Vuota"
        );

        stateRow.appendChild(stateLabelGroup);
        stateRow.appendChild(this.structureState);

        this.elementsSection.content.appendChild(countRow);
        this.elementsSection.content.appendChild(stateRow);


        /* ====================================
           FEEDBACK MESSAGE
           ==================================== */

        this.messageSection = this.createSection(
            "Messaggi"
        );

        this.message = this.createElement(
            "div",
            "status-message",
            "Pronto all'utilizzo."
        );

        this.message.setAttribute(
            "role",
            "status"
        );

        this.message.setAttribute(
            "aria-live",
            "polite"
        );

        this.messageSection.content.appendChild(
            this.message
        );


        /* ====================================
           ACTIVITY LOG
           ==================================== */

        this.activitySection = this.createSection(
            "Attività recenti"
        );

        this.activityList = this.createElement(
            "div",
            "activity-list"
        );

        this.activityList.setAttribute(
            "aria-live",
            "polite"
        );

        this.emptyActivity = this.createElement(
            "div",
            "empty-state",
            "Nessuna operazione eseguita."
        );

        this.activityList.appendChild(
            this.emptyActivity
        );

        this.activitySection.content.appendChild(
            this.activityList
        );


        /* ====================================
           ASSEMBLY
           ==================================== */

        this.root.appendChild(header);

        this.root.appendChild(
            this.engineSection.element
        );

        this.root.appendChild(
            this.structureSection.element
        );

        this.root.appendChild(
            this.elementsSection.element
        );

        this.root.appendChild(
            this.messageSection.element
        );

        this.root.appendChild(
            this.activitySection.element
        );

        this.container.appendChild(this.root);
    }


    createSection(titleText) {

        const section = this.createElement(
            "section",
            "panel-section"
        );

        const title = this.createElement(
            "h3",
            "panel-section-title",
            titleText
        );

        const content = this.createElement(
            "div",
            "panel-section-content"
        );

        section.appendChild(title);
        section.appendChild(content);

        return {
            element: section,
            content
        };
    }


    /* ========================================
       WASM STATUS
       ======================================== */

    setWasmStatus(isReady) {

        this.ensureAlive();

        if (typeof isReady !== "boolean") {
            throw new TypeError(
                "Lo stato WebAssembly deve essere booleano."
            );
        }

        this.wasmReady = isReady;

        this.engineLabel.textContent = isReady
            ? "Pronto"
            : "Non inizializzato";

        this.engineDot.className = isReady
            ? "status-dot status-dot-success"
            : "status-dot status-dot-warning";
    }


    /* ========================================
       ACTIVE STRUCTURE
       ======================================== */

    setStructure(name) {

        this.ensureAlive();

        if (
            typeof name !== "string" ||
            !Object.prototype.hasOwnProperty.call(
                STRUCTURE_LABELS,
                name
            )
        ) {
            throw new RangeError(
                `Struttura non riconosciuta: ${name}`
            );
        }

        this.activeStructure = name;

        this.structureName.textContent =
            STRUCTURE_LABELS[name];
    }


    /* ========================================
       ELEMENT COUNT
       ======================================== */

    setElementCount(count) {

        this.ensureAlive();

        if (
            !Number.isSafeInteger(count) ||
            count < 0
        ) {
            throw new RangeError(
                "Il numero di elementi deve essere un intero non negativo."
            );
        }

        this.elementCount = count;

        this.countValue.textContent =
            String(count);

        const isEmpty = count === 0;

        this.structureState.textContent = isEmpty
            ? "Vuota"
            : "Contiene elementi";

        this.structureState.className = isEmpty
            ? "badge badge-info"
            : "badge badge-success";
    }


    /* ========================================
       FEEDBACK MESSAGE
       ======================================== */

    setMessage(message, type = "info") {

        this.ensureAlive();

        const allowedTypes = [
            "info",
            "success",
            "warning",
            "error"
        ];

        if (typeof message !== "string") {
            throw new TypeError(
                "Il messaggio deve essere una stringa."
            );
        }

        if (!allowedTypes.includes(type)) {
            throw new RangeError(
                `Tipo di messaggio non valido: ${type}`
            );
        }

        this.message.textContent = message;

        this.message.className =
            `status-message status-message-${type}`;
    }


    /* ========================================
       ACTIVITY LOG
       ======================================== */

    addActivity(description, icon = "•") {

        this.ensureAlive();

        if (
            typeof description !== "string" ||
            description.trim().length === 0
        ) {
            throw new TypeError(
                "La descrizione dell'attività non è valida."
            );
        }

        if (typeof icon !== "string") {
            throw new TypeError(
                "L'icona deve essere una stringa."
            );
        }

        const entry = {
            description: description.trim(),
            icon,
            timestamp: new Date()
        };

        this.activityEntries.unshift(entry);

        if (this.activityEntries.length > ACTIVITY_LIMIT) {
            this.activityEntries.length = ACTIVITY_LIMIT;
        }

        this.renderActivity();

        return entry;
    }


    renderActivity() {

        this.activityList.innerHTML = "";

        if (this.activityEntries.length === 0) {

            this.activityList.appendChild(
                this.emptyActivity
            );

            return;
        }

        for (const entry of this.activityEntries) {

            const item = this.createElement(
                "div",
                "activity-item"
            );

            const icon = this.createElement(
                "div",
                "activity-icon",
                entry.icon
            );

            const content = this.createElement(
                "div",
                "activity-content"
            );

            const description = this.createElement(
                "span",
                "activity-description",
                entry.description
            );

            const time = this.createElement(
                "span",
                "activity-time",
                entry.timestamp.toLocaleTimeString()
            );

            content.appendChild(description);
            content.appendChild(time);

            item.appendChild(icon);
            item.appendChild(content);

            this.activityList.appendChild(item);
        }
    }


    clearActivity() {

        this.ensureAlive();

        this.activityEntries = [];

        this.renderActivity();
    }


    /* ========================================
       GETTERS
       ======================================== */

    getWasmStatus() {

        this.ensureAlive();

        return this.wasmReady;
    }


    getActiveStructure() {

        this.ensureAlive();

        return this.activeStructure;
    }


    getElementCount() {

        this.ensureAlive();

        return this.elementCount;
    }


    getActivity() {

        this.ensureAlive();

        return this.activityEntries.map(entry => ({
            ...entry
        }));
    }


    /* ========================================
       DESTROY
       ======================================== */

    destroy() {

        if (this.destroyed) {
            return;
        }

        this.container.innerHTML = "";

        this.activityEntries = [];

        this.wasmReady = false;

        this.activeStructure = null;

        this.elementCount = 0;

        this.root = null;

        this.engineSection = null;
        this.engineDot = null;
        this.engineLabel = null;

        this.structureSection = null;
        this.structureName = null;

        this.elementsSection = null;
        this.countValue = null;
        this.structureState = null;

        this.messageSection = null;
        this.message = null;

        this.activitySection = null;
        this.activityList = null;
        this.emptyActivity = null;

        this.container = null;

        this.destroyed = true;
    }

}