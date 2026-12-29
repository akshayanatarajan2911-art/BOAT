export function createControls() {
    const keys = new Set();
    const preventCodes = new Set([
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space'
    ]);

    function handleKeyDown(e) {
        if (preventCodes.has(e.code)) {
            e.preventDefault();
        }
        keys.add(e.code);
    }

    function handleKeyUp(e) {
        keys.delete(e.code);
    }

    function handleBlur() {
        keys.clear();
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return {
        isPressed(code) {
            return keys.has(code);
        },
        getInputState() {
            return {
                forward: keys.has('KeyW') || keys.has('ArrowUp'),
                backward: keys.has('KeyS') || keys.has('ArrowDown'),
                left: keys.has('KeyA') || keys.has('ArrowLeft'),
                right: keys.has('KeyD') || keys.has('ArrowRight'),
                sprint: keys.has('Space') || keys.has('ShiftLeft') || keys.has('ShiftRight')
            };
        },
        destroy() {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            window.removeEventListener('blur', handleBlur);
        }
    };
}
