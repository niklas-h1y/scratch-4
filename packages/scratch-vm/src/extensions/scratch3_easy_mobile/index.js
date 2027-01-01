const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

class Scratch3EasyMobile {
    constructor (runtime) {
        this.runtime = runtime;
        this.controls = [];
        this.visible = false;
        this.states = Object.create(null);
        this.joysticks = Object.create(null);
        this.runtime.on('CUBIX_EASY_MOBILE_PRESS', this._press.bind(this));
        this.runtime.on('CUBIX_EASY_MOBILE_RELEASE', this._release.bind(this));
        this.runtime.on('CUBIX_EASY_MOBILE_JOYSTICK', this._joystick.bind(this));
    }

    getInfo () {
        return {
            id: 'easymobile',
            name: 'Easy Mobile',
            color1: '#16A6A1',
            color2: '#118783',
            color3: '#086B68',
            blocks: [
                {opcode: 'addButton', blockType: BlockType.COMMAND, text: 'add button [NAME] labeled [LABEL] key [KEY] at x [X] y [Y] size [SIZE] mode [MODE]', arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'A'},
                    LABEL: {type: ArgumentType.STRING, defaultValue: 'A'},
                    KEY: {type: ArgumentType.STRING, defaultValue: 'space'},
                    X: {type: ArgumentType.NUMBER, defaultValue: 180},
                    Y: {type: ArgumentType.NUMBER, defaultValue: -120},
                    SIZE: {type: ArgumentType.NUMBER, defaultValue: 56},
                    MODE: {type: ArgumentType.STRING, menu: 'modeMenu', defaultValue: 'hold'}
                }},
                {opcode: 'addDpad', blockType: BlockType.COMMAND, text: 'add D-pad [NAME] at x [X] y [Y] size [SIZE]', arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'D-pad'},
                    X: {type: ArgumentType.NUMBER, defaultValue: -170},
                    Y: {type: ArgumentType.NUMBER, defaultValue: -105},
                    SIZE: {type: ArgumentType.NUMBER, defaultValue: 54}
                }},
                {opcode: 'addJoystick', blockType: BlockType.COMMAND, text: 'add joystick [NAME] at x [X] y [Y] size [SIZE]', arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'Joystick'},
                    X: {type: ArgumentType.NUMBER, defaultValue: -170},
                    Y: {type: ArgumentType.NUMBER, defaultValue: -105},
                    SIZE: {type: ArgumentType.NUMBER, defaultValue: 110}
                }},
                {opcode: 'showControls', blockType: BlockType.COMMAND, text: 'show mobile controls'},
                {opcode: 'hideControls', blockType: BlockType.COMMAND, text: 'hide mobile controls'},
                {opcode: 'buttonPressed', blockType: BlockType.BOOLEAN, text: 'mobile button [NAME] pressed?', arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'A'}
                }},
                {opcode: 'dpadPressed', blockType: BlockType.BOOLEAN, text: 'D-pad [NAME] [DIRECTION] pressed?', arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'D-pad'},
                    DIRECTION: {type: ArgumentType.STRING, menu: 'directionMenu', defaultValue: 'up'}
                }},
                {opcode: 'whenButtonPressed', blockType: BlockType.HAT, text: 'when mobile button [NAME] pressed', isEdgeActivated: false, arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'A'}
                }},
                {opcode: 'joystickX', blockType: BlockType.REPORTER, text: 'joystick [NAME] x', arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'Joystick'}
                }},
                {opcode: 'joystickY', blockType: BlockType.REPORTER, text: 'joystick [NAME] y', arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'Joystick'}
                }},
                {opcode: 'joystickStrength', blockType: BlockType.REPORTER, text: 'joystick [NAME] strength', arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'Joystick'}
                }},
                {opcode: 'joystickDirection', blockType: BlockType.REPORTER, text: 'joystick [NAME] direction', arguments: {
                    NAME: {type: ArgumentType.STRING, defaultValue: 'Joystick'}
                }}
            ],
            menus: {
                modeMenu: [{text: 'hold', value: 'hold'}, {text: 'click', value: 'click'}],
                directionMenu: [
                    {text: 'up', value: 'up'}, {text: 'down', value: 'down'},
                    {text: 'left', value: 'left'}, {text: 'right', value: 'right'}
                ]
            }
        };
    }

    _toKeyboardKey (key) {
        const normalized = Cast.toString(key).toLowerCase();
        const special = {'space': ' ', 'left arrow': 'ArrowLeft', 'right arrow': 'ArrowRight',
            'up arrow': 'ArrowUp', 'down arrow': 'ArrowDown', 'enter': 'Enter'};
        return special[normalized] || Cast.toString(key);
    }

    _publish () {
        this.runtime.emit('CUBIX_EASY_MOBILE_UPDATE', {controls: this.controls, visible: this.visible});
    }

    addButton (args) {
        const name = Cast.toString(args.NAME);
        this.controls = this.controls.filter(control => control.name !== name);
        this.controls.push({type: 'button', name, label: Cast.toString(args.LABEL),
            key: Cast.toString(args.KEY), x: Cast.toNumber(args.X), y: Cast.toNumber(args.Y),
            size: Math.max(28, Math.min(120, Cast.toNumber(args.SIZE))), mode: Cast.toString(args.MODE)});
        this._publish();
    }

    addDpad (args) {
        const name = Cast.toString(args.NAME);
        this.controls = this.controls.filter(control => control.name !== name);
        this.controls.push({type: 'dpad', name, x: Cast.toNumber(args.X), y: Cast.toNumber(args.Y),
            size: Math.max(36, Math.min(150, Cast.toNumber(args.SIZE)))});
        this._publish();
    }

    addJoystick (args) {
        const name = Cast.toString(args.NAME);
        this.controls = this.controls.filter(control => control.name !== name);
        this.controls.push({type: 'joystick', name, x: Cast.toNumber(args.X), y: Cast.toNumber(args.Y),
            size: Math.max(60, Math.min(180, Cast.toNumber(args.SIZE)))});
        this.joysticks[name] = {x: 0, y: 0, strength: 0, direction: 'center'};
        this._publish();
    }

    showControls () {
        this.visible = true;
        this._publish();
    }

    hideControls () {
        Object.keys(this.states).forEach(id => this._release(id));
        this.visible = false;
        this._publish();
    }

    _setKey (id, down) {
        const control = this.controls.find(item => item.name === id || item.id === id);
        if (!control || !control.key || !this.runtime.ioDevices.keyboard) return;
        this.runtime.ioDevices.keyboard.postData({key: control.key, isDown: down});
    }

    _press (id) {
        let control = this.controls.find(item => item.name === id || item.id === id);
        let key = control && control.key;
        if (!control) {
            const split = id.lastIndexOf(':');
            const parent = split > -1 && this.controls.find(item => item.type === 'dpad' && item.name === id.slice(0, split));
            const direction = split > -1 ? id.slice(split + 1) : '';
            if (!parent || !['up', 'down', 'left', 'right'].includes(direction)) return;
            control = parent;
            key = direction + ' arrow';
        }
        if (control.type === 'button' && control.mode === 'click') {
            this.runtime.ioDevices.keyboard.postData({key: this._toKeyboardKey(key), isDown: true});
            this.runtime.ioDevices.keyboard.postData({key: this._toKeyboardKey(key), isDown: false});
        } else if (key) {
            this.runtime.ioDevices.keyboard.postData({key, isDown: true});
        }
        this.states[id] = true;
        this.runtime.startHats('easymobile_whenButtonPressed', {NAME: id});
    }

    _release (id) {
        const control = this.controls.find(item => item.name === id || item.id === id);
        let key = control && control.key;
        if (!control) {
            const split = id.lastIndexOf(':');
            const parent = split > -1 && this.controls.find(item => item.type === 'dpad' && item.name === id.slice(0, split));
            const direction = split > -1 ? id.slice(split + 1) : '';
            if (parent && ['up', 'down', 'left', 'right'].includes(direction)) key = direction + ' arrow';
        }
        if (key) this.runtime.ioDevices.keyboard.postData({key, isDown: false});
        this.states[id] = false;
    }

    _joystick (name, x, y) {
        const strength = Math.min(1, Math.sqrt(x * x + y * y));
        let direction = 'center';
        if (strength > 0.12) {
            const angle = Math.atan2(-y, x) * 180 / Math.PI;
            direction = angle >= -45 && angle < 45 ? 'right' :
                angle >= 45 && angle < 135 ? 'up' :
                angle >= -135 && angle < -45 ? 'down' : 'left';
        }
        this.joysticks[name] = {x, y, strength, direction};
    }

    buttonPressed (args) {
        return Boolean(this.states[Cast.toString(args.NAME)]);
    }

    dpadPressed (args) {
        const id = Cast.toString(args.NAME) + ':' + Cast.toString(args.DIRECTION);
        return Boolean(this.states[id]);
    }

    joystickX (args) {
        return (this.joysticks[Cast.toString(args.NAME)] || {}).x || 0;
    }

    joystickY (args) {
        return (this.joysticks[Cast.toString(args.NAME)] || {}).y || 0;
    }

    joystickStrength (args) {
        return (this.joysticks[Cast.toString(args.NAME)] || {}).strength || 0;
    }

    joystickDirection (args) {
        return (this.joysticks[Cast.toString(args.NAME)] || {}).direction || 'center';
    }
}

module.exports = Scratch3EasyMobile;
