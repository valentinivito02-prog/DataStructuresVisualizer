
import assert from "node:assert/strict";
import {
    after,
    before,
    test
} from "node:test";

import {
    DashboardController
} from "../web/js/dashboard/dashboard-controller.js";


/* ============================================
   FAKE DOM
   ============================================ */

class FakeClassList {

    constructor(element) {
        this.element = element;
        this.classes = new Set();
    }

    sync() {
        this.element._className = [...this.classes].join(" ");
    }

    add(...tokens) {
        for (const token of tokens) {
            this.classes.add(token);
        }
        this.sync();
    }

    remove(...tokens) {
        for (const token of tokens) {
            this.classes.delete(token);
        }
        this.sync();
    }

    contains(token) {
        return this.classes.has(token);
    }

    toggle(token, force) {
        const shouldAdd =
            force === undefined
                ? !this.contains(token)
                : Boolean(force);

        if (shouldAdd) {
            this.add(token);
        } else {
            this.remove(token);
        }

        return shouldAdd;
    }

    setFromString(value) {
        this.classes = new Set(
            String(value).split(/\s+/).filter(Boolean)
        );
        this.sync();
    }
}


class FakeElement {

    constructor(tagName = "div") {

        this.tagName = tagName.toUpperCase();

        this.dataset = {};
        this.attributes = new Map();
        this.children = [];
        this.parentElement = null;
        this.listeners = new Map();

        this._className = "";
        this._innerHTML = "";
        this._textContent = "";

        this.classList = new FakeClassList(this);

        this.type = "";
        this.value = "";
        this.disabled = false;
        this.required = false;
        this.name = "";
        this.id = "";
        this.style = {};

        this.options = [];
    }


    set className(value) {
        this.classList.setFromString(value);
    }

    get className() {
        return this._className;
    }


    set innerHTML(value) {

        this._innerHTML = String(value);

        this.children = [];

        this._textContent = "";

        if (this._innerHTML.trim()) {
            this.parseHTML(this._innerHTML);
        }
    }

    get innerHTML() {
        return this._innerHTML;
    }


    set textContent(value) {

        this._textContent = String(value ?? "");

        this.children = [];
    }

    get textContent() {

        if (this.children.length === 0) {
            return this._textContent;
        }

        return this._textContent +
            this.children.map(child => child.textContent).join("");
    }


    get firstChild() {
        return this.children[0] ?? null;
    }


    get parentNode() {
        return this.parentElement;
    }


    get childElementCount() {
        return this.children.length;
    }


    parseHTML(html) {

        const stack = [this];

        const voidElements = new Set([
            "area",
            "base",
            "br",
            "col",
            "embed",
            "hr",
            "img",
            "input",
            "link",
            "meta",
            "param",
            "source",
            "track",
            "wbr"
        ]);

        const tokens = html.match(
            /<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g
        ) ?? [];

        for (const token of tokens) {

            if (
                token.startsWith("<!--") ||
                token.trim() === ""
            ) {
                continue;
            }

            if (token.startsWith("</")) {

                if (stack.length > 1) {
                    stack.pop();
                }

                continue;
            }

            if (!token.startsWith("<")) {
                continue;
            }

            const tagMatch =
                token.match(/^<([a-zA-Z][\w-]*)/);

            if (!tagMatch) {
                continue;
            }

            const tagName = tagMatch[1];

            const element = new FakeElement(tagName);

            const attributeText =
                token.slice(tagMatch[0].length, -1);

            const attributePattern =
                /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

            let attributeMatch;

            while (
                (attributeMatch =
                    attributePattern.exec(attributeText))
            ) {

                const name = attributeMatch[1];

                const value =
                    attributeMatch[2] ??
                    attributeMatch[3] ??
                    attributeMatch[4] ??
                    "";

                element.setAttribute(name, value);
            }

            stack.at(-1).appendChild(element);

            if (!voidElements.has(tagName.toLowerCase())) {
                stack.push(element);
            }
        }
    }


