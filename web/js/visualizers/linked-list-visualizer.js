/* ============================================
   DATA STRUCTURES VISUALIZER
   LINKED LIST VISUALIZER
   ============================================ */

export class LinkedListVisualizer {

    constructor({
        container,
        adapter,
        animationManager
    } = {}) {

        this.validateContainer(container);
        this.validateAdapter(adapter);
        this.validateAnimationManager(animationManager);

        this.container = container;
        this.adapter = adapter;
        this.animationManager = animationManager;

        this.destroyed = false;

        this.elements = new Map();

        this.createVisualization();

        this.render();
    }


    /* ========================================
       VALIDAZIONE
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "LinkedListVisualizer è stato distrutto."
            );
        }
    }


    validateContainer(container) {

        if (
            !container ||
            typeof container.appendChild !== "function" ||
            typeof container.replaceChildren !== "function"
        ) {
            throw new TypeError(
                "È necessario fornire un contenitore DOM valido."
            );
        }
    }


    validateAdapter(adapter) {

        const requiredMethods = [
            "size",
            "get",
            "toArray"
        ];

        if (!adapter) {
            throw new TypeError(
                "È necessario fornire un LinkedListAdapter."
            );
        }

        for (const method of requiredMethods) {

            if (typeof adapter[method] !== "function") {
                throw new TypeError(
                    `Il LinkedListAdapter deve implementare ${method}().`
                );
            }
        }
    }


    validateAnimationManager(animationManager) {

        if (
            !animationManager ||
            typeof animationManager.insert !== "function" ||
            typeof animationManager.remove !== "function" ||
            typeof animationManager.highlight !== "function"
        ) {
            throw new TypeError(
                "È necessario fornire un AnimationManager valido."
            );
        }
    }


    validateIndex(index) {

        if (
            !Number.isSafeInteger(index) ||
            index < 0 ||
            index >= this.adapter.size()
        ) {
            throw new RangeError(
                "Indice della lista non valido."
            );
        }
    }


    /* ========================================
       CREAZIONE DOM
       ======================================== */

    createElement(tag, className, text = "") {

        const element = document.createElement(tag);

        element.className = className;

        element.textContent = text;

        return element;
    }


    createVisualization() {

        const root = this.createElement(
            "div",
            "visualization linked-list-visualization"
        );

        const header = this.createElement(
            "div",
            "visualization-header"
        );

        const title = this.createElement(
            "h2",
            "visualization-title",
            "Lista concatenata"
        );

        const description = this.createElement(
            "p",
            "visualization-description",
            "Una sequenza di nodi collegati tra loro tramite puntatori."
        );

        header.append(
            title,
            description
        );

        const canvas = this.createElement(
            "div",
            "visualization-canvas"
        );

        const elementsContainer = this.createElement(
            "div",
            "visualization-elements linked-list-elements"
        );

        elementsContainer.setAttribute(
            "role",
            "list"
        );

        elementsContainer.setAttribute(
            "aria-label",
            "Nodi della lista concatenata"
        );

        canvas.appendChild(elementsContainer);

        root.append(
            header,
            canvas
        );

        this.container.replaceChildren(root);

        this.root = root;

        this.elementsContainer = elementsContainer;
    }


    /* ========================================
       CREAZIONE NODI
       ======================================== */

    createNode(value, index) {

        const node = this.createElement(
            "div",
            "list-node"
        );

        node.dataset.index = String(index);

        node.setAttribute(
            "role",
            "listitem"
        );

        const indexLabel = this.createElement(
            "span",
            "list-node-index",
            String(index)
        );

        const valueElement = this.createElement(
            "div",
            "list-node-value",
            String(value)
        );

        const pointer = this.createElement(
            "span",
            "list-node-pointer",
            "NEXT"
        );

        node.append(
            indexLabel,
            valueElement,
            pointer
        );

        return node;
    }


    /* ========================================
       CREAZIONE COLLEGAMENTI
       ======================================== */

