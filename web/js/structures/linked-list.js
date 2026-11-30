
/* ============================================
   DATA STRUCTURES VISUALIZER
   LINKED LIST ADAPTER
   ============================================ */

const MIN_INT = -2147483648;
const MAX_INT = 2147483647;


/* ============================================
   LINKED LIST ADAPTER
   ============================================ */

export class LinkedListAdapter {

    constructor(wasmModule) {

        if (!wasmModule) {
            throw new Error(
                "Il modulo WebAssembly non è stato fornito."
            );
        }

        if (typeof wasmModule.LinkedList !== "function") {
            throw new Error(
                "LinkedList non è disponibile nel modulo WebAssembly."
            );
        }

        this.instance = new wasmModule.LinkedList();

        this.destroyed = false;
    }


    /* ========================================
       INTERNAL VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed || !this.instance) {
            throw new Error(
                "L'istanza LinkedList è stata distrutta."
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
       INSERTION OPERATIONS
       ======================================== */

    pushFront(value) {

        this.ensureAlive();
        this.validateValue(value);

        this.instance.pushFront(value);
    }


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


    /* ========================================
       REMOVAL OPERATIONS
       ======================================== */

    popFront() {

        this.ensureAlive();

        if (this.isEmpty()) {
            throw new RangeError(
                "Impossibile rimuovere elementi da una lista vuota."
            );
        }

        this.instance.popFront();
    }


    popBack() {

        this.ensureAlive();

        if (this.isEmpty()) {
            throw new RangeError(
                "Impossibile rimuovere elementi da una lista vuota."
            );
        }

        this.instance.popBack();
    }


    removeAt(index) {

        this.validateExistingIndex(index);

        this.instance.removeAt(index);
    }


    remove(value) {

        this.ensureAlive();
        this.validateValue(value);

        return this.instance.remove(value);
    }


    /* ========================================
       SEARCH OPERATIONS
       ======================================== */

    contains(value) {

        this.ensureAlive();
        this.validateValue(value);

        return this.instance.contains(value);
    }


    find(value) {

        this.ensureAlive();
        this.validateValue(value);

        return this.instance.find(value);
    }


    /* ========================================
       ACCESS OPERATIONS
       ======================================== */

    get(index) {

        this.validateExistingIndex(index);

        return this.instance.get(index);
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
