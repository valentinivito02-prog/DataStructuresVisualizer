
import test, { before, after } from "node:test";
import assert from "node:assert/strict";

import { StatusPanel } from "../web/js/ui/status-panel.js";


/* ============================================
   MINIMAL DOM MOCK
   ============================================ */

class FakeClassList {

    constructor() {
        this.classes = new Set();
    }

    add(...classes) {
        for (const name of classes) {
            this.classes.add(name);
        }
    }

    remove(...classes) {
        for (const name of classes) {
            this.classes.delete(name);
        }
    }

    contains(name) {
        return this.classes.has(name);
    }

    toggle(name, force) {

        if (force === undefined) {
            force = !this.classes.has(name);
        }

        if (force) {
            this.classes.add(name);
        } else {
            this.classes.delete(name);
        }

        return force;
    }

}


class FakeElement {

    constructor(tagName = "div") {

        this.tagName = tagName.toUpperCase();

        this.className = "";
        this.attributes = {};

        this.children = [];
        this.parentElement = null;

        this.textContent = "";
        this._innerHTML = "";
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


    get classList() {

        if (!this._classList) {

            this._classList = new FakeClassList();

            if (this.className) {

                for (const name of this.className.split(/\s+/)) {
                    this._classList.add(name);
                }
            }
        }

        return this._classList;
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

function createStatusPanel() {

    const container = new FakeElement("aside");

    const panel = new StatusPanel({
        container
    });

    return {
        panel,
        container
    };

}


/* ============================================
   CONSTRUCTION
   ============================================ */

test("Costruzione con container valido", () => {

    const {
        panel,
        container
    } = createStatusPanel();

    assert.ok(panel);

    assert.equal(panel.destroyed, false);

    assert.equal(container.children.length, 1);

    assert.equal(panel.wasmReady, false);

    assert.equal(panel.activeStructure, null);

    assert.equal(panel.elementCount, 0);

    panel.destroy();

});


test("Rifiuto di un container non valido", () => {

    assert.throws(
        () => new StatusPanel({
            container: null
        }),
        TypeError
    );

});


/* ============================================
   INTERFACE
   ============================================ */

test("Creazione delle sezioni principali", () => {

    const {
        panel
    } = createStatusPanel();

    assert.ok(panel.root);

    assert.ok(panel.engineSection);

    assert.ok(panel.structureSection);

    assert.ok(panel.elementsSection);

    assert.ok(panel.messageSection);

    assert.ok(panel.activitySection);

    panel.destroy();

});


test("Creazione dello stato iniziale WebAssembly", () => {

    const {
        panel
    } = createStatusPanel();

    assert.equal(
        panel.engineLabel.textContent,
        "Non inizializzato"
    );

    assert.equal(
        panel.engineDot.className,
        "status-dot status-dot-warning"
    );

    panel.destroy();

});


/* ============================================
   WASM STATUS
   ============================================ */

test("Aggiornamento stato WebAssembly a Ready", () => {

    const {
        panel
    } = createStatusPanel();

    panel.setWasmStatus(true);

    assert.equal(panel.getWasmStatus(), true);

    assert.equal(
        panel.engineLabel.textContent,
        "Pronto"
    );

    assert.equal(
        panel.engineDot.className,
        "status-dot status-dot-success"
    );

    panel.destroy();

});


test("Aggiornamento stato WebAssembly a Not initialized", () => {

    const {
        panel
    } = createStatusPanel();

    panel.setWasmStatus(true);

    panel.setWasmStatus(false);

    assert.equal(panel.getWasmStatus(), false);

    assert.equal(
        panel.engineLabel.textContent,
        "Non inizializzato"
    );

    assert.equal(
        panel.engineDot.className,
        "status-dot status-dot-warning"
    );

    panel.destroy();

});


test("Rifiuto di uno stato WebAssembly non booleano", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.setWasmStatus("ready"),
        TypeError
    );

    panel.destroy();

});


/* ============================================
   ACTIVE STRUCTURE
   ============================================ */

test("Impostazione delle quattro strutture disponibili", () => {

    const {
        panel
    } = createStatusPanel();

    const structures = [
        ["dynamic-array", "Array dinamico"],
        ["linked-list", "Lista concatenata"],
        ["stack", "Pila"],
        ["queue", "Coda"]
    ];

    for (const [name, label] of structures) {

        panel.setStructure(name);

        assert.equal(
            panel.getActiveStructure(),
            name
        );

        assert.equal(
            panel.structureName.textContent,
            label
        );

    }

    panel.destroy();

});


test("Rifiuto di una struttura non riconosciuta", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.setStructure("tree"),
        RangeError
    );

    panel.destroy();

});


test("Rifiuto di un nome struttura non valido", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.setStructure(null),
        RangeError
    );

    panel.destroy();

});


/* ============================================
   ELEMENT COUNT
   ============================================ */

test("Aggiornamento del numero di elementi", () => {

    const {
        panel
    } = createStatusPanel();

    panel.setElementCount(5);

    assert.equal(panel.getElementCount(), 5);

    assert.equal(
        panel.countValue.textContent,
        "5"
    );

    assert.equal(
        panel.structureState.textContent,
        "Contiene elementi"
    );

    assert.equal(
        panel.structureState.className,
        "badge badge-success"
    );

    panel.destroy();

});