    appendChild(child) {

        if (child instanceof FakeDocumentFragment) {

            for (const fragmentChild of [...child.children]) {
                this.appendChild(fragmentChild);
            }

            child.children = [];

            return child;
        }

        if (child.parentElement) {

            const previousParent = child.parentElement;

            const index =
                previousParent.children.indexOf(child);

            if (index >= 0) {
                previousParent.children.splice(index, 1);
            }
        }

        child.parentElement = this;

        this.children.push(child);

        return child;
    }


    append(...elements) {

        for (const element of elements) {

            if (typeof element === "string") {

                const textElement =
                    new FakeElement("#text");

                textElement.textContent = element;

                this.appendChild(textElement);

            } else {

                this.appendChild(element);
            }
        }
    }


    replaceChildren(...elements) {

        for (const child of this.children) {
            child.parentElement = null;
        }

        this.children = [];

        for (const element of elements) {
            this.appendChild(element);
        }
    }


    remove() {

        if (!this.parentElement) {
            return;
        }

        const parent = this.parentElement;

        const index = parent.children.indexOf(this);

        if (index >= 0) {
            parent.children.splice(index, 1);
        }

        this.parentElement = null;
    }


    setAttribute(name, value) {

        const stringValue = String(value);

        this.attributes.set(name, stringValue);

        if (name === "class") {
            this.className = stringValue;
        }

        if (name === "id") {
            this.id = stringValue;
        }

        if (name === "type") {
            this.type = stringValue;
        }

        if (name === "value") {
            this.value = stringValue;
        }

        if (name.startsWith("data-")) {

            const key = name
                .slice(5)
                .replace(/-([a-z])/g, (_, letter) =>
                    letter.toUpperCase()
                );

            this.dataset[key] = stringValue;
        }
    }


    getAttribute(name) {

        return this.attributes.get(name) ?? null;
    }


    removeAttribute(name) {

        this.attributes.delete(name);

        if (name.startsWith("data-")) {

            const key = name
                .slice(5)
                .replace(/-([a-z])/g, (_, letter) =>
                    letter.toUpperCase()
                );

            delete this.dataset[key];
        }
    }


    matches(selector) {

        if (selector.startsWith("#")) {
            return this.id === selector.slice(1);
        }

        if (selector.startsWith(".")) {
            return this.classList.contains(
                selector.slice(1)
            );
        }

        const dataRoleMatch = selector.match(
            /^\[data-role=["']?([^"'\]]+)["']?\]$/
        );

        if (dataRoleMatch) {
            return this.dataset.role === dataRoleMatch[1];
        }

        const attributeMatch = selector.match(
            /^\[([a-zA-Z-]+)=["']?([^"'\]]+)["']?\]$/
        );

        if (attributeMatch) {

            return this.getAttribute(attributeMatch[1]) ===
                attributeMatch[2];
        }

        return this.tagName.toLowerCase() ===
            selector.toLowerCase();
    }


    querySelector(selector) {

        for (const child of this.children) {

            if (child.matches(selector)) {
                return child;
            }

            const nested =
                child.querySelector(selector);

            if (nested) {
                return nested;
            }
        }

        return null;
    }


    querySelectorAll(selector) {

        const results = [];

        const visit = (element) => {

            for (const child of element.children) {

                if (child.matches(selector)) {
                    results.push(child);
                }

                visit(child);
            }
        };

        visit(this);

        return results;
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


    dispatchEvent(event) {

        const callbacks =
            this.listeners.get(event.type);

        if (!callbacks) {
            return true;
        }

        for (const callback of [...callbacks]) {

            callback({
                target: this,
                currentTarget: this,
                preventDefault() {},
                ...event
            });
        }

        return true;
    }


    getListenerCount(type) {
        return this.listeners.get(type)?.size ?? 0;
    }


    scrollIntoView() {}
}


class FakeDocumentFragment extends FakeElement {

    constructor() {
        super("#document-fragment");
    }
}


class FakeEventTarget {

    constructor() {
        this.listeners = new Map();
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

    dispatchEvent(event) {

        for (const callback of [
            ...(this.listeners.get(event.type) ?? [])
        ]) {
            callback(event);
        }
    }

    getListenerCount(type) {
        return this.listeners.get(type)?.size ?? 0;
    }
}


class FakeDocument {

