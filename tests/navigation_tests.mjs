
import test, { before, after } from "node:test";
import assert from "node:assert/strict";

import { Navigation } from "../web/js/ui/navigation.js";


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
        this.dataset = {};
        this.attributes = {};

        this.children = [];
        this.parentElement = null;

        this.listeners = new Map();

        this.classList = new FakeClassList();

        this.type = "";
        this.textContent = "";
        this._innerHTML = "";
    }


    set innerHTML(value) {

        this._innerHTML = value;

        this.children = [];

        if (value.includes("navigation-items")) {

            const itemsContainer =
                new FakeElement("div");

            itemsContainer.dataset.role =
                "navigation-items";

            this.appendChild(itemsContainer);
        }
    }


    get innerHTML() {
        return this._innerHTML;
    }


    querySelector(selector) {

        const match = selector.match(
            /\[data-role="([^"]+)"\]/
        );

        if (!match) {
            return null;
        }

        const role = match[1];

        return this.findByRole(role);
    }


    findByRole(role) {

        for (const child of this.children) {

            if (child.dataset.role === role) {
                return child;
            }

            const result = child.findByRole(role);

            if (result) {
                return result;
            }
        }

        return null;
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

function createNavigation({
    onSelect = async () => {}
} = {}) {

    const container = new FakeElement("aside");

    const navigation = new Navigation({
        container,
        onSelect
    });

    return {
        navigation,
        container
    };
}


/* ============================================
   CONSTRUCTION AND VALIDATION
   ============================================ */

test("Costruzione con dipendenze valide", () => {

    const {
        navigation,
        container
    } = createNavigation();

    assert.ok(navigation);

    assert.equal(navigation.destroyed, false);

    assert.equal(
        navigation.items.size,
        4
    );

    assert.equal(
        container.children.length,
        1
    );

    navigation.destroy();
});


test("Rifiuto di un container non valido", () => {

    assert.throws(
        () => new Navigation({
            container: null,
            onSelect: async () => {}
        }),
        TypeError
    );
});


test("Rifiuto di una callback onSelect non valida", () => {

    assert.throws(
        () => new Navigation({
            container: new FakeElement(),
            onSelect: null
        }),
        TypeError
    );
});


/* ============================================
   INTERFACE CREATION
   ============================================ */

test("Creazione dei quattro pulsanti di navigazione", () => {

    const {
        navigation
    } = createNavigation();

    const expectedStructures = [
        "dynamic-array",
        "linked-list",
        "stack",
        "queue"
    ];

    assert.equal(
        navigation.items.size,
        4
    );

    for (const structure of expectedStructures) {

        const button =
            navigation.items.get(structure);

        assert.ok(button);

        assert.equal(
            button.dataset.structure,
            structure
        );

        assert.equal(
            button.type,
            "button"
        );

        assert.equal(
            button.className,
            "nav-item"
        );

        assert.equal(
            button.getAttribute("aria-pressed"),
            "false"
        );
    }

    navigation.destroy();
});


test("Registrazione degli event listener sui pulsanti", () => {

    const {
        navigation
    } = createNavigation();

    for (const button of navigation.items.values()) {

        assert.equal(
            button.getListenerCount("click"),
            1
        );
    }

    navigation.destroy();
});


/* ============================================
   STRUCTURE VALIDATION
   ============================================ */

test("Accettazione delle quattro strutture disponibili", () => {

    const {
        navigation
    } = createNavigation();

    const structures = [
        "dynamic-array",
        "linked-list",
        "stack",
        "queue"
    ];

    for (const structure of structures) {

        assert.doesNotThrow(
            () => navigation.validateStructure(structure)
        );
    }

    navigation.destroy();
});


test("Rifiuto di una struttura non riconosciuta", () => {

    const {
        navigation
    } = createNavigation();

    assert.throws(
        () => navigation.validateStructure("tree"),
        RangeError
    );

    navigation.destroy();
});


/* ============================================
   ACTIVE STRUCTURE
   ============================================ */

test("Selezione della struttura attiva", () => {

    const {
        navigation
    } = createNavigation();

    navigation.setActiveStructure("dynamic-array");

    assert.equal(
        navigation.activeStructure,
        "dynamic-array"
    );

    const button =
        navigation.items.get("dynamic-array");

    assert.ok(
        button.classList.contains("active")
    );

    assert.equal(
        button.getAttribute("aria-pressed"),
        "true"
    );

    navigation.destroy();
});


test("Aggiornamento della struttura attiva", () => {

    const {
        navigation
    } = createNavigation();

    navigation.setActiveStructure("dynamic-array");

    navigation.setActiveStructure("stack");

    assert.equal(
        navigation.activeStructure,
        "stack"
    );

    assert.equal(
        navigation.items.get("dynamic-array")
            .classList.contains("active"),
        false
    );

    assert.equal(
        navigation.items.get("dynamic-array")
            .getAttribute("aria-pressed"),
        "false"
    );

    assert.equal(
        navigation.items.get("stack")
            .classList.contains("active"),
        true
    );

    assert.equal(
        navigation.items.get("stack")
            .getAttribute("aria-pressed"),
        "true"
    );

    navigation.destroy();
});


test("Rifiuto della selezione di una struttura non valida", () => {

    const {
        navigation
    } = createNavigation();

    assert.throws(
        () => navigation.setActiveStructure("tree"),
        RangeError
    );

    navigation.destroy();
});


/* ============================================
   EVENT HANDLING
   ============================================ */

test("Invocazione della callback durante la selezione", async () => {

    let selectedStructure = null;

    const {
        navigation
    } = createNavigation({
        onSelect: async structure => {
            selectedStructure = structure;
        }
    });

    const button =
        navigation.items.get("stack");

    await navigation.handleSelection({
        currentTarget: button
    });

    assert.equal(
        selectedStructure,
        "stack"
    );

    assert.equal(
        navigation.activeStructure,
        "stack"
    );

    navigation.destroy();
});


test("Selezione tramite evento click", async () => {

    let selectedStructure = null;

    const {
        navigation
    } = createNavigation({
        onSelect: async structure => {
            selectedStructure = structure;
        }
    });

    const button =
        navigation.items.get("queue");

    button.dispatchEvent("click");

    await new Promise(resolve => setImmediate(resolve));

    assert.equal(
        selectedStructure,
        "queue"
    );

    assert.equal(
        navigation.activeStructure,
        "queue"
    );

    navigation.destroy();
});


test("Ignora la selezione della struttura già attiva", async () => {

    let calls = 0;

    const {
        navigation
    } = createNavigation({
        onSelect: async () => {
            calls++;
        }
    });

    navigation.setActiveStructure("stack");

    await navigation.handleSelection({
        currentTarget: navigation.items.get("stack")
    });

    assert.equal(calls, 0);

    navigation.destroy();
});


test("Gestione di una callback che genera un errore", async () => {

    const originalError = console.error;

    let loggedError = null;

    console.error = (...args) => {
        loggedError = args;
    };

    try {

        const {
            navigation
        } = createNavigation({
            onSelect: async () => {
                throw new Error("Selection error");
            }
        });

        await navigation.handleSelection({
            currentTarget: navigation.items.get("queue")
        });

        assert.equal(
            navigation.activeStructure,
            null
        );

        assert.equal(
            loggedError[1].message,
            "Selection error"
        );

        navigation.destroy();

    } finally {

        console.error = originalError;
    }
});


/* ============================================
   DESTROY
   ============================================ */

test("Distruzione e pulizia del container", () => {

    const {
        navigation,
        container
    } = createNavigation();

    navigation.destroy();

    assert.equal(
        navigation.destroyed,
        true
    );

    assert.equal(
        container.innerHTML,
        ""
    );

    assert.equal(
        navigation.container,
        null
    );

    assert.equal(
        navigation.items.size,
        0
    );
});


test("Rimozione degli event listener durante la distruzione", () => {

    const {
        navigation
    } = createNavigation();

    const buttons = [
        ...navigation.items.values()
    ];

    navigation.destroy();

    for (const button of buttons) {

        assert.equal(
            button.getListenerCount("click"),
            0
        );
    }
});


test("Distruzione ripetuta", () => {

    const {
        navigation
    } = createNavigation();

    navigation.destroy();
    navigation.destroy();

    assert.equal(
        navigation.destroyed,
        true
    );
});


test("Rifiuto delle operazioni dopo la distruzione", async () => {

    const {
        navigation
    } = createNavigation();

    navigation.destroy();

    assert.throws(
        () => navigation.setActiveStructure("stack"),
        Error
    );

    await assert.rejects(
        navigation.handleSelection({
            currentTarget: null
        }),
        Error
    );
});
