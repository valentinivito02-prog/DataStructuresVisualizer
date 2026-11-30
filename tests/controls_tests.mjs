
import test, { before, after } from "node:test";
import assert from "node:assert/strict";

import { Controls } from "../web/js/ui/controls.js";


/* ============================================
   MINIMAL DOM MOCK
   ============================================ */

class FakeElement {

    constructor(tagName = "div") {
        this.tagName = tagName.toUpperCase();
        this.className = "";
        this.textContent = "";
        this.value = "";
        this.name = "";
        this.type = "";
        this.placeholder = "";
        this.required = false;
        this.disabled = false;
        this.min = "";
        this.max = "";
        this.step = "";
        this.id = "";
        this.htmlFor = "";
        this.children = [];
        this.parentElement = null;
        this.listeners = new Map();
        this.roles = new Map();
        this._innerHTML = "";
    }

    set innerHTML(value) {
        this._innerHTML = value;
        this.children = [];
        this.value = "";

        if (this._innerHTML.includes("controls-form")) {
            this.createControlsElements();
        }
    }

    get innerHTML() {
        return this._innerHTML;
    }

    createControlsElements() {

        const roles = [
            "controls-form",
            "operation-select",
            "operation-description",
            "fields",
            "execute-button",
            "clear-button",
            "feedback",
            "structure-badge"
        ];

        for (const role of roles) {
            this.roles.set(
                role,
                new FakeElement(role === "controls-form" ? "form" : "div")
            );
        }

        this.roles.get("operation-select").value = "";
        this.roles.get("execute-button").disabled = true;
        this.roles.get("clear-button").disabled = true;
    }

    querySelector(selector) {

        const match = selector.match(
            /\[data-role="([^"]+)"\]/
        );

        if (!match) {
            return null;
        }