    constructor() {

        this.defaultView = new FakeEventTarget();

        this.roots = new Map();
    }


    createElement(tagName) {
        return new FakeElement(tagName);
    }


    createDocumentFragment() {
        return new FakeDocumentFragment();
    }


    registerRoot(id) {

        const element = new FakeElement("div");

        element.id = id;

        this.roots.set(id, element);

        return element;
    }


    getElementById(id) {

        if (this.roots.has(id)) {
            return this.roots.get(id);
        }

        for (const root of this.roots.values()) {

            if (root.id === id) {
                return root;
            }

            const found = root.querySelector(`#${id}`);

            if (found) {
                return found;
            }
        }

        return null;
    }
}


/* ============================================
   FAKE ADAPTERS
   ============================================ */

class FakeAdapter {

    constructor(initialValues = []) {
        this.values = [...initialValues];
    }


    validateIndex(index) {

        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= this.values.length
        ) {
            throw new RangeError("Indice non valido.");
        }
    }


    validateInsertionIndex(index) {

        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index > this.values.length
        ) {
            throw new RangeError("Indice di inserimento non valido.");
        }
    }


    pushBack(value) {
        this.values.push(value);
    }


    pushFront(value) {
        this.values.unshift(value);
    }


    insert(index, value) {

        this.validateInsertionIndex(index);

        this.values.splice(index, 0, value);
    }


    removeAt(index) {

        this.validateIndex(index);

        return this.values.splice(index, 1)[0];
    }


    remove(value) {

        const index = this.values.indexOf(value);

        if (index < 0) {
            return false;
        }

        this.values.splice(index, 1);

        return true;
    }


    popFront() {

        if (this.isEmpty()) {
            throw new RangeError("Struttura vuota.");
        }

        return this.values.shift();
    }


    popBack() {

        if (this.isEmpty()) {
            throw new RangeError("Struttura vuota.");
        }

        return this.values.pop();
    }


    push(value) {
        this.values.push(value);
    }


    pop() {

        if (this.isEmpty()) {
            throw new RangeError("Stack vuoto.");
        }

        return this.values.pop();
    }


    top() {

        if (this.isEmpty()) {
            throw new RangeError("Stack vuoto.");
        }

        return this.values.at(-1);
    }


    enqueue(value) {
        this.values.push(value);
    }


    dequeue() {

        if (this.isEmpty()) {
            throw new RangeError("Queue vuota.");
        }

        return this.values.shift();
    }


    front() {

        if (this.isEmpty()) {
            throw new RangeError("Queue vuota.");
        }

        return this.values[0];
    }


    get(index) {

        this.validateIndex(index);

        return this.values[index];
    }


    set(index, value) {

        this.validateIndex(index);

        this.values[index] = value;

        return value;
    }


    find(value) {

        const index = this.values.indexOf(value);

        return index < 0 ? this.size() : index;
    }


    contains(value) {
        return this.values.includes(value);
    }


    size() {
        return this.values.length;
    }


    isEmpty() {
        return this.values.length === 0;
    }


    toArray() {
        return [...this.values];
    }


    clear() {
        this.values = [];
    }


    destroy() {}
}


/* ============================================
   TEST FIXTURES
   ============================================ */

const STRUCTURES = [
    "dynamic-array",
    "linked-list",
    "stack",
    "queue"
];


function createApplication({
    initialized = true,
    initialValues = {}
} = {}) {

    const adapters = new Map();

    for (const name of STRUCTURES) {

        adapters.set(
            name,
            new FakeAdapter(initialValues[name] ?? [])
        );
    }

    let activeStructure = "dynamic-array";

    const structureManager = {

        getStructure(name) {
            return adapters.get(name) ?? null;
        },

        getActiveStructure() {
            return adapters.get(activeStructure);
        },

        getActiveStructureName() {
            return activeStructure;
        },

        selectStructure(name) {

            if (!adapters.has(name)) {
                throw new RangeError("Struttura sconosciuta.");
            }

            activeStructure = name;
        },

        getAvailableStructures() {
            return STRUCTURES.map(name => ({
                name,
                label: name
            }));
        }
    };

    return {

        adapters,

        structureManager,

        isInitialized() {
            return initialized;
        },

        getStructureManager() {
            return structureManager;
        },

        getActiveStructure() {
            return structureManager.getActiveStructure();
        },

        getActiveStructureName() {
            return activeStructure;
        },

        selectStructure(name) {
            structureManager.selectStructure(name);
        }
    };
}


