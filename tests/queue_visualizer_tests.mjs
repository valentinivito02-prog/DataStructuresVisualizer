
import test from "node:test";
import assert from "node:assert/strict";

import { QueueVisualizer } from "../web/js/visualizers/queue-visualizer.js";


/* ============================================
   FAKE DOM
   ============================================ */

class FakeClassList {

    constructor(element) {
        this.element = element;
        this.classes = new Set();
    }

    add(...classes) {
        classes.forEach(value => this.classes.add(value));
    }

    remove(...classes) {
        classes.forEach(value => this.classes.delete(value));
    }

    contains(className) {
        return this.classes.has(className);
    }

    toggle(className, force) {

        if (force === true) {
            this.add(className);
            return true;
        }

        if (force === false) {
            this.remove(className);
            return false;
        }

        if (this.contains(className)) {
            this.remove(className);
            return false;
        }

        this.add(className);
        return true;
    }
}


class FakeElement {

    constructor(tagName) {

        this.tagName = tagName.toUpperCase();

        this.children = [];

        this.parentElement = null;

        this.attributes = {};

        this.dataset = {};

        this.classList = new FakeClassList(this);

        this._className = "";
        this._textContent = "";
    }


    set className(value) {

        this._className = value;

        this.classList.classes.clear();

        value.split(/\s+/)
            .filter(Boolean)
            .forEach(className => {
                this.classList.add(className);
            });
    }


    get className() {
        return this._className;
    }


    set textContent(value) {

        this._textContent = String(value);

        this.children.forEach(child => {
            child.parentElement = null;
        });

        this.children = [];
    }


    get textContent() {

        if (this.children.length === 0) {
            return this._textContent;
        }

        return this._textContent +
            this.children.map(child => child.textContent).join("");
    }


