const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

class Scratch3AdvancedInput {
    constructor (runtime) {
        this.runtime = runtime;
        this._onMouseMove = this._onMouseMove.bind(this);
        this._onMouseWheel = this._onMouseWheel.bind(this);
        runtime.on('CUBIX_MOUSE_MOVE', this._onMouseMove);
        runtime.on('CUBIX_MOUSE_WHEEL', this._onMouseWheel);
    }

    _onMouseMove () {
        this.runtime.startHats('advancedinput_whenMouseMoves');
    }

    _onMouseWheel () {
        this.runtime.startHats('advancedinput_whenMouseWheel');
    }

    getInfo () {
        return {
            id: 'advancedinput',
            name: 'Advanced Input',
            color1: '#5367D5',
            color2: '#4053B8',
            color3: '#304298',
            blocks: [
                {opcode: 'mouseDeltaX', blockType: BlockType.REPORTER, text: 'mouse movement delta x'},
                {opcode: 'mouseDeltaY', blockType: BlockType.REPORTER, text: 'mouse movement delta y'},
                {opcode: 'mouseWheelX', blockType: BlockType.REPORTER, text: 'mouse wheel delta x'},
                {opcode: 'mouseWheelY', blockType: BlockType.REPORTER, text: 'mouse wheel delta y'},
                {
                    opcode: 'mouseWheelDirection',
                    blockType: BlockType.REPORTER,
                    text: 'mouse wheel direction',
                    disableMonitor: true
                },
                {
                    opcode: 'mouseButtonDown',
                    blockType: BlockType.BOOLEAN,
                    text: 'mouse button is down?'
                },
                {
                    opcode: 'mouseMoved',
                    blockType: BlockType.BOOLEAN,
                    text: 'mouse moved?'
                },
                {opcode: 'whenMouseMoves', blockType: BlockType.HAT, text: 'when mouse moves', isEdgeActivated: false},
                {opcode: 'whenMouseWheel', blockType: BlockType.HAT, text: 'when mouse wheel scrolls', isEdgeActivated: false}
            ]
        };
    }

    mouseDeltaX () {
        return this.runtime.ioDevices.mouse._deltaX || 0;
    }

    mouseDeltaY () {
        return this.runtime.ioDevices.mouse._deltaY || 0;
    }

    mouseWheelX () {
        return this.runtime.ioDevices.mouseWheel._deltaX || 0;
    }

    mouseWheelY () {
        return this.runtime.ioDevices.mouseWheel._deltaY || 0;
    }

    mouseWheelDirection () {
        return this.runtime.ioDevices.mouseWheel._direction || 'none';
    }

    mouseButtonDown () {
        return this.runtime.ioDevices.mouse.getIsDown();
    }

    mouseMoved () {
        const mouse = this.runtime.ioDevices.mouse;
        return Boolean(mouse._deltaX || mouse._deltaY);
    }
}

module.exports = Scratch3AdvancedInput;
