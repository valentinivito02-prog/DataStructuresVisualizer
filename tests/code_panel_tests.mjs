
import test, { before, after } from "node:test";
import assert from "node:assert/strict";

import { CodePanel } from "../web/js/ui/code-panel.js";


/* ============================================
   MINIMAL DOM MOCK
   ============================================ */

class FakeElement {

    constructor(tagName = "div") {

        this.tagName = tagName.toUpperCase();

        this.className = "";

        this.attributes = {};

        this.children = [];

        this.parentElement = null;

        this.textContent = "";

        this.type = "";

        this._innerHTML = "";

        this.listeners = new Map();
    }


    set innerHTML(value) {

        this._innerHTML = value;

        this.children = [];
    }


    get innerHTML() {
        return this._innerHTML;
    }


    appendChild(child) {

        if (child.parentElement) {

            child.parentElement.children =
                child.parentElement.children.filter(
                    element => element !== child
                );
        }

        child.parentElement = this;

        this.children.push(child);

        return child;
    }


    setAttribute(name, value) {
        this.attributes[name] = String(value);
    }


    getAttribute(name) {
        return this.attributes[name] ?? null;
    }


    addEventListener(type, callback) {

        if (!this.listeners.has(type)) {
            this.listeners.set(type, new Set());
        }

        this.listeners.get(type).add(callback);
    }


    removeEventListener(type, callback) {
        this.listeners.get(type)?.delete(callback);
    }


    dispatchEvent(type, event = {}) {

        const callbacks = this.listeners.get(type);

        if (!callbacks) {
            return;
        }

        const dispatchedEvent = {
            currentTarget: this,
            ...event
        };

        for (const callback of [...callbacks]) {
            callback(dispatchedEvent);
        }
    }


    getListenerCount(type) {
        return this.listeners.get(type)?.size ?? 0;
    }

}


const fakeDocument = {

    createElement(tagName) {
        return new FakeElement(tagName);
    }

};


let originalDocument;


before(() => {
    originalDocument = globalThis.document;
    globalThis.document = fakeDocument;
});


after(() => {

    if (originalDocument === undefined) {
        delete globalThis.document;
    } else {
        globalThis.document = originalDocument;
    }

});


/* ============================================
   TEST HELPERS
   ============================================ */

function createClipboard() {

    const clipboard = {

        copiedText: null,

        error: null,

        async writeText(text) {

            if (this.error) {
                throw this.error;
            }

            this.copiedText = text;
        }

    };

    return clipboard;
}


function createCodePanel({
    clipboard = createClipboard()
} = {}) {

    const container = new FakeElement("aside");

    const panel = new CodePanel({
        container,
        clipboard
    });

    return {
        panel,
        container,
        clipboard
    };
}


/* ============================================
   CONSTRUCTION
   ============================================ */

test("Costruzione con container valido", () => {

    const {
        panel,
        container
    } = createCodePanel();

    assert.ok(panel);

    assert.equal(panel.destroyed, false);

    assert.equal(container.children.length, 1);

    assert.equal(panel.activeStructure, null);

    assert.equal(panel.activeOperation, null);

    assert.equal(panel.code, "");

    panel.destroy();

});


test("Rifiuto di un container non valido", () => {

    assert.throws(
        () => new CodePanel({
            container: null
        }),
        TypeError
    );

});


/* ============================================
   INTERFACE
   ============================================ */

test("Creazione degli elementi principali", () => {

    const {
        panel
    } = createCodePanel();

    assert.ok(panel.root);

    assert.ok(panel.structureLabel);

    assert.ok(panel.operationLabel);

    assert.ok(panel.codeContainer);

    assert.ok(panel.codeElement);

    assert.ok(panel.copyButton);

    assert.ok(panel.feedback);

    assert.equal(
        panel.copyButton.type,
        "button"
    );

    panel.destroy();

});


test("Registrazione dell'event listener del pulsante copia", () => {

    const {
        panel
    } = createCodePanel();

    assert.equal(
        panel.copyButton.getListenerCount("click"),
        1
    );

    panel.destroy();

});


/* ============================================
   STRUCTURE SELECTION
   ============================================ */