    appendChild(child) {

        if (child.nodeType === 11) {

            [...child.children].forEach(element => {
                this.appendChild(element);
            });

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

        elements.forEach(element => {
            this.appendChild(element);
        });
    }


    replaceChildren(...elements) {

        this.children.forEach(child => {
            child.parentElement = null;
        });

        this.children = [];

        this._textContent = "";

        elements.forEach(element => {
            this.appendChild(element);
        });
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
}


class FakeDocumentFragment extends FakeElement {

    constructor() {
        super("#document-fragment");
        this.nodeType = 11;
    }
}


globalThis.document = {

    createElement(tagName) {
        return new FakeElement(tagName);
    },

    createDocumentFragment() {
        return new FakeDocumentFragment();
    }
};


/* ============================================
   TEST HELPERS
   ============================================ */

function createContainer() {
    return new FakeElement("div");
}


function createAdapter(initialValues = []) {

    const values = [...initialValues];

    return {

        size() {
            return values.length;
        },

        isEmpty() {
            return values.length === 0;
        },

        toArray() {
            return [...values];
        },

        enqueue(value) {
            values.push(value);
        },

        dequeue() {
            return values.shift();
        }
    };
}


function createAnimationManager() {

    const calls = [];

    function execute(type, callback, duration) {

        calls.push({
            type,
            duration
        });

        callback();

        return Promise.resolve();
    }

    return {

        calls,

        insert(callback, duration) {
            return execute("insert", callback, duration);
        },

        remove(callback, duration) {
            return execute("remove", callback, duration);
        },

        highlight(callback, duration) {
            return execute("highlight", callback, duration);
        }
    };
}


function createVisualizer(values = []) {

    const container = createContainer();

    const adapter = createAdapter(values);

    const animationManager = createAnimationManager();

    const visualizer = new QueueVisualizer({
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
   CONSTRUCTION
   ============================================ */

test("Costruzione con dipendenze valide", () => {

    const { visualizer } = createVisualizer();

    assert.ok(visualizer);
    assert.equal(visualizer.destroyed, false);
});


test("Rifiuto di un container non valido", () => {

    assert.throws(
        () => new QueueVisualizer({
            container: null,
            adapter: createAdapter(),
            animationManager: createAnimationManager()
        }),
        TypeError
    );
});


test("Rifiuto di un adapter non valido", () => {

    assert.throws(
        () => new QueueVisualizer({
            container: createContainer(),
            adapter: null,
            animationManager: createAnimationManager()
        }),
        TypeError
    );
});


test("Rifiuto di un adapter privo dei metodi richiesti", () => {

    assert.throws(
        () => new QueueVisualizer({
            container: createContainer(),
            adapter: {
                size() {}
            },
            animationManager: createAnimationManager()
        }),
        TypeError
    );
});


test("Rifiuto di un AnimationManager non valido", () => {

    assert.throws(
        () => new QueueVisualizer({
            container: createContainer(),
            adapter: createAdapter(),
            animationManager: null
        }),
        TypeError
    );
});


/* ============================================
   DOM STRUCTURE
   ============================================ */

test("Creazione della struttura HTML della visualizzazione", () => {

    const { visualizer, container } = createVisualizer();

    assert.equal(container.children.length, 1);

    assert.ok(
        container.children[0].classList.contains("visualization")
    );

    assert.ok(
        container.children[0].classList.contains("queue-visualization")
    );

    assert.ok(visualizer.root);
    assert.ok(visualizer.canvas);
    assert.ok(visualizer.indicators);
    assert.ok(visualizer.frontIndicator);
    assert.ok(visualizer.rearIndicator);
    assert.ok(visualizer.elementsContainer);
});


test("Creazione del titolo e della descrizione", () => {

    const { visualizer } = createVisualizer();

    assert.equal(
        visualizer.root.children[0].children[0].textContent,
        "Coda"
    );

    assert.match(
        visualizer.root.children[0].children[1].textContent,
        /FIFO/
    );
});


test("Creazione dell'indicatore FRONT", () => {

    const { visualizer } = createVisualizer([10, 20]);

    assert.equal(
        visualizer.frontIndicator.textContent,
        "FRONT"
    );
});


test("Creazione dell'indicatore REAR", () => {

    const { visualizer } = createVisualizer([10, 20]);

    assert.equal(
        visualizer.rearIndicator.textContent,
        "REAR"
    );
});


test("Configurazione accessibile del contenitore degli elementi", () => {

    const { visualizer } = createVisualizer();

    assert.equal(
        visualizer.elementsContainer.getAttribute("role"),
        "list"
    );

    assert.equal(
        visualizer.elementsContainer.getAttribute("aria-label"),
        "Elementi della coda"
    );
});


/* ============================================
   RENDERING
   ============================================ */

test("Rendering degli elementi della Queue", () => {

    const { visualizer } = createVisualizer([10, 20, 30]);

    assert.equal(visualizer.elements.size, 3);

    assert.equal(
        visualizer.getElement(0).textContent,
        "10"
    );

    assert.equal(
        visualizer.getElement(1).textContent,
        "20"
    );

    assert.equal(
        visualizer.getElement(2).textContent,
        "30"
    );
});


test("Rendering degli indici degli elementi", () => {

    const { visualizer } = createVisualizer([10, 20, 30]);

    assert.equal(
        visualizer.getElement(0).dataset.index,
        "0"
    );

    assert.equal(
        visualizer.getElement(1).dataset.index,
        "1"
    );

    assert.equal(
        visualizer.getElement(2).dataset.index,
        "2"
    );
});


test("Rendering delle etichette accessibili", () => {

    const { visualizer } = createVisualizer([15, 25]);

    assert.equal(
        visualizer.getElement(0).getAttribute("role"),
        "listitem"
    );

    assert.equal(
        visualizer.getElement(0).getAttribute("aria-label"),
        "Elemento della coda 0: 15"
    );
});


test("Visualizzazione dello stato vuoto", () => {

    const { visualizer } = createVisualizer();

    assert.equal(visualizer.elements.size, 0);

    assert.equal(
        visualizer.elementsContainer.children.length,
        1
    );

    assert.equal(
        visualizer.elementsContainer.children[0]
            .classList.contains("visualization-empty"),
        true
    );

    assert.equal(
        visualizer.indicators.classList.contains("is-hidden"),
        true
    );
});


/* ============================================
   INDICATORS
   ============================================ */

test("FRONT punta al primo elemento", () => {

    const { visualizer } = createVisualizer([10, 20, 30]);

    assert.equal(
        visualizer.frontIndicator.dataset.index,
        "0"
    );
});


test("REAR punta all'ultimo elemento", () => {

    const { visualizer } = createVisualizer([10, 20, 30]);

    assert.equal(
        visualizer.rearIndicator.dataset.index,
        "2"
    );
});


test("Aggiornamento degli indicatori dopo un enqueue", () => {

    const { visualizer, adapter } = createVisualizer([10, 20]);

    adapter.enqueue(30);

    visualizer.update();

    assert.equal(
        visualizer.rearIndicator.dataset.index,
        "2"
    );
});


test("Aggiornamento degli indicatori dopo un dequeue", () => {

    const { visualizer, adapter } = createVisualizer([10, 20, 30]);

    adapter.dequeue();

    visualizer.update();

    assert.equal(
        visualizer.frontIndicator.dataset.index,
        "0"
    );

    assert.equal(
        visualizer.getFrontElement().textContent,
        "20"
    );

    assert.equal(
        visualizer.rearIndicator.dataset.index,
        "1"
    );
});


/* ============================================
   UPDATE
   ============================================ */

test("Aggiornamento dopo un'operazione enqueue", () => {

    const { visualizer, adapter } = createVisualizer([10]);

    adapter.enqueue(20);

    visualizer.update();

    assert.equal(visualizer.elements.size, 2);

    assert.equal(
        visualizer.getElement(1).textContent,
        "20"
    );
});


test("Aggiornamento dopo un'operazione dequeue", () => {

    const { visualizer, adapter } = createVisualizer([10, 20, 30]);

    adapter.dequeue();

    visualizer.update();

    assert.equal(visualizer.elements.size, 2);

    assert.equal(
        visualizer.getElement(0).textContent,
        "20"
    );
});


test("Aggiornamento dello stato vuoto dopo la rimozione dell'ultimo elemento", () => {

    const { visualizer, adapter } = createVisualizer([10]);

    adapter.dequeue();

    visualizer.update();

    assert.equal(visualizer.elements.size, 0);

    assert.equal(
        visualizer.indicators.classList.contains("is-hidden"),
        true
    );
});


/* ============================================
   ELEMENT ACCESS
   ============================================ */

test("Recupero di un elemento tramite indice", () => {

    const { visualizer } = createVisualizer([10, 20, 30]);

    assert.equal(
        visualizer.getElement(1).textContent,
        "20"
    );
});


test("Restituzione di null per un indice inesistente", () => {

    const { visualizer } = createVisualizer([10, 20]);

    assert.equal(visualizer.getElement(10), null);
});


test("Recupero dell'elemento FRONT", () => {

    const { visualizer } = createVisualizer([10, 20, 30]);

    assert.equal(
        visualizer.getFrontElement().textContent,
        "10"
    );
});


test("Recupero dell'elemento REAR", () => {

    const { visualizer } = createVisualizer([10, 20, 30]);

    assert.equal(
        visualizer.getRearElement().textContent,
        "30"
    );
});


test("Restituzione di null per FRONT e REAR su una Queue vuota", () => {

    const { visualizer } = createVisualizer();

    assert.equal(visualizer.getFrontElement(), null);
    assert.equal(visualizer.getRearElement(), null);
});


/* ============================================
   HIGHLIGHT
   ============================================ */

test("Evidenziazione dell'elemento FRONT", async () => {

    const {
        visualizer,
        animationManager
    } = createVisualizer([10, 20, 30]);

    await visualizer.highlightFront(500);

    assert.equal(
        visualizer.getFrontElement()
            .classList.contains("element-highlighted"),
        true
    );

    assert.deepEqual(animationManager.calls[0], {
        type: "highlight",
        duration: 500
    });
});


test("Rifiuto dell'evidenziazione di una Queue vuota", async () => {

    const { visualizer } = createVisualizer();

    await assert.rejects(
        visualizer.highlightFront(),
        RangeError
    );
});


/* ============================================
   ENQUEUE ANIMATION
   ============================================ */

test("Animazione di inserimento dell'elemento REAR", async () => {

    const {
        visualizer,
        adapter,
        animationManager
    } = createVisualizer([10]);

    adapter.enqueue(20);

    await visualizer.animateEnqueue(400);

    assert.equal(
        visualizer.getRearElement()
            .classList.contains("element-entering"),
        true
    );

    assert.deepEqual(animationManager.calls[0], {
        type: "insert",
        duration: 400
    });
});


test("Rifiuto dell'animazione enqueue su una Queue vuota", async () => {

    const { visualizer } = createVisualizer();

    await assert.rejects(
        visualizer.animateEnqueue(),
        Error
    );
});


/* ============================================
   DEQUEUE ANIMATION
   ============================================ */

test("Animazione di rimozione dell'elemento FRONT", async () => {

    const {
        visualizer,
        animationManager
    } = createVisualizer([10, 20, 30]);

    await visualizer.animateDequeue(600);

    assert.equal(
        visualizer.getFrontElement()
            .classList.contains("element-removing"),
        true
    );

    assert.deepEqual(animationManager.calls[0], {
        type: "remove",
        duration: 600
    });
});


test("Rifiuto dell'animazione dequeue su una Queue vuota", async () => {

    const { visualizer } = createVisualizer();

    await assert.rejects(
        visualizer.animateDequeue(),
        RangeError
    );
});


/* ============================================
   CLEAR
   ============================================ */

test("Pulizia della visualizzazione", () => {

    const { visualizer } = createVisualizer([10, 20, 30]);

    visualizer.clear();

    assert.equal(visualizer.elements.size, 0);

    assert.equal(
        visualizer.elementsContainer.children.length,
        1
    );

    assert.equal(
        visualizer.indicators.classList.contains("is-hidden"),
        true
    );
});


/* ============================================
   RESOURCE MANAGEMENT
   ============================================ */

test("Distruzione e rimozione degli elementi dal container", () => {

    const { visualizer, container } = createVisualizer([10, 20]);

    visualizer.destroy();

    assert.equal(visualizer.destroyed, true);

    assert.equal(container.children.length, 0);

    assert.equal(visualizer.root, null);
    assert.equal(visualizer.adapter, null);
});


test("Distruzione ripetuta", () => {

    const { visualizer } = createVisualizer([10]);

    visualizer.destroy();

    assert.doesNotThrow(() => {
        visualizer.destroy();
    });
});


test("Rifiuto delle operazioni dopo la distruzione", () => {

    const { visualizer } = createVisualizer([10]);

    visualizer.destroy();

    assert.throws(
        () => visualizer.render(),
        /distrutto/
    );

    assert.throws(
        () => visualizer.update(),
        /distrutto/
    );

    assert.throws(
        () => visualizer.getElement(0),
        /distrutto/
    );

    assert.throws(
        () => visualizer.getFrontElement(),
        /distrutto/
    );

    assert.throws(
        () => visualizer.getRearElement(),
        /distrutto/
    );

    assert.throws(
        () => visualizer.clear(),
        /distrutto/
    );
});

