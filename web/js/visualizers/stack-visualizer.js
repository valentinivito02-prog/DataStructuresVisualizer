/* ============================================
   DATA STRUCTURES VISUALIZER
   STACK VISUALIZER
   ============================================ */

export class StackVisualizer {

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
                "StackVisualizer è stato distrutto."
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
                "È necessario fornire uno StackAdapter."
            );
        }

        for (const method of requiredMethods) {

            if (typeof adapter[method] !== "function") {
                throw new TypeError(
                    `Lo StackAdapter deve implementare ${method}().`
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
            "visualization stack-visualization"
        );

        const header = this.createElement(
            "div",
            "visualization-header"
        );

        const title = this.createElement(
            "h2",
            "visualization-title",
            "Pila"
        );

        const description = this.createElement(
            "p",
            "visualization-description",
            "Una collezione di elementi che segue il principio LIFO."
        );

        header.append(
            title,
            description
        );

        const canvas = this.createElement(
            "div",
            "visualization-canvas"
        );

        const topIndicator = this.createElement(
            "div",
            "stack-top-indicator",
            "TOP"
        );

        const elementsContainer = this.createElement(
            "div",
            "visualization-elements stack-elements"
        );

        elementsContainer.setAttribute(
            "role",
            "list"
        );

        elementsContainer.setAttribute(
            "aria-label",
            "Elementi della pila"
        );

        canvas.append(
            topIndicator,
            elementsContainer
        );

        root.append(
            header,
            canvas
        );

        this.container.replaceChildren(root);

        this.root = root;
        this.canvas = canvas;
        this.topIndicator = topIndicator;
        this.elementsContainer = elementsContainer;
    }


    /* ========================================
       CREAZIONE ELEMENTI
       ======================================== */

    createStackElement(value, index) {

        const element = this.createElement(
            "div",
            "stack-element",
            String(value)
        );

        element.dataset.index = String(index);

        element.setAttribute(
            "role",
            "listitem"
        );

        element.setAttribute(
            "aria-label",
            `Elemento della pila ${index}: ${value}`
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
            "La pila è vuota."
        );

        emptyState.appendChild(message);

        this.elementsContainer.appendChild(emptyState);

        this.topIndicator.classList.add("is-hidden");
    }


    /* ========================================
       RENDERING
       ======================================== */

    render() {

        this.ensureAlive();

        const values = this.adapter.toArray();

        this.elements.clear();

        this.elementsContainer.replaceChildren();

        this.topIndicator.classList.remove("is-hidden");

        if (values.length === 0) {

            this.renderEmptyState();

            return;
        }

        const fragment = document.createDocumentFragment();

        values.forEach((value, index) => {

            const element = this.createStackElement(
                value,
                index
            );

            this.elements.set(index, element);

            fragment.appendChild(element);
        });

        this.elementsContainer.appendChild(fragment);

        this.topIndicator.textContent = "TOP";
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


    getTopElement() {

        this.ensureAlive();

        if (this.adapter.isEmpty()) {
            return null;
        }

        return this.getElement(
            this.adapter.size() - 1
        );
    }


    /* ========================================
       EVIDENZIAZIONE DEL TOP
       ======================================== */

    async highlightTop(duration) {

        this.ensureAlive();

        if (this.adapter.isEmpty()) {
            throw new RangeError(
                "Impossibile evidenziare un elemento di uno Stack vuoto."
            );
        }

        const element = this.getTopElement();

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
       ANIMAZIONE DI PUSH
       ======================================== */

    async animatePush(duration) {

        this.ensureAlive();

        if (this.adapter.isEmpty()) {
            throw new Error(
                "Non è presente alcun elemento da animare."
            );
        }

        this.render();

        const element = this.getTopElement();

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
       ANIMAZIONE DI POP
       ======================================== */

    async animatePop(duration) {

        this.ensureAlive();

        if (this.adapter.isEmpty()) {
            throw new RangeError(
                "Impossibile animare la rimozione di uno Stack vuoto."
            );
        }

        const element = this.getTopElement();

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
        this.topIndicator = null;
        this.elementsContainer = null;

        this.container = null;
        this.adapter = null;
        this.animationManager = null;

        this.destroyed = true;
    }

}