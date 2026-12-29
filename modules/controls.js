export function createControls() {
    const keys = new Set();

    function handleKeyDown(e) {
        keys.add(e.code);
    }

    function handleKeyUp(e) {
        keys.delete(e.code);
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return {
        isPressed(code) {
            return keys.has(code);
        },
        getInputState() {
            return {
                forward: keys.has('KeyW') || keys.has('ArrowUp'),
                backward: keys.has('KeyS') || keys.has('ArrowDown'),
                left: keys.has('KeyA') || keys.has('ArrowLeft'),
                right: keys.has('KeyD') || keys.has('ArrowRight')
            };
        },
        destroy() {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        }
    };
}
