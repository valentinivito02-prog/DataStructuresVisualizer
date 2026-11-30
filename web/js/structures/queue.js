
/* ============================================
   DATA STRUCTURES VISUALIZER
   QUEUE ADAPTER
   ============================================ */

const MIN_INT = -2147483648;
const MAX_INT = 2147483647;


/* ============================================
   QUEUE ADAPTER
   ============================================ */

export class QueueAdapter {

    constructor(wasmModule) {

        if (!wasmModule) {
            throw new Error(
                "Il modulo WebAssembly non è stato fornito."
            );
        }

        if (typeof wasmModule.Queue !== "function") {
            throw new Error(
                "Queue non è disponibile nel modulo WebAssembly."
            );
        }

        this.instance = new wasmModule.Queue();

        this.destroyed = false;
    }


    /* ========================================
       INTERNAL VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed || !this.instance) {
            throw new Error(
                "L'istanza Queue è stata distrutta."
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

    enqueue(value) {

        this.ensureAlive();
        this.validateValue(value);

        this.instance.enqueue(value);
    }


    dequeue() {

        this.ensureAlive();

        if (this.isEmpty()) {
            throw new RangeError(
                "Impossibile rimuovere elementi da una Queue vuota."
            );
        }

        this.instance.dequeue();
    }


    front() {

        this.ensureAlive();

        if (this.isEmpty()) {
            throw new RangeError(
                "Impossibile accedere al primo elemento di una Queue vuota."
            );
        }

        return this.instance.front();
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