    createConnector() {

        const connector = this.createElement(
            "div",
            "list-connector"
        );

        connector.setAttribute(
            "aria-hidden",
            "true"
        );

        const arrow = this.createElement(
            "span",
            "list-connector-arrow",
            "→"
        );

        connector.appendChild(arrow);

        return connector;
    }


    /* ========================================
       PUNTATORE NULLO
       ======================================== */

    createNullPointer() {

        const nullPointer = this.createElement(
            "div",
            "list-null",
            "NULL"
        );

        nullPointer.setAttribute(
            "aria-label",
            "Fine della lista concatenata"
        );

        return nullPointer;
    }


    /* ========================================
       STATO VUOTO
       ======================================== */

    renderEmptyState() {

        const emptyState = this.createElement(
            "div",
            "visualization-empty"
        );

        const message = this.createElement(
            "p",
            "visualization-empty-message",
            "La lista concatenata è vuota."
        );

        emptyState.appendChild(message);

        this.elementsContainer.appendChild(emptyState);
    }


    /* ========================================
       RENDERING
       ======================================== */

    render() {

        this.ensureAlive();

        const values = this.adapter.toArray();

        this.elements.clear();

        this.elementsContainer.replaceChildren();

        if (values.length === 0) {

            this.renderEmptyState();

            return;
        }

        const fragment = document.createDocumentFragment();

        values.forEach((value, index) => {

            const node = this.createNode(
                value,
                index
            );

            this.elements.set(index, node);

            fragment.appendChild(node);

            if (index < values.length - 1) {

                const connector = this.createConnector();

                fragment.appendChild(connector);
            }
        });

        fragment.appendChild(
            this.createNullPointer()
        );

        this.elementsContainer.appendChild(fragment);
    }


    /* ========================================
       AGGIORNAMENTO
       ======================================== */

    update() {

        this.ensureAlive();

        this.render();
    }


    /* ========================================
       ACCESSO AGLI ELEMENTI
       ======================================== */

    getElement(index) {

        this.ensureAlive();

        return this.elements.get(index) || null;
    }


    /* ========================================
       EVIDENZIAZIONE
       ======================================== */

    async highlight(index, duration) {

        this.ensureAlive();

        this.validateIndex(index);

        const node = this.getElement(index);

        return this.animationManager.highlight(
            () => {

                node.classList.add(
                    "element-highlighted"
                );

                node.scrollIntoView?.({
                    behavior: "smooth",
                    block: "nearest",
                    inline: "nearest"
                });
            },
            duration
        );
    }


    /* ========================================
       ANIMAZIONE DI INSERIMENTO
       ======================================== */

    async animateInsert(index, duration) {

        this.ensureAlive();

        if (
            !Number.isSafeInteger(index) ||
            index < 0 ||
            index >= this.adapter.size()
        ) {
            throw new RangeError(
                "Indice di inserimento non valido."
            );
        }

        this.render();

        const node = this.getElement(index);

        if (!node) {
            return;
        }

        return this.animationManager.insert(
            () => {

                node.classList.add(
                    "element-entering"
                );
            },
            duration
        );
    }


    /* ========================================
       ANIMAZIONE DI RIMOZIONE
       ======================================== */

    async animateRemove(index, duration) {

        this.ensureAlive();

        this.validateIndex(index);

        const node = this.getElement(index);

        return this.animationManager.remove(
            () => {

                node.classList.add(
                    "element-removing"
                );
            },
            duration
        );
    }


    /* ========================================
       PULIZIA DELLA VISUALIZZAZIONE
       ======================================== */

    clear() {

        this.ensureAlive();

        this.elements.clear();

        this.elementsContainer.replaceChildren();

        this.renderEmptyState();
    }


    /* ========================================
       GESTIONE DELLE RISORSE
       ======================================== */

    destroy() {

        if (this.destroyed) {
            return;
        }

        this.elements.clear();

        if (this.root?.parentElement === this.container) {
            this.container.replaceChildren();
        }

        this.root = null;

        this.elementsContainer = null;

        this.container = null;

        this.adapter = null;

        this.animationManager = null;

        this.destroyed = true;
    }

}