function createDocument() {

    const documentRef = new FakeDocument();

    documentRef.registerRoot("app-header");
    documentRef.registerRoot("app-sidebar");
    documentRef.registerRoot("visualization-container");
    documentRef.registerRoot("app-inspector");
    documentRef.registerRoot("app-footer");

    return documentRef;
}


function createController(options = {}) {

    const application =
        options.application ?? createApplication();

    const documentRef =
        options.documentRef ?? createDocument();

    const controller = new DashboardController({
        application,
        documentRef
    });

    return {
        controller,
        application,
        documentRef
    };
}


let originalDocument;


before(() => {

    originalDocument = globalThis.document;
});


after(() => {

    if (originalDocument === undefined) {
        delete globalThis.document;
    } else {
        globalThis.document = originalDocument;
    }
});


/* ============================================
   CONSTRUCTION AND VALIDATION
   ============================================ */

test("Costruzione con dipendenze valide", () => {

    const {
        controller
    } = createController();

    assert.ok(controller);

    assert.equal(controller.initialized, false);
    assert.equal(controller.destroyed, false);
    assert.equal(controller.operationInProgress, false);

    controller.destroy();
});


test("Rifiuto di un'istanza Application non valida", () => {

    assert.throws(
        () => new DashboardController({
            application: null
        }),
        TypeError
    );
});


test("Rifiuto di un documento non valido", () => {

    assert.throws(
        () => new DashboardController({
            application: createApplication(),
            documentRef: null
        }),
        TypeError
    );
});


/* ============================================
   INITIALIZATION
   ============================================ */

test("Rifiuto dell'inizializzazione prima di Application", () => {

    const {
        controller
    } = createController({
        application: createApplication({
            initialized: false
        })
    });

    assert.throws(
        () => controller.initialize(),
        /Application deve essere inizializzata/
    );

    assert.equal(controller.initialized, false);

    controller.destroy();
});


test("Inizializzazione completa della dashboard", () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    assert.equal(controller.initialized, true);

    assert.ok(controller.structureManager);
    assert.ok(controller.animationManager);

    assert.ok(controller.navigation);
    assert.ok(controller.controls);
    assert.ok(controller.statusPanel);
    assert.ok(controller.codePanel);
    assert.ok(controller.visualizer);

    assert.equal(
        controller.activeStructure,
        "dynamic-array"
    );

    assert.ok(
        documentRef.getElementById(
            "dashboard-visualization-mount"
        )
    );

    assert.ok(
        documentRef.getElementById(
            "dashboard-controls-mount"
        )
    );

    assert.ok(
        documentRef.getElementById(
            "dashboard-status-mount"
        )
    );

    assert.ok(
        documentRef.getElementById(
            "dashboard-code-mount"
        )
    );

    controller.destroy();
});


test("Inizializzazione ripetuta senza duplicare i componenti", () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    const navigation = controller.navigation;
    const visualizer = controller.visualizer;

    controller.initialize();

    assert.equal(controller.navigation, navigation);
    assert.equal(controller.visualizer, visualizer);

    controller.destroy();
});


test("Errore se un contenitore principale non esiste", () => {

    const documentRef = new FakeDocument();

    documentRef.registerRoot("app-header");
    documentRef.registerRoot("app-sidebar");

    const {
        controller
    } = createController({
        documentRef
    });

    globalThis.document = documentRef;

    assert.throws(
        () => controller.initialize(),
        /contenitori della dashboard/
    );

    assert.equal(controller.initialized, false);
    assert.equal(controller.animationManager, null);

    controller.destroy();
});


/* ============================================
   STRUCTURE SELECTION
   ============================================ */