        return this.roles.get(match[1]) ?? null;
    }

    appendChild(child) {

        if (child.parentElement) {
            child.parentElement.children =
                child.parentElement.children.filter(
                    item => item !== child
                );
        }

        child.parentElement = this;
        this.children.push(child);

        return child;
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
            preventDefault() {
                this.defaultPrevented = true;
            },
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

function createControls({
    onOperation = async () => undefined,
    onClear = async () => undefined
} = {}) {

    const container = new FakeElement("div");

    const controls = new Controls({
        container,
        onOperation,
        onClear
    });

    return {
        controls,
        container
    };
}


function selectOperation(controls, operationName) {

    controls.operationSelect.value = operationName;

    controls.operationSelect.dispatchEvent("change");
}


function setField(controls, name, value) {

    const input = controls.fields.get(name);

    assert.ok(input, `Campo ${name} non trovato.`);

    input.value = String(value);
}


function submit(controls) {

    controls.form.dispatchEvent("submit");
}


function clickClear(controls) {

    controls.clearButton.dispatchEvent("click");
}


/* ============================================
   CONSTRUCTION AND VALIDATION
   ============================================ */

test("Costruzione con dipendenze valide", () => {

    const { controls, container } = createControls();

    assert.ok(controls);
    assert.equal(controls.destroyed, false);
    assert.ok(controls.form);
    assert.ok(controls.operationSelect);
    assert.ok(controls.executeButton);
    assert.ok(controls.clearButton);

    assert.equal(
        controls.form.getListenerCount("submit"),
        1
    );

    controls.destroy();
});


test("Rifiuto di un container non valido", () => {

    assert.throws(
        () => new Controls({
            container: null,
            onOperation: async () => {},
            onClear: async () => {}
        }),
        TypeError
    );
});


test("Rifiuto di una callback onOperation non valida", () => {

    assert.throws(
        () => new Controls({
            container: new FakeElement(),
            onOperation: null,
            onClear: async () => {}
        }),
        TypeError
    );
});


test("Rifiuto di una callback onClear non valida", () => {

    assert.throws(
        () => new Controls({
            container: new FakeElement(),
            onOperation: async () => {},
            onClear: null
        }),
        TypeError
    );
});


/* ============================================
   STRUCTURE SELECTION
   ============================================ */

test("Selezione delle quattro strutture disponibili", () => {

    const { controls } = createControls();

    const structures = [
        "dynamic-array",
        "linked-list",
        "stack",
        "queue"
    ];

    const expectedLabels = {
        "dynamic-array": "Array dinamico",
        "linked-list": "Lista concatenata",
        "stack": "Pila",
        "queue": "Coda"
    };

    for (const structure of structures) {

        controls.setStructure(structure);

        assert.equal(
            controls.activeStructure,
            structure
        );

        assert.equal(
            controls.structureBadge.textContent,
            expectedLabels[structure]
        );

        assert.ok(
            controls.operationSelect.children.length > 0
        );
    }

    controls.destroy();
});


test("Rifiuto di una struttura non riconosciuta", () => {

    const { controls } = createControls();

    assert.throws(
        () => controls.setStructure("tree"),
        RangeError
    );

    controls.destroy();
});


test("Il pulsante Clear viene abilitato dopo la selezione", () => {

    const { controls } = createControls();

    controls.setStructure("stack");

    assert.equal(
        controls.clearButton.disabled,
        false
    );

    controls.destroy();
});


/* ============================================
   OPERATION SELECTION
   ============================================ */

test("Selezione di un'operazione senza parametri", () => {

    const { controls } = createControls();

    controls.setStructure("stack");

    selectOperation(controls, "pop");

    assert.equal(
        controls.selectedOperation.name,
        "pop"
    );

    assert.equal(
        controls.fields.size,
        0
    );

    assert.equal(
        controls.executeButton.disabled,
        false
    );

    controls.destroy();
});


test("Generazione dinamica del campo Value", () => {

    const { controls } = createControls();

    controls.setStructure("stack");

    selectOperation(controls, "push");

    assert.ok(controls.fields.has("value"));

    assert.equal(
        controls.fields.get("value").type,
        "number"
    );

    assert.equal(
        controls.fields.get("value").step,
        "1"
    );

    controls.destroy();
});


test("Generazione dinamica dei campi Index e Value", () => {

    const { controls } = createControls();

    controls.setStructure("dynamic-array");

    selectOperation(controls, "insert");

    assert.ok(controls.fields.has("index"));
    assert.ok(controls.fields.has("value"));

    assert.equal(controls.fields.size, 2);

    controls.destroy();
});


/* ============================================
   FIELD VALIDATION
   ============================================ */

test("Accettazione di un intero valido", () => {

    const { controls } = createControls();

    controls.setStructure("stack");
    selectOperation(controls, "push");

    setField(controls, "value", -42);

    assert.equal(
        controls.getFieldValue("value"),
        -42
    );

    controls.destroy();
});


test("Rifiuto di un campo vuoto", () => {

    const { controls } = createControls();

    controls.setStructure("stack");
    selectOperation(controls, "push");

    assert.throws(
        () => controls.getFieldValue("value"),
        RangeError
    );

    controls.destroy();
});


test("Rifiuto di un valore non intero", () => {

    const { controls } = createControls();

    controls.setStructure("stack");
    selectOperation(controls, "push");

    setField(controls, "value", "3.5");

    assert.throws(
        () => controls.getFieldValue("value"),
        RangeError
    );

    controls.destroy();
});


test("Rifiuto di un valore fuori dal limite int32", () => {

    const { controls } = createControls();

    controls.setStructure("stack");
    selectOperation(controls, "push");

    setField(controls, "value", 2147483648);

    assert.throws(
        () => controls.getFieldValue("value"),
        RangeError
    );

    controls.destroy();
});


test("Rifiuto di un indice negativo", () => {

    const { controls } = createControls();

    controls.setStructure("dynamic-array");
    selectOperation(controls, "get");

    setField(controls, "index", -1);

    assert.throws(
        () => controls.getFieldValue("index"),
        RangeError
    );

    controls.destroy();
});


/* ============================================
   OPERATION EXECUTION
   ============================================ */

test("Esecuzione di un'operazione con un parametro", async () => {

    let receivedCall = null;

    const { controls } = createControls({
        onOperation: async call => {
            receivedCall = call;
            return undefined;
        }
    });

    controls.setStructure("stack");
    selectOperation(controls, "push");

    setField(controls, "value", 25);

    await controls.handleSubmit({
        preventDefault() {}
    });

    assert.deepEqual(receivedCall, {
        structure: "stack",
        operation: "push",
        args: {
            value: 25
        }
    });

    assert.equal(
        controls.feedback.textContent,
        "Operazione completata correttamente."
    );

    controls.destroy();
});


test("Esecuzione di un'operazione con due parametri", async () => {

    let receivedCall = null;

    const { controls } = createControls({
        onOperation: async call => {
            receivedCall = call;
        }
    });

    controls.setStructure("dynamic-array");
    selectOperation(controls, "insert");

    setField(controls, "index", 2);
    setField(controls, "value", 99);

    await controls.handleSubmit({
        preventDefault() {}
    });

    assert.deepEqual(receivedCall.args, {
        index: 2,
        value: 99
    });

    controls.destroy();
});


test("Formattazione di un risultato numerico", () => {

    const { controls } = createControls();

    assert.equal(
        controls.formatResult(42),
        "Risultato: 42"
    );

    controls.destroy();
});


test("Formattazione di un risultato booleano", () => {

    const { controls } = createControls();

    assert.equal(
        controls.formatResult(true),
        "Risultato: vero"
    );

    assert.equal(
        controls.formatResult(false),
        "Risultato: falso"
    );

    controls.destroy();
});


test("Gestione di un errore restituito dall'operazione", async () => {

    const { controls } = createControls({
        onOperation: async () => {
            throw new Error("Test operation error");
        }
    });

    controls.setStructure("stack");
    selectOperation(controls, "push");

    setField(controls, "value", 10);

    await controls.handleSubmit({
        preventDefault() {}
    });

    assert.equal(
        controls.feedback.textContent,
        "Test operation error"
    );

    assert.equal(controls.busy, false);

    controls.destroy();
});


/* ============================================
   CLEAR
   ============================================ */

test("Esecuzione del callback Clear", async () => {

    let receivedCall = null;

    const { controls } = createControls({
        onClear: async call => {
            receivedCall = call;
        }
    });

    controls.setStructure("queue");

    await controls.handleClear();

    assert.deepEqual(receivedCall, {
        structure: "queue"
    });

    assert.equal(
        controls.feedback.textContent,
        "Struttura svuotata correttamente."
    );

    controls.destroy();
});


test("Gestione di un errore durante Clear", async () => {

    const { controls } = createControls({
        onClear: async () => {
            throw new Error("Clear error");
        }
    });

    controls.setStructure("queue");

    await controls.handleClear();

    assert.equal(
        controls.feedback.textContent,
        "Clear error"
    );

    assert.equal(controls.busy, false);

    controls.destroy();
});


/* ============================================
   BUSY STATE
   ============================================ */

test("Blocco dei pulsanti durante un'operazione", async () => {

    let resolveOperation;

    const { controls } = createControls({
        onOperation: () => new Promise(resolve => {
            resolveOperation = resolve;
        })
    });

    controls.setStructure("stack");
    selectOperation(controls, "push");

    setField(controls, "value", 5);

    const promise = controls.handleSubmit({
        preventDefault() {}
    });

    assert.equal(controls.busy, true);
    assert.equal(controls.executeButton.disabled, true);
    assert.equal(controls.clearButton.disabled, true);
    assert.equal(controls.operationSelect.disabled, true);

    resolveOperation();

    await promise;

    assert.equal(controls.busy, false);

    controls.destroy();
});


test("Rifiuto del cambio struttura durante un'operazione", async () => {

    const { controls } = createControls();

    controls.setStructure("stack");

    controls.setBusy(true);

    assert.throws(
        () => controls.setStructure("queue"),
        Error
    );

    controls.setBusy(false);

    controls.destroy();
});


/* ============================================
   DESTROY
   ============================================ */

test("Distruzione e pulizia del container", () => {

    const { controls, container } = createControls();

    controls.destroy();

    assert.equal(controls.destroyed, true);
    assert.equal(container.innerHTML, "");
    assert.equal(controls.container, null);
});


test("Rimozione dei listener durante la distruzione", () => {

    const { controls } = createControls();

    const form = controls.form;
    const select = controls.operationSelect;
    const clearButton = controls.clearButton;

    controls.destroy();

    assert.equal(form.getListenerCount("submit"), 0);
    assert.equal(select.getListenerCount("change"), 0);
    assert.equal(clearButton.getListenerCount("click"), 0);
});


test("Distruzione ripetuta", () => {

    const { controls } = createControls();

    controls.destroy();
    controls.destroy();

    assert.equal(controls.destroyed, true);
});


test("Rifiuto delle operazioni dopo la distruzione", async () => {

    const { controls } = createControls();

    controls.destroy();

    assert.throws(
        () => controls.setStructure("stack"),
        Error
    );

    assert.throws(
        () => controls.handleOperationChange(),
        Error
    );

    await assert.rejects(
        controls.handleClear(),
        Error
    );
});
