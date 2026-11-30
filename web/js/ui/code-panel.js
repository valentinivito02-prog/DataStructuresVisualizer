/* ============================================
   DATA STRUCTURES VISUALIZER
   PANNELLO DEL CODICE
   ============================================ */


/* ============================================
   ESEMPI DI CODICE
   ============================================ */

const CODE_EXAMPLES = {

    "dynamic-array": `#include "DynamicArray.hpp"

int main() {

    DynamicArray array(4);

    // Inserimento di elementi
    array.pushBack(10);
    array.pushBack(20);
    array.pushBack(30);

    // Inserimento in una posizione specifica
    array.insert(1, 15);

    // Accesso a un elemento
    int value = array.get(0);

    // Modifica di un elemento
    array.set(0, 100);

    // Rimozione di un elemento
    array.removeAt(1);

    return 0;
}`,

    "linked-list": `#include "LinkedList.hpp"

int main() {

    LinkedList list;

    // Inserimento di elementi
    list.pushBack(10);
    list.pushBack(20);
    list.pushFront(5);

    // Inserimento in una posizione specifica
    list.insert(1, 15);

    // Ricerca di un elemento
    bool found = list.contains(20);

    // Accesso a un elemento
    int value = list.get(0);

    // Rimozione di un elemento
    list.removeAt(1);

    return 0;
}`,

    "stack": `#include "Stack.hpp"

int main() {

    Stack stack;

    // Inserimento di elementi
    stack.push(10);
    stack.push(20);
    stack.push(30);

    // Consultazione dell'elemento in cima
    int value = stack.top();

    // Rimozione dell'elemento in cima
    stack.pop();

    // Lettura della dimensione corrente
    std::size_t count = stack.size();

    return 0;
}`,

    "queue": `#include "Queue.hpp"

int main() {

    Queue queue;

    // Inserimento di elementi in coda
    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);

    // Consultazione del primo elemento
    int value = queue.front();

    // Rimozione del primo elemento
    queue.dequeue();

    // Lettura della dimensione corrente
    std::size_t count = queue.size();

    return 0;
}`

};


const STRUCTURE_LABELS = {

    "dynamic-array": "Array dinamico",
    "linked-list": "Lista concatenata",
    "stack": "Pila",
    "queue": "Coda"

};


/* ============================================
   CODE PANEL
   ============================================ */

export class CodePanel {

    constructor({
        container,
        clipboard = null
    } = {}) {

        if (
            !container ||
            typeof container.appendChild !== "function"
        ) {
            throw new TypeError(
                "Il contenitore del CodePanel non è valido."
            );
        }

        this.container = container;

        this.clipboard =
            clipboard ??
            globalThis.navigator?.clipboard ??
            null;

        this.activeStructure = null;

        this.activeOperation = null;

        this.code = "";

        this.destroyed = false;

        this.boundHandleCopy =
            this.handleCopy.bind(this);

        this.createInterface();
    }


    /* ========================================
       LIFECYCLE
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "Il CodePanel è stato distrutto."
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
            "section",
            "panel code-panel"
        );


        /* ====================================
           INTESTAZIONE
           ==================================== */

        const header = this.createElement(
            "div",
            "panel-header code-panel-header"
        );

        const headerIdentity = this.createElement(
            "div",
            "code-header-identity"
        );

        const headerIcon = this.createElement(
            "div",
            "code-header-icon",
            "</>"
        );

        headerIcon.setAttribute(
            "aria-hidden",
            "true"
        );

        const headerContent = this.createElement(
            "div",
            "code-header-content"
        );

        const title = this.createElement(
            "h2",
            "panel-title",
            "Codice C++"
        );

        const subtitle = this.createElement(
            "p",
            "code-header-subtitle",
            "Esempi di implementazione"
        );

        headerContent.appendChild(title);
        headerContent.appendChild(subtitle);

        headerIdentity.appendChild(headerIcon);
        headerIdentity.appendChild(headerContent);

        this.structureLabel = this.createElement(
            "span",
            "badge badge-primary code-structure-badge",
            "Nessuna struttura selezionata"
        );

        header.appendChild(headerIdentity);
        header.appendChild(this.structureLabel);


        /* ====================================
           CORPO
           ==================================== */

        const body = this.createElement(
            "div",
            "panel-body code-panel-body"
        );

        const operationHeader = this.createElement(
            "div",
            "code-operation-header"
        );

        const operationIcon = this.createElement(
            "span",
            "code-operation-icon",
            "↳"
        );

        operationIcon.setAttribute(
            "aria-hidden",
            "true"
        );

        this.operationLabel = this.createElement(
            "div",
            "code-operation-label",
            "Nessuna operazione selezionata"
        );

        operationHeader.appendChild(operationIcon);
        operationHeader.appendChild(this.operationLabel);


        /* ====================================
           BLOCCO DI CODICE
           ==================================== */

        const codeWindow = this.createElement(
            "div",
            "code-window"
        );

        const codeWindowHeader = this.createElement(
            "div",
            "code-window-header"
        );

        const codeWindowDots = this.createElement(
            "div",
            "code-window-dots"
        );

        for (let i = 0; i < 3; i++) {

            const dot = this.createElement(
                "span",
                "code-window-dot"
            );

            dot.setAttribute(
                "aria-hidden",
                "true"
            );

            codeWindowDots.appendChild(dot);
        }

        const codeLanguage = this.createElement(
            "span",
            "code-language-label",
            "C++"
        );

