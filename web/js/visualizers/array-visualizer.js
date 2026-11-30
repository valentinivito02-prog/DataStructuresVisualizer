/* ============================================
   DATA STRUCTURES VISUALIZER
   ARRAY VISUALIZER
   ============================================ */

export class ArrayVisualizer {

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

        // Crea la struttura DOM prima del rendering.
        this.createVisualization();

        // Esegue il rendering iniziale dell'array.
        this.render();
    }


    /* ========================================
       VALIDAZIONE
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "ArrayVisualizer è stato distrutto."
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
                "È necessario fornire un DynamicArrayAdapter."
            );
        }

        for (const method of requiredMethods) {

            if (typeof adapter[method] !== "function") {
                throw new TypeError(
                    `Il DynamicArrayAdapter deve implementare ${method}().`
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
                "Indice dell'array non valido."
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
            "visualization array-visualization"
        );

        const header = this.createElement(
            "div",
            "visualization-header"
        );

        const title = this.createElement(
            "h2",
            "visualization-title",
            "Array dinamico"
        );

        const description = this.createElement(
            "p",
            "visualization-description",
            "Un array che può modificare dinamicamente la propria capacità."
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
            "visualization-elements array-elements"
        );

        elementsContainer.setAttribute(
            "role",
            "list"
        );

        elementsContainer.setAttribute(
            "aria-label",
            "Elementi dell'array dinamico"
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
       CREAZIONE ELEMENTI
       ======================================== */

    createArrayElement(value, index) {

        const element = this.createElement(
            "div",
            "array-element"
        );

        element.dataset.index = String(index);

        element.setAttribute(
            "role",
            "listitem"
        );

        const cell = this.createElement(
            "div",
            "array-cell",
            String(value)
        );

        const indexLabel = this.createElement(
            "span",
            "array-index",
            String(index)
        );

        element.append(
            cell,
            indexLabel
        );

        return element;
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
            "L'array è vuoto."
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

            const element = this.createArrayElement(
                value,
                index
            );

            this.elements.set(index, element);

            fragment.appendChild(element);
        });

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

        const element = this.getElement(index);

        return this.animationManager.highlight(
            () => {

                element.classList.add(
                    "element-highlighted"
                );

                element.scrollIntoView?.({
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

        const element = this.getElement(index);

        if (!element) {
            return;
        }

        return this.animationManager.insert(
            () => {

                element.classList.add(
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

        const element = this.getElement(index);

        return this.animationManager.remove(
            () => {

                element.classList.add(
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

        // Questo metodo pulisce soltanto la visualizzazione.
        // Il DynamicArray sottostante non viene modificato.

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