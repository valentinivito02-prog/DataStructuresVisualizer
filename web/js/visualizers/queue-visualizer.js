/* ============================================
   DATA STRUCTURES VISUALIZER
   QUEUE VISUALIZER
   ============================================ */

export class QueueVisualizer {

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
                "QueueVisualizer è stato distrutto."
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
            "isEmpty",
            "toArray"
        ];

        if (!adapter) {
            throw new TypeError(
                "È necessario fornire un QueueAdapter."
            );
        }

        for (const method of requiredMethods) {

            if (typeof adapter[method] !== "function") {
                throw new TypeError(
                    `Il QueueAdapter deve implementare ${method}().`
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
            "visualization queue-visualization"
        );

        const header = this.createElement(
            "div",
            "visualization-header"
        );

        const title = this.createElement(
            "h2",
            "visualization-title",
            "Coda"
        );

        const description = this.createElement(
            "p",
            "visualization-description",
            "Una collezione di elementi che segue il principio FIFO."
        );

        header.append(
            title,
            description
        );

        const canvas = this.createElement(
            "div",
            "visualization-canvas"
        );

        const indicators = this.createElement(
            "div",
            "queue-indicators"
        );

        const frontIndicator = this.createElement(
            "div",
            "queue-indicator queue-front-indicator",
            "FRONT"
        );

        const rearIndicator = this.createElement(
            "div",
            "queue-indicator queue-rear-indicator",
            "REAR"
        );

        indicators.append(
            frontIndicator,
            rearIndicator
        );

        const elementsContainer = this.createElement(
            "div",
            "visualization-elements queue-elements"
        );

        elementsContainer.setAttribute(
            "role",
            "list"
        );

        elementsContainer.setAttribute(
            "aria-label",
            "Elementi della coda"
        );

        canvas.append(
            indicators,
            elementsContainer
        );

        root.append(
            header,
            canvas
        );

        this.container.replaceChildren(root);

        this.root = root;
        this.canvas = canvas;
        this.indicators = indicators;
        this.frontIndicator = frontIndicator;
        this.rearIndicator = rearIndicator;
        this.elementsContainer = elementsContainer;
    }


    /* ========================================
       CREAZIONE ELEMENTI
       ======================================== */

    createQueueElement(value, index) {

        const element = this.createElement(
            "div",
            "queue-element",
            String(value)
        );

        element.dataset.index = String(index);

        element.setAttribute(
            "role",
            "listitem"
        );

        element.setAttribute(
            "aria-label",
            `Elemento della coda ${index}: ${value}`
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
            "La coda è vuota."
        );

        emptyState.appendChild(message);

        this.elementsContainer.appendChild(emptyState);

        this.indicators.classList.add("is-hidden");
    }


    /* ========================================
       RENDERING
       ======================================== */

    render() {

        this.ensureAlive();

        const values = this.adapter.toArray();

        this.elements.clear();

        this.elementsContainer.replaceChildren();

        this.indicators.classList.remove("is-hidden");

        if (values.length === 0) {

            this.renderEmptyState();

            return;
        }

        const fragment = document.createDocumentFragment();

        values.forEach((value, index) => {

            const element = this.createQueueElement(
                value,
                index
            );

            this.elements.set(index, element);

            fragment.appendChild(element);
        });

        this.elementsContainer.appendChild(fragment);

        this.updateIndicators(values.length);
    }


    /* ========================================
       INDICATORI
       ======================================== */

    updateIndicators(size) {

        this.ensureAlive();

        if (size === 0) {

            this.indicators.classList.add("is-hidden");

            return;
        }

        this.indicators.classList.remove("is-hidden");

        this.frontIndicator.textContent = "FRONT";

        this.rearIndicator.textContent = "REAR";

        this.frontIndicator.dataset.index = "0";

        this.rearIndicator.dataset.index = String(size - 1);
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


    getFrontElement() {

        this.ensureAlive();

        if (this.adapter.isEmpty()) {
            return null;
        }

        return this.getElement(0);
    }


    getRearElement() {

        this.ensureAlive();

        if (this.adapter.isEmpty()) {
            return null;
        }

        return this.getElement(
            this.adapter.size() - 1
        );
    }


    /* ========================================
       EVIDENZIAZIONE DEL FRONT
       ======================================== */

    async highlightFront(duration) {

        this.ensureAlive();

        if (this.adapter.isEmpty()) {
            throw new RangeError(
                "Impossibile evidenziare un elemento di una Queue vuota."
            );
        }

        const element = this.getFrontElement();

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
       ANIMAZIONE DI ENQUEUE
       ======================================== */

    async animateEnqueue(duration) {

        this.ensureAlive();

        if (this.adapter.isEmpty()) {
            throw new Error(
                "Non è presente alcun elemento da animare."
            );
        }

        this.render();

        const element = this.getRearElement();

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
       ANIMAZIONE DI DEQUEUE
       ======================================== */

    async animateDequeue(duration) {

        this.ensureAlive();

        if (this.adapter.isEmpty()) {
            throw new RangeError(
                "Impossibile animare la rimozione di una Queue vuota."
            );
        }

        const element = this.getFrontElement();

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
        this.canvas = null;
        this.indicators = null;
        this.frontIndicator = null;
        this.rearIndicator = null;
        this.elementsContainer = null;

        this.container = null;
        this.adapter = null;
        this.animationManager = null;

        this.destroyed = true;
    }

}