
import test, { before, after } from "node:test";
import assert from "node:assert/strict";

import { ArrayVisualizer } from "../web/js/visualizers/array-visualizer.js";


/* ============================================
   MINIMAL DOM MOCK
   ============================================ */

class FakeClassList {

    constructor(element) {
        this.element = element;
        this.classes = new Set();
    }

    add(...classes) {
        for (const name of classes) {
            this.classes.add(name);
        }
    }

    contains(name) {
        return this.classes.has(name);
    }

    remove(...classes) {
        for (const name of classes) {
            this.classes.delete(name);
        }
    }
}


class FakeElement {

    constructor(tagName) {

        this.tagName = tagName.toUpperCase();

        this.className = "";

        this.textContent = "";

        this.dataset = {};

        this.attributes = {};

        this.children = [];

        this.parentElement = null;

        this.classList = new FakeClassList(this);
    }


    appendChild(child) {

        if (child.isFragment) {

            for (const fragmentChild of [...child.children]) {
                this.appendChild(fragmentChild);
            }

            child.children = [];

            return child;
        }

        if (child.parentElement) {
            const previousParent = child.parentElement;

            previousParent.children =
                previousParent.children.filter(
                    element => element !== child
                );
        }

        child.parentElement = this;

        this.children.push(child);

        return child;
    }


    append(...elements) {

        for (const element of elements) {
            this.appendChild(element);
        }
    }


    replaceChildren(...elements) {

        for (const child of this.children) {
            child.parentElement = null;
        }

        this.children = [];

        this.append(...elements);
    }


    setAttribute(name, value) {
        this.attributes[name] = String(value);
    }


    getAttribute(name) {
        return this.attributes[name] ?? null;
    }


    scrollIntoView() {
        this.scrolledIntoView = true;
    }


    get firstChild() {
        return this.children[0] ?? null;
    }
}


class FakeDocumentFragment extends FakeElement {

    constructor() {
        super("#document-fragment");
        this.isFragment = true;
    }
}


