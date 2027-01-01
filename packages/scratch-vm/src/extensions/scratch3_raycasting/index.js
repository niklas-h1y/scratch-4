const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

class Scratch3Raycasting {
    constructor (runtime) {
        this.runtime = runtime;
        this.map = ['111111', '100001', '100001', '100001', '111111'];
        this.player = {x: 2.5, y: 2.5, angle: 0};
        this.fov = Math.PI / 3;
        this.rayTotal = 120;
        this.rays = [];
        this.renderEnabled = false;
        this.castRays();
    }

    getInfo () {
        return {
            id: 'raycasting',
            name: 'Raycasting',
            color1: '#8B5CF6',
            color2: '#7543D6',
            color3: '#5B32AD',
            blocks: [
                {opcode: 'setMap', blockType: BlockType.COMMAND, text: 'set raycasting map to [MAP]', arguments: {
                    MAP: {type: ArgumentType.STRING, menu: 'spriteMenu', defaultValue: ''}
                }},
                {opcode: 'setPlayer', blockType: BlockType.COMMAND, text: 'set raycasting player x [X] y [Y] angle [ANGLE]', arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: 2.5},
                    Y: {type: ArgumentType.NUMBER, defaultValue: 2.5},
                    ANGLE: {type: ArgumentType.NUMBER, defaultValue: 0}
                }},
                {opcode: 'movePlayer', blockType: BlockType.COMMAND, text: 'move raycasting player by [DISTANCE]', arguments: {
                    DISTANCE: {type: ArgumentType.NUMBER, defaultValue: 0.2}
                }},
                {opcode: 'strafePlayer', blockType: BlockType.COMMAND, text: 'strafe raycasting player by [DISTANCE]', arguments: {
                    DISTANCE: {type: ArgumentType.NUMBER, defaultValue: 0.2}
                }},
                {opcode: 'turnPlayer', blockType: BlockType.COMMAND, text: 'turn raycasting player by [DEGREES] degrees', arguments: {
                    DEGREES: {type: ArgumentType.NUMBER, defaultValue: 5}
                }},
                {opcode: 'setFov', blockType: BlockType.COMMAND, text: 'set raycasting field of view to [FOV] degrees', arguments: {
                    FOV: {type: ArgumentType.NUMBER, defaultValue: 60}
                }},
                {opcode: 'castRays', blockType: BlockType.COMMAND, text: 'cast [COUNT] rays', arguments: {
                    COUNT: {type: ArgumentType.NUMBER, defaultValue: 120}
                }},
                {opcode: 'showView', blockType: BlockType.COMMAND, text: 'show 2.5D raycasting view'},
                {opcode: 'hideView', blockType: BlockType.COMMAND, text: 'hide 2.5D raycasting view'},
                {opcode: 'rayDistance', blockType: BlockType.REPORTER, text: 'ray [INDEX] distance', arguments: {
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: 1}
                }},
                {opcode: 'rayWall', blockType: BlockType.REPORTER, text: 'ray [INDEX] wall type', arguments: {
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: 1}
                }},
                {opcode: 'rayHitX', blockType: BlockType.REPORTER, text: 'ray [INDEX] hit x', arguments: {
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: 1}
                }},
                {opcode: 'rayHitY', blockType: BlockType.REPORTER, text: 'ray [INDEX] hit y', arguments: {
                    INDEX: {type: ArgumentType.NUMBER, defaultValue: 1}
                }},
                {opcode: 'playerX', blockType: BlockType.REPORTER, text: 'raycasting player x'},
                {opcode: 'playerY', blockType: BlockType.REPORTER, text: 'raycasting player y'},
                {opcode: 'playerAngle', blockType: BlockType.REPORTER, text: 'raycasting player angle'},
                {opcode: 'isWall', blockType: BlockType.BOOLEAN, text: 'raycasting wall at x [X] y [Y]?', arguments: {
                    X: {type: ArgumentType.NUMBER, defaultValue: 1},
                    Y: {type: ArgumentType.NUMBER, defaultValue: 1}
                }},
                {opcode: 'rayCount', blockType: BlockType.REPORTER, text: 'raycasting ray count'}
            ],
            menus: {
                spriteMenu: {acceptReporters: false, items: '_getSpriteMenu'}
            }
        };
    }

    _getSpriteMenu () {
        return this.runtime.targets
            .filter(target => !target.isStage && !target.isClone)
            .map(target => ({text: target.sprite.name, value: target.sprite.name}));
    }

    _publish () {
        this.runtime.emit('CUBIX_RAYCAST_UPDATE', {
            rays: this.rays,
            renderEnabled: this.renderEnabled
        });
    }

    _isWall (x, y) {
        const row = this.map[Math.floor(y)];
        if (!row || x < 0 || x >= row.length || y < 0 || y >= this.map.length) return true;
        const tile = row.charAt(Math.floor(x));
        return tile !== '0' && tile !== '.' && tile !== ' ';
    }

    _canOccupy (x, y) {
        const r = 0.18;
        return !this._isWall(x - r, y - r) &&
            !this._isWall(x + r, y - r) &&
            !this._isWall(x - r, y + r) &&
            !this._isWall(x + r, y + r);
    }

    _move (dx, dy) {
        const nextX = this.player.x + dx;
        const nextY = this.player.y + dy;
        // Resolve axes separately so the player can slide along walls.
        if (this._canOccupy(nextX, this.player.y)) this.player.x = nextX;
        if (this._canOccupy(this.player.x, nextY)) this.player.y = nextY;
        this.castRays();
    }

    setMap (args) {
        const selectedName = Cast.toString(args.MAP);
        const sourceSprite = this.runtime.getSpriteTargetByName(selectedName);
        if (sourceSprite && typeof sourceSprite.isTouchingScratchPoint === 'function' &&
            typeof sourceSprite.getBounds === 'function') {
            const bounds = sourceSprite.getBounds();
            if (!bounds || bounds.right <= bounds.left || bounds.top <= bounds.bottom) return;

            // Sample the actual rendered costume silhouette before hiding the source sprite.
            // Each sampled opaque point becomes a solid raycasting cell.
            const cellSize = Math.max(
                2,
                (bounds.right - bounds.left) / 96,
                (bounds.top - bounds.bottom) / 96
            );
            const columns = Math.max(1, Math.ceil((bounds.right - bounds.left) / cellSize));
            const rows = Math.max(1, Math.ceil((bounds.top - bounds.bottom) / cellSize));
            const sampledMap = [];
            const emptyCells = [];
            for (let row = 0; row < rows; row++) {
                let line = '';
                const sampleY = bounds.top - (row + 0.5) * cellSize;
                for (let column = 0; column < columns; column++) {
                    const sampleX = bounds.left + (column + 0.5) * cellSize;
                    const solid = sourceSprite.isTouchingScratchPoint(sampleX, sampleY);
                    line += solid ? '1' : '0';
                    if (!solid) emptyCells.push({x: column + 0.5, y: row + 0.5});
                }
                sampledMap.push(line);
            }
            if (!emptyCells.length) return;

            this.map = sampledMap;
            // Start the raycasting player in the nearest available empty cell.
            const centerX = columns / 2;
            const centerY = rows / 2;
            emptyCells.sort((a, b) =>
                ((a.x - centerX) ** 2 + (a.y - centerY) ** 2) -
                ((b.x - centerX) ** 2 + (b.y - centerY) ** 2)
            );
            this.player.x = emptyCells[0].x;
            this.player.y = emptyCells[0].y;
            this.sourceSpriteName = selectedName;
            sourceSprite.setVisible(false);
            this.castRays();
            return;
        }

        // Text-map fallback remains available for manually entered grid maps.
        const rows = selectedName.split(/[\\/\\n]+/).map(row => row.trim()).filter(row => row.length);
        if (!rows.length) return;
        const width = Math.max(...rows.map(row => row.length));
        this.map = rows.map(row => row.padEnd(width, '1'));
        if (!this._canOccupy(this.player.x, this.player.y)) {
            this.player.x = 1.5;
            this.player.y = 1.5;
        }
        this.castRays();
    }

    setPlayer (args) {
        const x = Cast.toNumber(args.X);
        const y = Cast.toNumber(args.Y);
        if (this._canOccupy(x, y)) {
            this.player.x = x;
            this.player.y = y;
        }
        this.player.angle = Cast.toNumber(args.ANGLE) * Math.PI / 180;
        this.castRays();
    }

    movePlayer (args) {
        const distance = Cast.toNumber(args.DISTANCE);
        this._move(Math.cos(this.player.angle) * distance, Math.sin(this.player.angle) * distance);
    }

    strafePlayer (args) {
        const distance = Cast.toNumber(args.DISTANCE);
        this._move(-Math.sin(this.player.angle) * distance, Math.cos(this.player.angle) * distance);
    }

    turnPlayer (args) {
        this.player.angle += Cast.toNumber(args.DEGREES) * Math.PI / 180;
        this.castRays();
    }

    setFov (args) {
        this.fov = Math.max(20, Math.min(120, Cast.toNumber(args.FOV))) * Math.PI / 180;
        this.castRays();
    }

    castRays (args) {
        if (args && args.COUNT !== undefined) {
            this.rayTotal = Math.max(1, Math.min(720, Math.round(Cast.toNumber(args.COUNT))));
        }
        const count = this.rayTotal;
        const start = this.player.angle - this.fov / 2;
        const step = count === 1 ? 0 : this.fov / (count - 1);
        const rays = [];
        for (let i = 0; i < count; i++) {
            const angle = start + step * i;
            const rayDirX = Math.cos(angle);
            const rayDirY = Math.sin(angle);
            let mapX = Math.floor(this.player.x);
            let mapY = Math.floor(this.player.y);
            const deltaDistX = Math.abs(1 / (rayDirX || 1e-12));
            const deltaDistY = Math.abs(1 / (rayDirY || 1e-12));
            const stepX = rayDirX < 0 ? -1 : 1;
            const stepY = rayDirY < 0 ? -1 : 1;
            let sideDistX = (rayDirX < 0 ? this.player.x - mapX : mapX + 1 - this.player.x) * deltaDistX;
            let sideDistY = (rayDirY < 0 ? this.player.y - mapY : mapY + 1 - this.player.y) * deltaDistY;
            let side = 0;
            let hit = false;
            let guard = 0;
            while (!hit && guard++ < 256) {
                if (sideDistX < sideDistY) {
                    sideDistX += deltaDistX;
                    mapX += stepX;
                    side = 0;
                } else {
                    sideDistY += deltaDistY;
                    mapY += stepY;
                    side = 1;
                }
                hit = this._isWall(mapX + 0.001, mapY + 0.001);
            }
            const rawDistance = side === 0 ?
                (mapX - this.player.x + (1 - stepX) / 2) / (rayDirX || 1e-12) :
                (mapY - this.player.y + (1 - stepY) / 2) / (rayDirY || 1e-12);
            const distance = Math.max(0.001, Math.min(256, rawDistance));
            rays.push({
                distance: distance * Math.cos(angle - this.player.angle),
                wall: (this.map[mapY] && this.map[mapY].charAt(mapX)) || '1',
                hitX: this.player.x + rayDirX * distance,
                hitY: this.player.y + rayDirY * distance,
                side
            });
        }
        this.rays = rays;
        this._publish();
    }

    showView () {
        this.renderEnabled = true;
        this._publish();
    }

    hideView () {
        this.renderEnabled = false;
        this._publish();
    }

    _ray (args) {
        const index = Math.max(1, Math.min(this.rays.length, Math.floor(Cast.toNumber(args.INDEX)))) - 1;
        return this.rays[index] || {distance: 0, wall: '', hitX: 0, hitY: 0};
    }

    rayDistance (args) { return this._ray(args).distance; }
    rayWall (args) { return this._ray(args).wall; }
    rayHitX (args) { return this._ray(args).hitX; }
    rayHitY (args) { return this._ray(args).hitY; }
    playerX () { return this.player.x; }
    playerY () { return this.player.y; }
    playerAngle () { return this.player.angle * 180 / Math.PI; }
    isWall (args) { return this._isWall(Cast.toNumber(args.X), Cast.toNumber(args.Y)); }
    rayCount () { return this.rays.length; }
}

module.exports = Scratch3Raycasting;
