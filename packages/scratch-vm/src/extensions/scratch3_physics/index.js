const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

const STAGE_LEFT = -240;
const STAGE_RIGHT = 240;
const STAGE_BOTTOM = -180;
const STAGE_TOP = 180;

class Scratch3Physics {
    constructor (runtime) {
        this.runtime = runtime;
    }

    getInfo () {
        return {
            id: 'physics',
            name: 'Physics',
            color1: '#2563EB',
            color2: '#1D4ED8',
            color3: '#1E40AF',
            blocks: [
                {
                    opcode: 'setVelocity',
                    blockType: BlockType.COMMAND,
                    text: 'set velocity x [X] y [Y]',
                    arguments: {
                        X: {type: ArgumentType.NUMBER, defaultValue: 0},
                        Y: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'changeVelocity',
                    blockType: BlockType.COMMAND,
                    text: 'change velocity x by [X] y by [Y]',
                    arguments: {
                        X: {type: ArgumentType.NUMBER, defaultValue: 0},
                        Y: {type: ArgumentType.NUMBER, defaultValue: 1}
                    }
                },
                {
                    opcode: 'applyForce',
                    blockType: BlockType.COMMAND,
                    text: 'apply force x [X] y [Y]',
                    arguments: {
                        X: {type: ArgumentType.NUMBER, defaultValue: 0},
                        Y: {type: ArgumentType.NUMBER, defaultValue: 3}
                    }
                },
                {
                    opcode: 'setGravity',
                    blockType: BlockType.COMMAND,
                    text: 'set gravity to [GRAVITY]',
                    arguments: {
                        GRAVITY: {type: ArgumentType.NUMBER, defaultValue: -0.6}
                    }
                },
                {
                    opcode: 'setFriction',
                    blockType: BlockType.COMMAND,
                    text: 'set friction to [FRICTION] %',
                    arguments: {
                        FRICTION: {type: ArgumentType.NUMBER, defaultValue: 98}
                    }
                },
                {
                    opcode: 'setBounce',
                    blockType: BlockType.COMMAND,
                    text: 'set bounce strength to [BOUNCE] %',
                    arguments: {
                        BOUNCE: {type: ArgumentType.NUMBER, defaultValue: 80}
                    }
                },
                {
                    opcode: 'setEdgeBounce',
                    blockType: BlockType.COMMAND,
                    text: 'set edge bouncing [ENABLED]',
                    arguments: {
                        ENABLED: {type: ArgumentType.BOOLEAN, defaultValue: true}
                    }
                },
                {
                    opcode: 'enable3DPhysics',
                    blockType: BlockType.COMMAND,
                    text: 'enable automatic 3D platform physics'
                },
                {
                    opcode: 'disable3DPhysics',
                    blockType: BlockType.COMMAND,
                    text: 'disable automatic 3D platform physics'
                },
                {
                    opcode: 'is3DGrounded',
                    blockType: BlockType.BOOLEAN,
                    text: 'on a 3D surface?'
                },
                {
                    opcode: 'stepPhysics',
                    blockType: BlockType.COMMAND,
                    text: 'step physics'
                },
                {
                    opcode: 'bounceOffSprite',
                    blockType: BlockType.COMMAND,
                    text: 'bounce off sprite [SPRITE]',
                    arguments: {
                        SPRITE: {type: ArgumentType.STRING, defaultValue: 'Sprite2'}
                    }
                },
                {
                    opcode: 'stopMotion',
                    blockType: BlockType.COMMAND,
                    text: 'stop physics motion'
                },
                {
                    opcode: 'velocityX',
                    blockType: BlockType.REPORTER,
                    text: 'velocity x'
                },
                {
                    opcode: 'velocityY',
                    blockType: BlockType.REPORTER,
                    text: 'velocity y'
                }
            ]
        };
    }

    _state (target) {
        let state = target.getCustomState('Cubix.physics');
        if (!state) {
            state = {
                vx: 0,
                vy: 0,
                gravity: -0.6,
                friction: 0.98,
                bounce: 0.8,
                edgeBounce: true
            };
            target.setCustomState('Cubix.physics', state);
        }
        return state;
    }

    setVelocity (args, util) {
        const state = this._state(util.target);
        state.vx = Cast.toNumber(args.X);
        state.vy = Cast.toNumber(args.Y);
    }

    changeVelocity (args, util) {
        const state = this._state(util.target);
        state.vx += Cast.toNumber(args.X);
        state.vy += Cast.toNumber(args.Y);
    }

    applyForce (args, util) {
        const state = this._state(util.target);
        state.vx += Cast.toNumber(args.X);
        state.vy += Cast.toNumber(args.Y);
    }

    setGravity (args, util) {
        this._state(util.target).gravity = Cast.toNumber(args.GRAVITY);
    }

    setFriction (args, util) {
        this._state(util.target).friction = Math.max(0, Math.min(1, Cast.toNumber(args.FRICTION) / 100));
    }

    setBounce (args, util) {
        this._state(util.target).bounce = Math.max(0, Math.min(1, Cast.toNumber(args.BOUNCE) / 100));
    }

    setEdgeBounce (args, util) {
        this._state(util.target).edgeBounce = Cast.toBoolean(args.ENABLED);
    }

    stepPhysics (args, util) {
        const target = util.target;
        if (!target || target.isStage || target.isDisposed) return;
        const state = this._state(target);
        if (state.mode3D) {
            this._step3DPhysics(target, state);
            return;
        }

        // One fixed simulation step per call; put this block in a forever loop.
        state.vy += state.gravity;
        state.vx *= state.friction;
        state.vy *= state.friction;

        let nextX = target.x + state.vx;
        let nextY = target.y + state.vy;

        if (state.edgeBounce) {
            const bounds = target.getBounds();
            if (bounds) {
                if (bounds.left < STAGE_LEFT && state.vx < 0) {
                    nextX += STAGE_LEFT - bounds.left;
                    state.vx = Math.abs(state.vx) * state.bounce;
                } else if (bounds.right > STAGE_RIGHT && state.vx > 0) {
                    nextX -= bounds.right - STAGE_RIGHT;
                    state.vx = -Math.abs(state.vx) * state.bounce;
                }
                if (bounds.bottom < STAGE_BOTTOM && state.vy < 0) {
                    nextY += STAGE_BOTTOM - bounds.bottom;
                    state.vy = Math.abs(state.vy) * state.bounce;
                } else if (bounds.top > STAGE_TOP && state.vy > 0) {
                    nextY -= bounds.top - STAGE_TOP;
                    state.vy = -Math.abs(state.vy) * state.bounce;
                }
            }
        }

        target.setXY(nextX, nextY);
    }

    enable3DPhysics (args, util) {
        const target = util.target;
        const state = this._state(target);
        if (!this.runtime.cubix3D) return;
        state.mode3D = true;
        state.worldX = target.x;
        state.worldY = target.y;
        state.worldZ = 0;
        state.grounded3D = false;
        state.vx = 0;
        state.vy = 0;
    }

    disable3DPhysics (args, util) {
        const state = this._state(util.target);
        state.mode3D = false;
        state.grounded3D = false;
    }

    is3DGrounded (args, util) {
        return Boolean(this._state(util.target).grounded3D);
    }

    _step3DPhysics (target, state) {
        const scene = this.runtime.cubix3D;
        if (!scene) return;
        const previousY = state.worldY;
        state.vy += state.gravity;
        state.vx *= state.friction;
        state.vy *= state.friction;
        state.worldX += state.vx;
        state.worldY += state.vy;
        state.grounded3D = false;
        let landingY = null;
        Object.keys(scene.objects).forEach(id => {
            const platform = scene.objects[id];
            if (platform.type !== 'cube') return;
            const half = platform.size / 2;
            const overlapsFootprint = Math.abs(state.worldX - platform.x) <= half && Math.abs(state.worldZ - platform.z) <= half;
            const top = platform.y + half;
            const crossedTop = state.vy <= 0 && previousY >= top && state.worldY <= top;
            if (overlapsFootprint && crossedTop && (landingY === null || top > landingY)) landingY = top;
        });
        if (landingY !== null) {
            state.worldY = landingY;
            state.vy = 0;
            state.grounded3D = true;
        }
        const projected = scene._projectPosition(state.worldX, state.worldY, state.worldZ);
        target.setXY(projected.x, projected.y);
    }

    bounceOffSprite (args, util) {
        const target = util.target;
        const state = this._state(target);
        const name = Cast.toString(args.SPRITE);
        if (!target || target.isStage || target.isTouchingObject(name) !== true) return;

        const other = this.runtime.getSpriteTargetByName(name);
        if (!other || other === target) return;
        const a = target.getBounds();
        const b = other.getBounds();
        if (!a || !b) return;

        const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const overlapY = Math.min(a.top, b.top) - Math.max(a.bottom, b.bottom);
        if (overlapX <= 0 || overlapY <= 0) return;

        const centerAX = (a.left + a.right) / 2;
        const centerAY = (a.bottom + a.top) / 2;
        const centerBX = (b.left + b.right) / 2;
        const centerBY = (b.bottom + b.top) / 2;

        if (overlapX < overlapY) {
            const direction = centerAX < centerBX ? -1 : 1;
            target.setXY(target.x + direction * overlapX, target.y);
            state.vx = direction * Math.abs(state.vx) * state.bounce;
        } else {
            const direction = centerAY < centerBY ? -1 : 1;
            target.setXY(target.x, target.y + direction * overlapY);
            state.vy = direction * Math.abs(state.vy) * state.bounce;
        }
    }

    stopMotion (args, util) {
        const state = this._state(util.target);
        state.vx = 0;
        state.vy = 0;
    }

    velocityX (args, util) {
        return this._state(util.target).vx;
    }

    velocityY (args, util) {
        return this._state(util.target).vy;
    }
}

module.exports = Scratch3Physics;