test("Selezione di tutte le quattro strutture", async () => {

    const {
        controller,
        application,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    for (const name of STRUCTURES) {

        await controller.selectStructure(name);

        assert.equal(
            controller.activeStructure,
            name
        );

        assert.equal(
            application.getActiveStructureName(),
            name
        );

        assert.equal(
            controller.controls.activeStructure,
            name
        );

        assert.equal(
            controller.statusPanel.getActiveStructure(),
            name
        );

        assert.equal(
            controller.codePanel.getActiveStructure(),
            name
        );
    }

    controller.destroy();
});


test("Selezione della struttura già attiva senza ricreare il visualizer", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    const originalVisualizer = controller.visualizer;

    await controller.selectStructure("dynamic-array");

    assert.equal(
        controller.visualizer,
        originalVisualizer
    );

    controller.destroy();
});


test("Rifiuto di una struttura non riconosciuta", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    await assert.rejects(
        controller.selectStructure("unknown"),
        RangeError
    );

    assert.equal(
        controller.activeStructure,
        "dynamic-array"
    );

    controller.destroy();
});


/* ============================================
   DYNAMIC ARRAY OPERATIONS
   ============================================ */

test("DynamicArray: pushBack, get, set e removeAt", async () => {

    const {
        controller,
        application,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    controller.animationManager.defaultDuration = 0;

    const adapter =
        application.adapters.get("dynamic-array");

    const inserted = await controller.executeOperation({
        structure: "dynamic-array",
        operation: "pushBack",
        args: { value: 10 }
    });

    assert.equal(inserted, 1);
    assert.deepEqual(adapter.toArray(), [10]);

    const retrieved = await controller.executeOperation({
        structure: "dynamic-array",
        operation: "get",
        args: { index: 0 }
    });

    assert.equal(retrieved, 10);

    await controller.executeOperation({
        structure: "dynamic-array",
        operation: "set",
        args: {
            index: 0,
            value: 20
        }
    });

    assert.deepEqual(adapter.toArray(), [20]);

    const removed = await controller.executeOperation({
        structure: "dynamic-array",
        operation: "removeAt",
        args: { index: 0 }
    });

    assert.equal(removed, 20);
    assert.deepEqual(adapter.toArray(), []);

    controller.destroy();
});


/* ============================================
   LINKED LIST OPERATIONS
   ============================================ */

test("LinkedList: pushFront, pushBack, find e contains", async () => {

    const {
        controller,
        application,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    controller.animationManager.defaultDuration = 0;

    await controller.selectStructure("linked-list");

    const adapter =
        application.adapters.get("linked-list");

    await controller.executeOperation({
        structure: "linked-list",
        operation: "pushFront",
        args: { value: 10 }
    });

    await controller.executeOperation({
        structure: "linked-list",
        operation: "pushBack",
        args: { value: 20 }
    });

    assert.deepEqual(adapter.toArray(), [10, 20]);

    const index = await controller.executeOperation({
        structure: "linked-list",
        operation: "find",
        args: { value: 20 }
    });

    assert.equal(index, 1);

    const contains = await controller.executeOperation({
        structure: "linked-list",
        operation: "contains",
        args: { value: 10 }
    });

    assert.equal(contains, true);

    controller.destroy();
});


/* ============================================
   STACK OPERATIONS
   ============================================ */

test("Stack: push, top e pop", async () => {

    const {
        controller,
        application,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    controller.animationManager.defaultDuration = 0;

    await controller.selectStructure("stack");

    const adapter =
        application.adapters.get("stack");

    await controller.executeOperation({
        structure: "stack",
        operation: "push",
        args: { value: 42 }
    });

    assert.deepEqual(adapter.toArray(), [42]);

    const top = await controller.executeOperation({
        structure: "stack",
        operation: "top",
        args: {}
    });

    assert.equal(top, 42);

    const popped = await controller.executeOperation({
        structure: "stack",
        operation: "pop",
        args: {}
    });

    assert.equal(popped, 42);
    assert.deepEqual(adapter.toArray(), []);

    controller.destroy();
});


/* ============================================
   QUEUE OPERATIONS
   ============================================ */

test("Queue: enqueue, front e dequeue", async () => {

    const {
        controller,
        application,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    controller.animationManager.defaultDuration = 0;

    await controller.selectStructure("queue");

    const adapter =
        application.adapters.get("queue");

    await controller.executeOperation({
        structure: "queue",
        operation: "enqueue",
        args: { value: 100 }
    });

    await controller.executeOperation({
        structure: "queue",
        operation: "enqueue",
        args: { value: 200 }
    });

    assert.deepEqual(adapter.toArray(), [100, 200]);

    const front = await controller.executeOperation({
        structure: "queue",
        operation: "front",
        args: {}
    });

    assert.equal(front, 100);

    const removed = await controller.executeOperation({
        structure: "queue",
        operation: "dequeue",
        args: {}
    });

    assert.equal(removed, 100);
    assert.deepEqual(adapter.toArray(), [200]);

    controller.destroy();
});


/* ============================================
   OPERATION VALIDATION
   ============================================ */

test("Rifiuto di un'operazione appartenente a un'altra struttura", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    await assert.rejects(
        controller.executeOperation({
            structure: "stack",
            operation: "push",
            args: { value: 1 }
        }),
        /non corrisponde/
    );

    controller.destroy();
});


test("Rifiuto di un nome operazione non valido", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    await assert.rejects(
        controller.executeOperation({
            structure: "dynamic-array",
            operation: "",
            args: {}
        }),
        TypeError
    );

    controller.destroy();
});


test("Rifiuto di un'operazione non supportata", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    await assert.rejects(
        controller.executeOperation({
            structure: "dynamic-array",
            operation: "unknownOperation",
            args: {}
        }),
        RangeError
    );

    controller.destroy();
});


test("Rifiuto di argomenti non validi", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    await assert.rejects(
        controller.executeOperation({
            structure: "dynamic-array",
            operation: "pushBack",
            args: null
        }),
        TypeError
    );

    controller.destroy();
});