        codeWindowHeader.appendChild(codeWindowDots);
        codeWindowHeader.appendChild(codeLanguage);

        this.codeContainer = this.createElement(
            "pre",
            "code-container"
        );

        this.codeElement = this.createElement(
            "code",
            "code-content",
            "// Seleziona una struttura dati per visualizzare il relativo esempio C++."
        );

        this.codeElement.setAttribute(
            "aria-label",
            "Esempio di codice C++"
        );

        this.codeContainer.appendChild(
            this.codeElement
        );

        codeWindow.appendChild(codeWindowHeader);
        codeWindow.appendChild(this.codeContainer);


        /* ====================================
           PIEDE DEL PANNELLO
           ==================================== */

        const footer = this.createElement(
            "div",
            "code-panel-footer"
        );

        const footerDescription = this.createElement(
            "span",
            "code-footer-description",
            "Esempio C++"
        );

        const footerActions = this.createElement(
            "div",
            "code-footer-actions"
        );

        this.copyButton = this.createElement(
            "button",
            "btn btn-primary btn-sm code-copy-button",
            "Copia codice"
        );

        this.copyButton.type = "button";

        this.copyButton.addEventListener(
            "click",
            this.boundHandleCopy
        );

        this.feedback = this.createElement(
            "span",
            "code-feedback",
            ""
        );

        this.feedback.setAttribute(
            "role",
            "status"
        );

        this.feedback.setAttribute(
            "aria-live",
            "polite"
        );

        footerActions.appendChild(this.feedback);
        footerActions.appendChild(this.copyButton);

        footer.appendChild(footerDescription);
        footer.appendChild(footerActions);


        /* ====================================
           ASSEMBLAGGIO
           ==================================== */

        body.appendChild(operationHeader);
        body.appendChild(codeWindow);
        body.appendChild(footer);

        this.root.appendChild(header);
        this.root.appendChild(body);

        this.container.appendChild(this.root);
    }


    /* ========================================
       STRUTTURA
       ======================================== */

    setStructure(name) {

        this.ensureAlive();

        if (
            typeof name !== "string" ||
            !Object.prototype.hasOwnProperty.call(
                CODE_EXAMPLES,
                name
            )
        ) {
            throw new RangeError(
                `Struttura non riconosciuta: ${name}`
            );
        }

        this.activeStructure = name;

        this.activeOperation = null;

        this.structureLabel.textContent =
            STRUCTURE_LABELS[name];

        this.operationLabel.textContent =
            "Nessuna operazione selezionata";

        this.setCode(CODE_EXAMPLES[name]);

        this.clearFeedback();
    }


    /* ========================================
       OPERAZIONE
       ======================================== */

    setOperation(operation) {

        this.ensureAlive();

        if (
            typeof operation !== "string" ||
            operation.trim().length === 0
        ) {
            throw new TypeError(
                "L'operazione deve essere una stringa non vuota."
            );
        }

        this.activeOperation = operation.trim();

        this.operationLabel.textContent =
            `Operazione corrente: ${this.activeOperation}`;

        this.clearFeedback();
    }


    /* ========================================
       CODICE
       ======================================== */

    setCode(code) {

        this.ensureAlive();

        if (typeof code !== "string") {
            throw new TypeError(
                "Il codice deve essere una stringa."
            );
        }

        this.code = code;

        this.codeElement.textContent = code;

        this.clearFeedback();
    }


    getCode() {

        this.ensureAlive();

        return this.code;
    }


    getActiveStructure() {

        this.ensureAlive();

        return this.activeStructure;
    }


    getActiveOperation() {

        this.ensureAlive();

        return this.activeOperation;
    }


    /* ========================================
       CLIPBOARD
       ======================================== */

    async handleCopy() {

        this.ensureAlive();

        if (
            !this.clipboard ||
            typeof this.clipboard.writeText !== "function"
        ) {
            this.showFeedback(
                "Funzionalità di copia non disponibile.",
                "error"
            );

            return false;
        }

        try {

            await this.clipboard.writeText(this.code);

            if (this.destroyed) {
                return false;
            }

            this.showFeedback(
                "Codice copiato correttamente.",
                "success"
            );

            return true;

        } catch (error) {

            if (this.destroyed) {
                return false;
            }

            this.showFeedback(
                "Impossibile copiare il codice.",
                "error"
            );

            console.error(
                "[CODE PANEL] Clipboard error:",
                error
            );

            return false;
        }
    }


    /* ========================================
       MESSAGGI
       ======================================== */

    showFeedback(message, type = "info") {

        this.ensureAlive();

        this.feedback.textContent = message;

        this.feedback.className =
            `code-feedback code-feedback-${type}`;
    }


    clearFeedback() {

        this.ensureAlive();

        this.feedback.textContent = "";

        this.feedback.className = "code-feedback";
    }


    /* ========================================
       DISTRUZIONE
       ======================================== */

    destroy() {

        if (this.destroyed) {
            return;
        }

        this.copyButton.removeEventListener(
            "click",
            this.boundHandleCopy
        );

        this.container.innerHTML = "";

        this.activeStructure = null;

        this.activeOperation = null;

        this.code = "";

        this.clipboard = null;

        this.root = null;

        this.structureLabel = null;

        this.operationLabel = null;

        this.codeContainer = null;

        this.codeElement = null;

        this.copyButton = null;

        this.feedback = null;

        this.container = null;

        this.destroyed = true;
    }

}