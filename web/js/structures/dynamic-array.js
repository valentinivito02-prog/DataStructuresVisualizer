
/* ============================================
   DATA STRUCTURES VISUALIZER
   DYNAMIC ARRAY ADAPTER
   ============================================ */

const MIN_INT = -2147483648;
const MAX_INT = 2147483647;


/* ============================================
   DYNAMIC ARRAY ADAPTER
   ============================================ */

export class DynamicArrayAdapter {

    constructor(wasmModule, initialCapacity = 4) {

        if (!wasmModule) {
            throw new Error(
                "Il modulo WebAssembly non è stato fornito."
            );
        }

        if (typeof wasmModule.DynamicArray !== "function") {
            throw new Error(
                "DynamicArray non è disponibile nel modulo WebAssembly."
            );
        }

        if (
            !Number.isSafeInteger(initialCapacity) ||
            initialCapacity < 1
        ) {
            throw new RangeError(
                "La capacità iniziale deve essere un intero positivo."
            );
        }

        this.instance = new wasmModule.DynamicArray(initialCapacity);

        this.destroyed = false;
    }


    /* ========================================
       INTERNAL VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed || !this.instance) {
            throw new Error(
                "L'istanza DynamicArray è stata distrutta."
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


    validateExistingIndex(index) {

        this.ensureAlive();

        if (
            !Number.isSafeInteger(index) ||
            index < 0 ||
            index >= this.instance.size()
        ) {
            throw new RangeError(
                `Indice non valido: ${index}.`
            );
        }
    }


    validateInsertionIndex(index) {

        this.ensureAlive();

        if (
            !Number.isSafeInteger(index) ||
            index < 0 ||
            index > this.instance.size()
        ) {
            throw new RangeError(
                `Indice di inserimento non valido: ${index}.`
            );
        }
    }


    /* ========================================
       MODIFICATION OPERATIONS
       ======================================== */

    pushBack(value) {

        this.ensureAlive();
        this.validateValue(value);

        this.instance.pushBack(value);
    }


    insert(index, value) {

        this.ensureAlive();
        this.validateInsertionIndex(index);
        this.validateValue(value);

        this.instance.insert(index, value);
    }


    removeAt(index) {

        this.validateExistingIndex(index);

        this.instance.removeAt(index);
    }


    /* ========================================
       ACCESS OPERATIONS
       ======================================== */

    get(index) {

        this.validateExistingIndex(index);

        return this.instance.get(index);
    }


    set(index, value) {

        this.validateExistingIndex(index);
        this.validateValue(value);

        this.instance.set(index, value);
    }


    /* ========================================
       INFORMATION OPERATIONS
       ======================================== */

    size() {

        this.ensureAlive();

        return this.instance.size();
    }


    capacity() {

        this.ensureAlive();

        return this.instance.capacity();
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
