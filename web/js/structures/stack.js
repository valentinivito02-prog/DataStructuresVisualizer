
/* ============================================
   DATA STRUCTURES VISUALIZER
   STACK ADAPTER
   ============================================ */

const MIN_INT = -2147483648;
const MAX_INT = 2147483647;


/* ============================================
   STACK ADAPTER
   ============================================ */

export class StackAdapter {

    constructor(wasmModule) {

        if (!wasmModule) {
            throw new Error(
                "Il modulo WebAssembly non è stato fornito."
            );
        }

        if (typeof wasmModule.Stack !== "function") {
            throw new Error(
                "Stack non è disponibile nel modulo WebAssembly."
            );
        }

        this.instance = new wasmModule.Stack();

        this.destroyed = false;
    }


    /* ========================================
       INTERNAL VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed || !this.instance) {
            throw new Error(
                "L'istanza Stack è stata distrutta."
            );
        }
    }


    validateValue(value) {

        if (
            !Number.isInteger(value) ||
            value < MIN_INT ||
            value > MAX_INT
        ) {
            throw new TypeError(
                "Il valore deve essere un intero a 32 bit."
            );
        }
    }


    /* ========================================
       MAIN OPERATIONS
       ======================================== */

    push(value) {

        this.ensureAlive();
        this.validateValue(value);

        this.instance.push(value);
    }


    pop() {

        this.ensureAlive();

        if (this.isEmpty()) {
            throw new RangeError(
                "Impossibile rimuovere elementi da uno Stack vuoto."
            );
        }

        this.instance.pop();
    }


    top() {

        this.ensureAlive();

        if (this.isEmpty()) {
            throw new RangeError(
                "Impossibile accedere alla cima di uno Stack vuoto."
            );
        }

        return this.instance.top();
    }


    /* ========================================
       INFORMATION OPERATIONS
       ======================================== */

    size() {

        this.ensureAlive();

        return this.instance.size();
    }


    isEmpty() {

        this.ensureAlive();

        return this.instance.isEmpty();
    }


    /* ========================================
       ARRAY CONVERSION
       ======================================== */

    toArray() {

        this.ensureAlive();

        return this.instance.toArray();
    }


    /* ========================================
       CLEAR
       ======================================== */

    clear() {

        this.ensureAlive();

        this.instance.clear();
    }


    /* ========================================
       RESOURCE MANAGEMENT
       ======================================== */

    destroy() {

        if (this.destroyed) {
            return;
        }

        if (this.instance) {
            this.instance.delete();
            this.instance = null;
        }

        this.destroyed = true;
    }

}