test("Gestione di una struttura vuota", () => {

    const {
        panel
    } = createStatusPanel();

    panel.setElementCount(0);

    assert.equal(panel.getElementCount(), 0);

    assert.equal(
        panel.structureState.textContent,
        "Vuota"
    );

    assert.equal(
        panel.structureState.className,
        "badge badge-info"
    );

    panel.destroy();

});


test("Rifiuto di un numero di elementi negativo", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.setElementCount(-1),
        RangeError
    );

    panel.destroy();

});


test("Rifiuto di un numero di elementi decimale", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.setElementCount(2.5),
        RangeError
    );

    panel.destroy();

});


test("Rifiuto di un numero di elementi non sicuro", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.setElementCount(
            Number.MAX_SAFE_INTEGER + 1
        ),
        RangeError
    );

    panel.destroy();

});


/* ============================================
   FEEDBACK
   ============================================ */

test("Impostazione di un messaggio informativo", () => {

    const {
        panel
    } = createStatusPanel();

    panel.setMessage("Ready to use.", "info");

    assert.equal(
        panel.message.textContent,
        "Ready to use."
    );

    assert.equal(
        panel.message.className,
        "status-message status-message-info"
    );

    panel.destroy();

});


test("Impostazione di un messaggio di successo", () => {

    const {
        panel
    } = createStatusPanel();

    panel.setMessage("Operation completed.", "success");

    assert.equal(
        panel.message.className,
        "status-message status-message-success"
    );

    panel.destroy();

});


test("Impostazione di un messaggio di errore", () => {

    const {
        panel
    } = createStatusPanel();

    panel.setMessage("Invalid operation.", "error");

    assert.equal(
        panel.message.className,
        "status-message status-message-error"
    );

    panel.destroy();

});


test("Rifiuto di un messaggio non testuale", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.setMessage(123),
        TypeError
    );

    panel.destroy();

});


test("Rifiuto di un tipo di messaggio non valido", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.setMessage("Test", "unknown"),
        RangeError
    );

    panel.destroy();

});


/* ============================================
   ACTIVITY LOG
   ============================================ */

test("Aggiunta di una voce al registro attività", () => {

    const {
        panel
    } = createStatusPanel();

    const entry = panel.addActivity(
        "Element inserted",
        "+"
    );

    assert.equal(
        entry.description,
        "Element inserted"
    );

    assert.equal(entry.icon, "+");

    assert.ok(entry.timestamp instanceof Date);

    assert.equal(panel.getActivity().length, 1);

    panel.destroy();

});


test("Utilizzo dell'icona predefinita", () => {

    const {
        panel
    } = createStatusPanel();

    const entry = panel.addActivity(
        "Operation completed"
    );

    assert.equal(entry.icon, "•");

    panel.destroy();

});


test("Rifiuto di una descrizione vuota", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.addActivity("   "),
        TypeError
    );

    panel.destroy();

});


test("Rifiuto di una descrizione non testuale", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.addActivity(123),
        TypeError
    );

    panel.destroy();

});


test("Rifiuto di un'icona non testuale", () => {

    const {
        panel
    } = createStatusPanel();

    assert.throws(
        () => panel.addActivity("Operation", 123),
        TypeError
    );

    panel.destroy();

});


test("Limite massimo di otto attività", () => {

    const {
        panel
    } = createStatusPanel();

    for (let i = 1; i <= 12; i++) {

        panel.addActivity(
            `Operation ${i}`
        );

    }

    const activities = panel.getActivity();

    assert.equal(
        activities.length,
        8
    );

    assert.equal(
        activities[0].description,
        "Operation 12"
    );

    assert.equal(
        activities[7].description,
        "Operation 5"
    );

    panel.destroy();

});


test("Svuotamento del registro attività", () => {

    const {
        panel
    } = createStatusPanel();

    panel.addActivity("Operation 1");

    panel.addActivity("Operation 2");

    panel.clearActivity();

    assert.equal(
        panel.getActivity().length,
        0
    );

    assert.equal(
        panel.activityList.children.length,
        1
    );

    assert.equal(
        panel.activityList.children[0].textContent,
        "Nessuna operazione eseguita."
    );

    panel.destroy();

});


test("Copia delle attività restituita dal getter", () => {

    const {
        panel
    } = createStatusPanel();

    panel.addActivity("Operation");

    const activities = panel.getActivity();

    activities[0].description = "Modified";

    assert.equal(
        panel.getActivity()[0].description,
        "Operation"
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
    } = createStatusPanel();

    panel.destroy();

    assert.equal(panel.destroyed, true);

    assert.equal(container.innerHTML, "");

    assert.equal(panel.container, null);

    assert.equal(panel.root, null);

});


test("Distruzione ripetuta", () => {

    const {
        panel
    } = createStatusPanel();

    panel.destroy();

    panel.destroy();

    assert.equal(panel.destroyed, true);

});


test("Rifiuto delle operazioni dopo la distruzione", () => {

    const {
        panel
    } = createStatusPanel();

    panel.destroy();

    assert.throws(
        () => panel.setWasmStatus(true),
        Error
    );

    assert.throws(
        () => panel.setStructure("stack"),
        Error
    );

    assert.throws(
        () => panel.setElementCount(1),
        Error
    );

    assert.throws(
        () => panel.setMessage("Test"),
        Error
    );

    assert.throws(
        () => panel.addActivity("Test"),
        Error
    );

    assert.throws(
        () => panel.clearActivity(),
        Error
    );

    assert.throws(
        () => panel.getActivity(),
        Error
    );

});