const fakeDocument = {

    createElement(tagName) {
        return new FakeElement(tagName);
    },

    createDocumentFragment() {
        return new FakeDocumentFragment();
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

function createAdapter(initialValues = []) {

    const values = [...initialValues];

    return {

        size() {
            return values.length;
        },

        get(index) {
            return values[index];
        },

        toArray() {
            return [...values];
        },

        pushBack(value) {
            values.push(value);
        },

        removeAt(index) {
            values.splice(index, 1);
        }
    };
}


function createAnimationManager() {

    const calls = [];

    return {

        calls,

        async insert(callback, duration) {
            calls.push({ type: "insert", duration });
            return callback();
        },

        async remove(callback, duration) {
            calls.push({ type: "remove", duration });
            return callback();
        },

        async highlight(callback, duration) {
            calls.push({ type: "highlight", duration });
            return callback();
        }
    };
}


function createVisualizer(initialValues = []) {

    const container = new FakeElement("div");

    const adapter = createAdapter(initialValues);

    const animationManager = createAnimationManager();

    const visualizer = new ArrayVisualizer({
        container,
        adapter,
        animationManager
    });

    return {
        visualizer,
        container,
        adapter,
        animationManager
    };
}


/* ============================================
   CONSTRUCTION AND VALIDATION
   ============================================ */

test("Costruzione con dipendenze valide", () => {

    const {
        visualizer,
        container
    } = createVisualizer();

    assert.ok(visualizer);
    assert.ok(visualizer.root);
    assert.equal(container.children.length, 1);
    assert.equal(visualizer.destroyed, false);

    visualizer.destroy();
});


test("Rifiuto di un container non valido", () => {

    assert.throws(
        () => new ArrayVisualizer({
            container: null,
            adapter: createAdapter(),
            animationManager: createAnimationManager()
        }),
        TypeError
    );
});


test("Rifiuto di un adapter non valido", () => {

    assert.throws(
        () => new ArrayVisualizer({
            container: new FakeElement("div"),
            adapter: {},
            animationManager: createAnimationManager()
        }),
        TypeError
    );
});


test("Rifiuto di un AnimationManager non valido", () => {

    assert.throws(
        () => new ArrayVisualizer({
            container: new FakeElement("div"),
            adapter: createAdapter(),
            animationManager: {}
        }),
        TypeError
    );
});


/* ============================================
   DOM STRUCTURE
   ============================================ */

test("Creazione della struttura HTML della visualizzazione", () => {

    const {
        visualizer,
        container
    } = createVisualizer();

    const root = container.children[0];

    assert.equal(root.className, "visualization array-visualization");
    assert.equal(root.children.length, 2);

    assert.equal(
        root.children[0].children[0].textContent,
        "Array dinamico"
    );

    assert.equal(
        root.children[0].children[1].textContent,
        "Un array che può modificare dinamicamente la propria capacità."
    );

    assert.equal(
        visualizer.elementsContainer.getAttribute("role"),
        "list"
    );

    visualizer.destroy();
});


/* ============================================
   RENDERING
   ============================================ */

test("Rendering degli elementi e dei rispettivi indici", () => {

    const {
        visualizer
    } = createVisualizer([10, 20, 30]);

    assert.equal(visualizer.elements.size, 3);

    for (let index = 0; index < 3; index++) {

        const element = visualizer.getElement(index);

        assert.ok(element);
        assert.equal(element.dataset.index, String(index));
        assert.equal(element.getAttribute("role"), "listitem");

        assert.equal(
            element.children[0].textContent,
            String((index + 1) * 10)
        );

        assert.equal(
            element.children[1].textContent,
            String(index)
        );
    }

    visualizer.destroy();
});


test("Visualizzazione dello stato vuoto", () => {

    const {
        visualizer
    } = createVisualizer();

    assert.equal(visualizer.elements.size, 0);

    assert.equal(
        visualizer.elementsContainer.children.length,
        1
    );

    assert.equal(
        visualizer.elementsContainer.children[0]
            .children[0].textContent,
        "L'array è vuoto."
    );

    visualizer.destroy();
});


test("Aggiornamento dopo una modifica dell'adapter", () => {

    const {
        visualizer,
        adapter
    } = createVisualizer([10, 20]);

    adapter.pushBack(30);

    visualizer.update();

    assert.equal(visualizer.elements.size, 3);
    assert.equal(
        visualizer.getElement(2).children[0].textContent,
        "30"
    );

    visualizer.destroy();
});


test("Recupero degli elementi tramite indice", () => {

    const {
        visualizer
    } = createVisualizer([5, 15]);

    assert.ok(visualizer.getElement(0));
    assert.ok(visualizer.getElement(1));
    assert.equal(visualizer.getElement(2), null);

    visualizer.destroy();
});


test("Aggiornamento dello stato vuoto dopo la rimozione dell'ultimo elemento", () => {

    const {
        visualizer,
        adapter
    } = createVisualizer([42]);

    adapter.removeAt(0);

    visualizer.update();

    assert.equal(visualizer.elements.size, 0);
    assert.equal(visualizer.elementsContainer.children.length, 1);

    visualizer.destroy();
});


/* ============================================
   HIGHLIGHT
   ============================================ */

test("Evidenziazione di un elemento", async () => {

    const {
        visualizer,
        animationManager
    } = createVisualizer([10, 20]);

    await visualizer.highlight(1, 200);

    const element = visualizer.getElement(1);

    assert.ok(
        element.classList.contains("element-highlighted")
    );

    assert.equal(
        element.scrolledIntoView,
        true
    );

    assert.deepEqual(
        animationManager.calls[0],
        {
            type: "highlight",
            duration: 200
        }
    );

    visualizer.destroy();
});


test("Rifiuto di un indice non valido durante l'evidenziazione", async () => {

    const {
        visualizer
    } = createVisualizer([10]);

    await assert.rejects(
        visualizer.highlight(5),
        RangeError
    );

    visualizer.destroy();
});


/* ============================================
   INSERTION
   ============================================ */

test("Animazione di inserimento", async () => {

    const {
        visualizer,
        adapter,
        animationManager
    } = createVisualizer([10, 20]);

    adapter.pushBack(30);

    await visualizer.animateInsert(2, 150);

    const element = visualizer.getElement(2);

    assert.ok(element);

    assert.ok(
        element.classList.contains("element-entering")
    );

    assert.deepEqual(
        animationManager.calls[0],
        {
            type: "insert",
            duration: 150
        }
    );

    visualizer.destroy();
});


test("Rifiuto di un indice di inserimento non valido", async () => {

    const {
        visualizer
    } = createVisualizer([10]);

    await assert.rejects(
        visualizer.animateInsert(5),
        RangeError
    );

    visualizer.destroy();
});


/* ============================================
   REMOVAL
   ============================================ */

test("Animazione di rimozione", async () => {

    const {
        visualizer,
        animationManager
    } = createVisualizer([10, 20]);

    await visualizer.animateRemove(1, 250);

    const element = visualizer.getElement(1);

    assert.ok(
        element.classList.contains("element-removing")
    );

    assert.deepEqual(
        animationManager.calls[0],
        {
            type: "remove",
            duration: 250
        }
    );

    visualizer.destroy();
});


test("Rifiuto di un indice di rimozione non valido", async () => {

    const {
        visualizer
    } = createVisualizer([10]);

    await assert.rejects(
        visualizer.animateRemove(5),
        RangeError
    );

    visualizer.destroy();
});


/* ============================================
   CLEAR AND DESTROY
   ============================================ */

test("Pulizia della visualizzazione", () => {

    const {
        visualizer
    } = createVisualizer([10, 20, 30]);

    visualizer.clear();

    assert.equal(visualizer.elements.size, 0);
    assert.equal(visualizer.elementsContainer.children.length, 1);

    assert.equal(
        visualizer.elementsContainer.children[0]
            .children[0].textContent,
        "L'array è vuoto."
    );

    visualizer.destroy();
});


test("Distruzione e rimozione degli elementi dal container", () => {

    const {
        visualizer,
        container
    } = createVisualizer([10, 20]);

    visualizer.destroy();

    assert.equal(visualizer.destroyed, true);
    assert.equal(container.children.length, 0);
    assert.equal(visualizer.root, null);
    assert.equal(visualizer.container, null);
});


test("Distruzione ripetuta", () => {

    const {
        visualizer
    } = createVisualizer();

    visualizer.destroy();
    visualizer.destroy();

    assert.equal(visualizer.destroyed, true);
});


test("Rifiuto delle operazioni dopo la distruzione", () => {

    const {
        visualizer
    } = createVisualizer([10]);

    visualizer.destroy();

    assert.throws(
        () => visualizer.render(),
        Error
    );

    assert.throws(
        () => visualizer.update(),
        Error
    );

    assert.throws(
        () => visualizer.clear(),
        Error
    );

    assert.throws(
        () => visualizer.getElement(0),
        Error
    );

    assert.rejects(
        visualizer.highlight(0),
        Error
    );
});