test("Caricamento esempio Dynamic Array", () => {

    const {
        panel
    } = createCodePanel();

    panel.setStructure("dynamic-array");

    assert.equal(
        panel.getActiveStructure(),
        "dynamic-array"
    );

    assert.equal(
        panel.structureLabel.textContent,
        "Array dinamico"
    );

    assert.ok(
        panel.getCode().includes("DynamicArray")
    );

    assert.equal(
        panel.codeElement.textContent,
        panel.getCode()
    );

    panel.destroy();

});


test("Caricamento esempio Linked List", () => {

    const {
        panel
    } = createCodePanel();

    panel.setStructure("linked-list");

    assert.equal(
        panel.getActiveStructure(),
        "linked-list"
    );

    assert.equal(
        panel.structureLabel.textContent,
        "Lista concatenata"
    );

    assert.ok(
        panel.getCode().includes("LinkedList")
    );

    panel.destroy();

});


test("Caricamento esempio Stack", () => {

    const {
        panel
    } = createCodePanel();

    panel.setStructure("stack");

    assert.equal(
        panel.getActiveStructure(),
        "stack"
    );

    assert.equal(
        panel.structureLabel.textContent,
        "Pila"
    );

    assert.ok(
        panel.getCode().includes("Stack")
    );

    panel.destroy();

});


test("Caricamento esempio Queue", () => {

    const {
        panel
    } = createCodePanel();

    panel.setStructure("queue");

    assert.equal(
        panel.getActiveStructure(),
        "queue"
    );

    assert.equal(
        panel.structureLabel.textContent,
        "Coda"
    );

    assert.ok(
        panel.getCode().includes("Queue")
    );

    panel.destroy();

});


test("Rifiuto di una struttura non riconosciuta", () => {

    const {
        panel
    } = createCodePanel();

    assert.throws(
        () => panel.setStructure("tree"),
        RangeError
    );

    panel.destroy();

});


test("Rifiuto di una struttura non testuale", () => {

    const {
        panel
    } = createCodePanel();

    assert.throws(
        () => panel.setStructure(null),
        RangeError
    );

    panel.destroy();

});


test("Cambio struttura e aggiornamento del codice", () => {

    const {
        panel
    } = createCodePanel();

    panel.setStructure("stack");

    const stackCode = panel.getCode();

    panel.setStructure("queue");

    const queueCode = panel.getCode();

    assert.notEqual(
        stackCode,
        queueCode
    );

    assert.ok(
        queueCode.includes("Queue")
    );

    assert.equal(
        panel.getActiveStructure(),
        "queue"
    );

    assert.equal(
        panel.getActiveOperation(),
        null
    );

    panel.destroy();

});


/* ============================================
   OPERATION
   ============================================ */

test("Impostazione dell'operazione corrente", () => {

    const {
        panel
    } = createCodePanel();

    panel.setOperation("push");

    assert.equal(
        panel.getActiveOperation(),
        "push"
    );

    assert.equal(
        panel.operationLabel.textContent,
        "Operazione corrente: push"
    );

    panel.destroy();

});


test("Rimozione degli spazi superflui nell'operazione", () => {

    const {
        panel
    } = createCodePanel();

    panel.setOperation("  enqueue  ");

    assert.equal(
        panel.getActiveOperation(),
        "enqueue"
    );

    panel.destroy();

});


test("Rifiuto di un'operazione vuota", () => {

    const {
        panel
    } = createCodePanel();

    assert.throws(
        () => panel.setOperation("   "),
        TypeError
    );

    panel.destroy();

});


test("Rifiuto di un'operazione non testuale", () => {

    const {
        panel
    } = createCodePanel();

    assert.throws(
        () => panel.setOperation(123),
        TypeError
    );

    panel.destroy();

});


/* ============================================
   CUSTOM CODE
   ============================================ */

test("Impostazione di codice personalizzato", () => {

    const {
        panel
    } = createCodePanel();

    const code = [
        "int main() {",
        "    return 0;",
        "}"
    ].join("\n");

    panel.setCode(code);

    assert.equal(
        panel.getCode(),
        code
    );

    assert.equal(
        panel.codeElement.textContent,
        code
    );

    panel.destroy();

});


test("Rifiuto di codice non testuale", () => {

    const {
        panel
    } = createCodePanel();

    assert.throws(
        () => panel.setCode(123),
        TypeError
    );

    panel.destroy();

});


/* ============================================
   CLIPBOARD
   ============================================ */