/* ============================================
   CLEAR
   ============================================ */

test("Clear elimina tutti gli elementi della struttura attiva", async () => {

    const {
        controller,
        application,
        documentRef
    } = createController({
        application: createApplication({
            initialValues: {
                "dynamic-array": [10, 20, 30]
            }
        })
    });

    globalThis.document = documentRef;

    controller.initialize();

    const adapter =
        application.adapters.get("dynamic-array");

    const result =
        await controller.clearStructure("dynamic-array");

    assert.equal(result, true);

    assert.deepEqual(adapter.toArray(), []);

    assert.equal(
        controller.statusPanel.getElementCount(),
        0
    );

    controller.destroy();
});


test("Clear rifiuta una struttura diversa da quella attiva", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    await assert.rejects(
        controller.clearStructure("queue"),
        /non è quella attiva/
    );

    controller.destroy();
});


/* ============================================
   LIFECYCLE
   ============================================ */

test("Registrazione dell'evento beforeunload", () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    assert.equal(
        documentRef.defaultView.getListenerCount("beforeunload"),
        1
    );

    controller.destroy();

    assert.equal(
        documentRef.defaultView.getListenerCount("beforeunload"),
        0
    );
});


test("Distruzione idempotente", () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    controller.destroy();

    assert.equal(controller.destroyed, true);
    assert.equal(controller.initialized, false);

    assert.doesNotThrow(() => controller.destroy());
});


test("Distruzione tramite beforeunload", () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    documentRef.defaultView.dispatchEvent({
        type: "beforeunload"
    });

    assert.equal(controller.destroyed, true);
    assert.equal(controller.initialized, false);
});


test("Rifiuto delle operazioni dopo la distruzione", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;

    controller.initialize();

    controller.destroy();

    await assert.rejects(
        controller.executeOperation({
            structure: "dynamic-array",
            operation: "pushBack",
            args: { value: 10 }
        }),
        /distrutto/
    );
});


/* ============================================
   EDGE CASES
   ============================================ */

test("LinkedList: popFront su struttura vuota non deve avviare animazioni", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;
    controller.initialize();

    await controller.selectStructure("linked-list");

    let animationCalls = 0;

    controller.visualizer.animateRemove = async () => {
        animationCalls++;
    };

    await assert.rejects(
        controller.executeOperation({
            structure: "linked-list",
            operation: "popFront",
            args: {}
        }),
        RangeError
    );

    assert.equal(animationCalls, 0);

    controller.destroy();
});


