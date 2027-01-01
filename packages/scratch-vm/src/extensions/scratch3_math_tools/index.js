const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

class Scratch3MathTools {
    getInfo () {
        return {
            id: 'mathtools',
            name: 'Math Tools',
            color1: '#269B91',
            color2: '#20877F',
            color3: '#176E68',
            blocks: [
                {opcode: 'factorial', blockType: BlockType.REPORTER, text: 'factorial of [N]', arguments: {
                    N: {type: ArgumentType.NUMBER, defaultValue: 5}
                }},
                {opcode: 'gcd', blockType: BlockType.REPORTER, text: 'greatest common divisor of [A] and [B]', arguments: {
                    A: {type: ArgumentType.NUMBER, defaultValue: 12},
                    B: {type: ArgumentType.NUMBER, defaultValue: 18}
                }},
                {opcode: 'lcm', blockType: BlockType.REPORTER, text: 'least common multiple of [A] and [B]', arguments: {
                    A: {type: ArgumentType.NUMBER, defaultValue: 12},
                    B: {type: ArgumentType.NUMBER, defaultValue: 18}
                }},
                {opcode: 'average', blockType: BlockType.REPORTER, text: 'average of numbers [VALUES]', arguments: {
                    VALUES: {type: ArgumentType.STRING, defaultValue: '2, 4, 6, 8'}
                }},
                {opcode: 'median', blockType: BlockType.REPORTER, text: 'median of numbers [VALUES]', arguments: {
                    VALUES: {type: ArgumentType.STRING, defaultValue: '2, 4, 6, 8'}
                }},
                {opcode: 'percentage', blockType: BlockType.REPORTER, text: '[PERCENT]% of [VALUE]', arguments: {
                    PERCENT: {type: ArgumentType.NUMBER, defaultValue: 25},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: 200}
                }},
                {opcode: 'roundTo', blockType: BlockType.REPORTER, text: 'round [VALUE] to [PLACES] decimal places', arguments: {
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: 3.14159},
                    PLACES: {type: ArgumentType.NUMBER, defaultValue: 2}
                }},
                {opcode: 'isPrime', blockType: BlockType.BOOLEAN, text: '[N] is prime?', arguments: {
                    N: {type: ArgumentType.NUMBER, defaultValue: 17}
                }},
                {opcode: 'degreesToRadians', blockType: BlockType.REPORTER, text: '[DEGREES] degrees to radians', arguments: {
                    DEGREES: {type: ArgumentType.NUMBER, defaultValue: 180}
                }},
                {opcode: 'radiansToDegrees', blockType: BlockType.REPORTER, text: '[RADIANS] radians to degrees', arguments: {
                    RADIANS: {type: ArgumentType.NUMBER, defaultValue: 3.14159}
                }},
                {opcode: 'sign', blockType: BlockType.REPORTER, text: 'sign of [N]', arguments: {
                    N: {type: ArgumentType.NUMBER, defaultValue: -10}
                }}
            ]
        };
    }

    factorial (args) {
        const n = Cast.toNumber(args.N);
        if (!Number.isFinite(n) || n < 0 || n > 170 || Math.floor(n) !== n) return 0;
        let result = 1;
        for (let i = 2; i <= n; i++) result *= i;
        return result;
    }

    _gcd (a, b) {
        a = Math.abs(Math.trunc(a));
        b = Math.abs(Math.trunc(b));
        while (b) {
            const remainder = a % b;
            a = b;
            b = remainder;
        }
        return a;
    }

    gcd (args) {
        return this._gcd(Cast.toNumber(args.A), Cast.toNumber(args.B));
    }

    lcm (args) {
        const a = Math.trunc(Cast.toNumber(args.A));
        const b = Math.trunc(Cast.toNumber(args.B));
        if (!a || !b) return 0;
        return Math.abs((a / this._gcd(a, b)) * b);
    }

    _numbers (value) {
        return Cast.toString(value).split(/[;,\s]+/).filter(Boolean).map(Number).filter(Number.isFinite);
    }

    average (args) {
        const values = this._numbers(args.VALUES);
        return values.length ? values.reduce((sum, n) => sum + n, 0) / values.length : 0;
    }

    median (args) {
        const values = this._numbers(args.VALUES).sort((a, b) => a - b);
        if (!values.length) return 0;
        const middle = Math.floor(values.length / 2);
        return values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
    }

    percentage (args) {
        return Cast.toNumber(args.PERCENT) * Cast.toNumber(args.VALUE) / 100;
    }

    roundTo (args) {
        const value = Cast.toNumber(args.VALUE);
        const places = Math.max(0, Math.min(12, Math.trunc(Cast.toNumber(args.PLACES))));
        const factor = Math.pow(10, places);
        return Math.round((value + Number.EPSILON) * factor) / factor;
    }

    isPrime (args) {
        const n = Cast.toNumber(args.N);
        if (!Number.isSafeInteger(n) || n < 2) return false;
        if (n === 2) return true;
        if (n % 2 === 0) return false;
        for (let i = 3; i <= Math.sqrt(n); i += 2) {
            if (n % i === 0) return false;
        }
        return true;
    }

    degreesToRadians (args) {
        return Cast.toNumber(args.DEGREES) * Math.PI / 180;
    }

    radiansToDegrees (args) {
        return Cast.toNumber(args.RADIANS) * 180 / Math.PI;
    }

    sign (args) {
        return Math.sign(Cast.toNumber(args.N));
    }
}

module.exports = Scratch3MathTools;