test("Copia del codice negli appunti", async () => {

    const {
        panel,
        clipboard
    } = createCodePanel();

    panel.setStructure("stack");

    const result = await panel.handleCopy();

    assert.equal(result, true);

    assert.equal(
        clipboard.copiedText,
        panel.getCode()
    );

    assert.equal(
        panel.feedback.textContent,
        "Codice copiato correttamente."
    );

    assert.equal(
        panel.feedback.className,
        "code-feedback code-feedback-success"
    );

    panel.destroy();

});


test("Gestione di Clipboard API non disponibile", async () => {

    const {
        panel
    } = createCodePanel({
        clipboard: null
    });

    panel.clipboard = null;

    const result = await panel.handleCopy();

    assert.equal(result, false);

    assert.equal(
        panel.feedback.textContent,
        "Funzionalità di copia non disponibile."
    );

    assert.equal(
        panel.feedback.className,
        "code-feedback code-feedback-error"
    );

    panel.destroy();

});


test("Gestione di un errore durante la copia", async () => {

    const originalError = console.error;

    console.error = () => {};

    try {

        const clipboard = createClipboard();

        clipboard.error = new Error("Clipboard failed");

        const {
            panel
        } = createCodePanel({
            clipboard
        });

        const result = await panel.handleCopy();

        assert.equal(result, false);

        assert.equal(
            panel.feedback.textContent,
            "Impossibile copiare il codice."
        );

        panel.destroy();

    } finally {

        console.error = originalError;

    }

});


test("Copia tramite evento click", async () => {

    const {
        panel,
        clipboard
    } = createCodePanel();

    panel.setStructure("queue");

    panel.copyButton.dispatchEvent("click");

    await new Promise(resolve => setImmediate(resolve));

    assert.equal(
        clipboard.copiedText,
        panel.getCode()
    );

    panel.destroy();

});


/* ============================================
   FEEDBACK
   ============================================ */

test("Impostazione di un messaggio di feedback", () => {

    const {
        panel
    } = createCodePanel();

    panel.showFeedback("Operation completed.", "success");

    assert.equal(
        panel.feedback.textContent,
        "Operation completed."
    );

    assert.equal(
        panel.feedback.className,
        "code-feedback code-feedback-success"
    );

    panel.destroy();

});


test("Pulizia del feedback", () => {

    const {
        panel
    } = createCodePanel();

    panel.showFeedback("Copied.", "success");

    panel.clearFeedback();

    assert.equal(
        panel.feedback.textContent,
        ""
    );

    assert.equal(
        panel.feedback.className,
        "code-feedback"
    );

    panel.destroy();

});


/* ============================================
   DESTROY
   ============================================ */

test("Distruzione e pulizia del container", () => {

    const {
        panel,
        container
    } = createCodePanel();

    panel.destroy();

    assert.equal(
        panel.destroyed,
        true
    );

    assert.equal(
        container.innerHTML,
        ""
    );

    assert.equal(
        panel.container,
        null
    );

    assert.equal(
        panel.root,
        null
    );

});


test("Rimozione dell'event listener durante la distruzione", () => {

    const {
        panel
    } = createCodePanel();

    const button = panel.copyButton;

    panel.destroy();

    assert.equal(
        button.getListenerCount("click"),
        0
    );

});


test("Distruzione ripetuta", () => {

    const {
        panel
    } = createCodePanel();

    panel.destroy();

    panel.destroy();

    assert.equal(
        panel.destroyed,
        true
    );

});


test("Rifiuto delle operazioni dopo la distruzione", async () => {
    
    const {
        panel
    } = createCodePanel();

    panel.destroy();

    assert.throws(
        () => panel.setStructure("stack"),
        Error
    );

    assert.throws(
        () => panel.setOperation("push"),
        Error
    );

    assert.throws(
        () => panel.setCode("int main() {}"),
        Error
    );

    assert.throws(
        () => panel.getCode(),
        Error
    );

    assert.throws(
        () => panel.getActiveStructure(),
        Error
    );

    assert.throws(
        () => panel.getActiveOperation(),
        Error
    );

    assert.throws(
        () => panel.showFeedback("Test"),
        Error
    );

    assert.throws(
        () => panel.clearFeedback(),
        Error
    );

    await assert.rejects(
        panel.handleCopy(),
        Error
    );

});