test("LinkedList: popBack su struttura vuota non deve avviare animazioni", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;
    controller.initialize();

    await controller.selectStructure("linked-list");

    let animationCalls = 0;

    controller.visualizer.animateRemove = async () => {
        animationCalls++;
    };

    await assert.rejects(
        controller.executeOperation({
            structure: "linked-list",
            operation: "popBack",
            args: {}
        }),
        RangeError
    );

    assert.equal(animationCalls, 0);

    controller.destroy();
});


test("Stack: pop su struttura vuota non deve avviare animazioni", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;
    controller.initialize();

    await controller.selectStructure("stack");

    let animationCalls = 0;

    controller.visualizer.animatePop = async () => {
        animationCalls++;
    };

    await assert.rejects(
        controller.executeOperation({
            structure: "stack",
            operation: "pop",
            args: {}
        }),
        RangeError
    );

    assert.equal(animationCalls, 0);

    controller.destroy();
});


test("Queue: dequeue su struttura vuota non deve avviare animazioni", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;
    controller.initialize();

    await controller.selectStructure("queue");

    let animationCalls = 0;

    controller.visualizer.animateDequeue = async () => {
        animationCalls++;
    };

    await assert.rejects(
        controller.executeOperation({
            structure: "queue",
            operation: "dequeue",
            args: {}
        }),
        RangeError
    );

    assert.equal(animationCalls, 0);

    controller.destroy();
});


test("DynamicArray: removeAt con indice non valido non deve avviare animazioni", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;
    controller.initialize();

    let animationCalls = 0;

    controller.visualizer.animateRemove = async () => {
        animationCalls++;
    };

    await assert.rejects(
        controller.executeOperation({
            structure: "dynamic-array",
            operation: "removeAt",
            args: { index: 0 }
        }),
        RangeError
    );

    assert.equal(animationCalls, 0);

    controller.destroy();
});


test("Selezione struttura durante un'operazione viene rifiutata", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;
    controller.initialize();

    let releaseAnimation;

    controller.visualizer.animateInsert = () => {
        return new Promise(resolve => {
            releaseAnimation = resolve;
        });
    };

    const pendingOperation = controller.executeOperation({
        structure: "dynamic-array",
        operation: "pushBack",
        args: { value: 10 }
    });

    await Promise.resolve();

    await assert.rejects(
        controller.selectStructure("stack"),
        /Attendere il completamento/
    );

    releaseAnimation();

    await pendingOperation;

    assert.equal(
        controller.activeStructure,
        "dynamic-array"
    );

    controller.destroy();
});


test("Una seconda operazione concorrente viene rifiutata", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;
    controller.initialize();

    let releaseAnimation;

    controller.visualizer.animateInsert = () => {
        return new Promise(resolve => {
            releaseAnimation = resolve;
        });
    };

    const pendingOperation = controller.executeOperation({
        structure: "dynamic-array",
        operation: "pushBack",
        args: { value: 10 }
    });

    await Promise.resolve();

    await assert.rejects(
        controller.executeOperation({
            structure: "dynamic-array",
            operation: "pushBack",
            args: { value: 20 }
        }),
        /già in corso/
    );

    releaseAnimation();

    await pendingOperation;

    controller.destroy();
});


test("Distruzione durante un'operazione asincrona non deve generare errori secondari", async () => {

    const {
        controller,
        documentRef
    } = createController();

    globalThis.document = documentRef;
    controller.initialize();

    let releaseAnimation;

    controller.visualizer.animateInsert = () => {
        return new Promise(resolve => {
            releaseAnimation = resolve;
        });
    };

    const pendingOperation = controller.executeOperation({
        structure: "dynamic-array",
        operation: "pushBack",
        args: { value: 10 }
    });

    await Promise.resolve();

    controller.destroy();

    releaseAnimation();

    await assert.rejects(
        pendingOperation,
        /distrutto/
    );

    assert.equal(controller.destroyed, true);
    assert.equal(controller.operationInProgress, false);
});