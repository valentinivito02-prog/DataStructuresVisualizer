
/* ============================================
   DATA STRUCTURES VISUALIZER
   ANIMATION MANAGER
   ============================================ */


/* ============================================
   ANIMATION CANCELLATION ERROR
   ============================================ */

export class AnimationCancelledError extends Error {

    constructor(message = "L'animazione è stata annullata.") {

        super(message);

        this.name = "AnimationCancelledError";
    }

}


/* ============================================
   ANIMATION MANAGER
   ============================================ */

export class AnimationManager {

    constructor({
        speed = 1,
        defaultDuration = 300
    } = {}) {

        this.validateSpeed(speed);
        this.validateDuration(defaultDuration);

        this.speed = speed;

        this.defaultDuration = defaultDuration;

        this.activeAnimations = new Map();

        this.nextAnimationId = 1;

        this.destroyed = false;
    }


    /* ========================================
       VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "AnimationManager è stato distrutto."
            );
        }
    }


    validateSpeed(speed) {

        if (
            typeof speed !== "number" ||
            !Number.isFinite(speed) ||
            speed <= 0
        ) {
            throw new RangeError(
                "La velocità deve essere un numero positivo."
            );
        }
    }


    validateDuration(duration) {

        if (
            typeof duration !== "number" ||
            !Number.isFinite(duration) ||
            duration < 0
        ) {
            throw new RangeError(
                "La durata deve essere un numero positivo o zero."
            );
        }
    }


    validateCallback(callback) {

        if (typeof callback !== "function") {
            throw new TypeError(
                "L'animazione deve essere una funzione."
            );
        }
    }


    /* ========================================
       CONFIGURATION
       ======================================== */

    setSpeed(speed) {

        this.ensureAlive();

        this.validateSpeed(speed);

        this.speed = speed;
    }


    getSpeed() {

        this.ensureAlive();

        return this.speed;
    }


    setDefaultDuration(duration) {

        this.ensureAlive();

        this.validateDuration(duration);

        this.defaultDuration = duration;
    }


    getDefaultDuration() {

        this.ensureAlive();

        return this.defaultDuration;
    }


    getScaledDuration(duration = this.defaultDuration) {

        this.ensureAlive();

        this.validateDuration(duration);

        return duration / this.speed;
    }


    /* ========================================
       ANIMATION EXECUTION
       ======================================== */

    play(callback, duration = this.defaultDuration) {

        this.ensureAlive();

        this.validateCallback(callback);

        this.validateDuration(duration);

        const animationId = this.nextAnimationId++;

        const scaledDuration = this.getScaledDuration(duration);

        let resolvePromise;
        let rejectPromise;

        const promise = new Promise((resolve, reject) => {

            resolvePromise = resolve;

            rejectPromise = reject;
        });

        const animation = {

            id: animationId,

            cancelled: false,

            settled: false,

            timer: null,

            abortController: new AbortController(),

            resolve: resolvePromise,

            reject: rejectPromise

        };


        this.activeAnimations.set(
            animationId,
            animation
        );


        animation.timer = setTimeout(async () => {

            if (animation.cancelled) {
                return;
            }

            try {

                const result = await callback(
                    animation.abortController.signal
                );

                if (animation.cancelled) {
                    return;
                }

                this.finishAnimation(
                    animation,
                    true,
                    result
                );

            } catch (error) {

                if (animation.cancelled) {
                    return;
                }

                this.finishAnimation(
                    animation,
                    false,
                    error
                );
            }

        }, scaledDuration);


        // Expose the identifier needed by cancel().
        Object.defineProperty(promise, "animationId", {
            value: animationId,
            enumerable: true
        });

        return promise;
    }


    /* ========================================
       ANIMATION COMPLETION
       ======================================== */

    finishAnimation(animation, successful, result) {

        if (animation.settled) {
            return;
        }

        animation.settled = true;

        clearTimeout(animation.timer);

        this.activeAnimations.delete(animation.id);

        if (successful) {

            animation.resolve(result);

        } else {

            animation.reject(result);
        }
    }


    /* ========================================
       WAIT
       ======================================== */

    wait(duration = this.defaultDuration) {

        return this.play(
            () => undefined,
            duration
        );
    }


    /* ========================================
       HIGHLIGHT
       ======================================== */

    highlight(callback, duration = this.defaultDuration) {

        return this.play(
            callback,
            duration
        );
    }


    /* ========================================
       INSERTION
       ======================================== */

    insert(callback, duration = this.defaultDuration) {

        return this.play(
            callback,
            duration
        );
    }


    /* ========================================
       REMOVAL
       ======================================== */

    remove(callback, duration = this.defaultDuration) {

        return this.play(
            callback,
            duration
        );
    }


    /* ========================================
       CANCELLATION
       ======================================== */

    cancel(animationId) {

        this.ensureAlive();

        const animation =
            this.activeAnimations.get(animationId);

        if (!animation) {
            return false;
        }

        animation.cancelled = true;

        animation.abortController.abort();

        this.finishAnimation(
            animation,
            false,
            new AnimationCancelledError()
        );

        return true;
    }


    cancelAll() {

        this.ensureAlive();

        const animationIds = [
            ...this.activeAnimations.keys()
        ];

        for (const animationId of animationIds) {

            this.cancel(animationId);
        }
    }


    /* ========================================
       STATE
       ======================================== */

    getActiveAnimationCount() {

        this.ensureAlive();

        return this.activeAnimations.size;
    }


    isAnimating() {

        this.ensureAlive();

        return this.activeAnimations.size > 0;
    }


    /* ========================================
       RESOURCE MANAGEMENT
       ======================================== */

    destroy() {

        if (this.destroyed) {
            return;
        }

        this.cancelAll();

        this.destroyed = true;
    }

}
