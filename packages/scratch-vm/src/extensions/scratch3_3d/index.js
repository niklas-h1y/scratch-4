const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

class Scratch3Cubix3D {
    constructor (runtime) {
        this.runtime = runtime;
        this.objects = {};
        this.nextId = 1;
        this.camera = {yaw: -0.55, pitch: 0.35, zoom: 1};
    }

    _publish () {
        this.runtime.emit('CUBIX_3D_UPDATE', JSON.parse(JSON.stringify({
            objects: this.objects,
            camera: this.camera
        })));
    }

    getInfo () {
        return {
            id: 'cubix3d',
            name: 'Cubix 3D',
            color1: '#2878D0',
            color2: '#1C5FAE',
            color3: '#164A8A',
            blocks: [
                {opcode: 'createObject', blockType: BlockType.COMMAND, text: 'create 3D [TYPE] named [ID]', arguments: {
                    TYPE: {type: ArgumentType.STRING, menu: 'objectTypes', defaultValue: 'cube'},
                    ID: {type: ArgumentType.STRING, defaultValue: 'myObject'}
                }},
                {opcode: 'moveObject', blockType: BlockType.COMMAND, text: 'move [ID] by x [X] y [Y] z [Z]', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myObject'},
                    X: {type: ArgumentType.NUMBER, defaultValue: 0},
                    Y: {type: ArgumentType.NUMBER, defaultValue: 0},
                    Z: {type: ArgumentType.NUMBER, defaultValue: 10}
                }},
                {opcode: 'setPosition', blockType: BlockType.COMMAND, text: 'set [ID] position x [X] y [Y] z [Z]', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myObject'},
                    X: {type: ArgumentType.NUMBER, defaultValue: 0},
                    Y: {type: ArgumentType.NUMBER, defaultValue: 0},
                    Z: {type: ArgumentType.NUMBER, defaultValue: 0}
                }},
                {opcode: 'rotateObject', blockType: BlockType.COMMAND, text: 'rotate [ID] by x [X] y [Y] z [Z]', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myObject'},
                    X: {type: ArgumentType.NUMBER, defaultValue: 0},
                    Y: {type: ArgumentType.NUMBER, defaultValue: 15},
                    Z: {type: ArgumentType.NUMBER, defaultValue: 0}
                }},
                {opcode: 'setColor', blockType: BlockType.COMMAND, text: 'set [ID] color to [COLOR]', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myObject'},
                    COLOR: {type: ArgumentType.STRING, defaultValue: '#3984E8'}
                }},
                {opcode: 'setSize', blockType: BlockType.COMMAND, text: 'set [ID] size to [SIZE]', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myObject'},
                    SIZE: {type: ArgumentType.NUMBER, defaultValue: 50}
                }},
                {opcode: 'deleteObject', blockType: BlockType.COMMAND, text: 'delete 3D object [ID]', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myObject'}
                }},
                {opcode: 'clearScene', blockType: BlockType.COMMAND, text: 'clear 3D scene'},
                {opcode: 'setZoom', blockType: BlockType.COMMAND, text: 'set 3D camera zoom to [ZOOM] %', arguments: {
                    ZOOM: {type: ArgumentType.NUMBER, defaultValue: 100}
                }},
                {opcode: 'orbitCamera', blockType: BlockType.COMMAND, text: 'orbit 3D camera by horizontal [H] vertical [V]', arguments: {
                    H: {type: ArgumentType.NUMBER, defaultValue: 10},
                    V: {type: ArgumentType.NUMBER, defaultValue: 0}
                }},
                {opcode: 'objectExists', blockType: BlockType.BOOLEAN, text: '3D object [ID] exists?', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myObject'}
                }},
                {opcode: 'objectCount', blockType: BlockType.REPORTER, text: 'number of 3D objects'}
            ],
            menus: {
                objectTypes: {acceptReporters: true, items: ['cube', 'sphere']}
            }
        };
    }

    createObject (args) {
        const id = Cast.toString(args.ID).trim() || 'object' + this.nextId++;
        const type = Cast.toString(args.TYPE).toLowerCase() === 'sphere' ? 'sphere' : 'cube';
        this.objects[id] = {id, type, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, size: 50, color: '#3984E8'};
        this._publish();
    }

    moveObject (args) {
        const object = this.objects[Cast.toString(args.ID)];
        if (!object) return;
        object.x += Cast.toNumber(args.X);
        object.y += Cast.toNumber(args.Y);
        object.z += Cast.toNumber(args.Z);
        this._publish();
    }

    setPosition (args) {
        const object = this.objects[Cast.toString(args.ID)];
        if (!object) return;
        object.x = Cast.toNumber(args.X);
        object.y = Cast.toNumber(args.Y);
        object.z = Cast.toNumber(args.Z);
        this._publish();
    }

    rotateObject (args) {
        const object = this.objects[Cast.toString(args.ID)];
        if (!object) return;
        object.rx += Cast.toNumber(args.X);
        object.ry += Cast.toNumber(args.Y);
        object.rz += Cast.toNumber(args.Z);
        this._publish();
    }

    setColor (args) {
        const object = this.objects[Cast.toString(args.ID)];
        if (!object) return;
        const color = Cast.toString(args.COLOR);
        if (/^#[0-9a-f]{6}$/i.test(color)) object.color = color;
        this._publish();
    }

    setSize (args) {
        const object = this.objects[Cast.toString(args.ID)];
        if (!object) return;
        object.size = Math.max(1, Math.min(500, Math.abs(Cast.toNumber(args.SIZE))));
        this._publish();
    }

    deleteObject (args) {
        delete this.objects[Cast.toString(args.ID)];
        this._publish();
    }

    clearScene () {
        this.objects = {};
        this._publish();
    }

    setZoom (args) {
        this.camera.zoom = Math.max(0.25, Math.min(3, Cast.toNumber(args.ZOOM) / 100));
        this._publish();
    }

    orbitCamera (args) {
        this.camera.yaw += Cast.toNumber(args.H) * Math.PI / 180;
        this.camera.pitch = Math.max(-1.35, Math.min(1.35, this.camera.pitch + Cast.toNumber(args.V) * Math.PI / 180));
        this._publish();
    }

    objectExists (args) {
        return Object.prototype.hasOwnProperty.call(this.objects, Cast.toString(args.ID));
    }

    objectCount () {
        return Object.keys(this.objects).length;
    }
}

module.exports = Scratch3Cubix3D;
