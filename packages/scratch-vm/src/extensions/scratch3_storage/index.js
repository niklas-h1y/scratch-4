const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

const PREFIX = 'cubix.storage.';

class Scratch3Storage {
    getInfo () {
        return {
            id: 'storage',
            name: 'Storage',
            color1: '#0F9D78',
            color2: '#0B8061',
            color3: '#08664D',
            blocks: [
                {
                    opcode: 'saveValue',
                    blockType: BlockType.COMMAND,
                    text: 'save [VALUE] as [KEY]',
                    arguments: {
                        VALUE: {type: ArgumentType.STRING, defaultValue: 'Hello!'},
                        KEY: {type: ArgumentType.STRING, defaultValue: 'score'}
                    }
                },
                {
                    opcode: 'getValue',
                    blockType: BlockType.REPORTER,
                    text: 'value saved as [KEY]',
                    arguments: {
                        KEY: {type: ArgumentType.STRING, defaultValue: 'score'}
                    }
                },
                {
                    opcode: 'hasKey',
                    blockType: BlockType.BOOLEAN,
                    text: 'saved value [KEY] exists?',
                    arguments: {
                        KEY: {type: ArgumentType.STRING, defaultValue: 'score'}
                    }
                },
                {
                    opcode: 'deleteValue',
                    blockType: BlockType.COMMAND,
                    text: 'delete saved value [KEY]',
                    arguments: {
                        KEY: {type: ArgumentType.STRING, defaultValue: 'score'}
                    }
                },
                {
                    opcode: 'clearStorage',
                    blockType: BlockType.COMMAND,
                    text: 'clear all Cubix saved data'
                },
                {
                    opcode: 'storageAvailable',
                    blockType: BlockType.BOOLEAN,
                    text: 'local storage available?'
                }
            ]
        };
    }

    _storage () {
        try {
            if (typeof localStorage === 'undefined') return null;
            // Accessing length verifies that browser storage is enabled.
            void localStorage.length;
            return localStorage;
        } catch (e) {
            return null;
        }
    }

    _key (key) {
        return PREFIX + Cast.toString(key);
    }

    saveValue (args) {
        const storage = this._storage();
        if (!storage) return;
        try {
            storage.setItem(this._key(args.KEY), Cast.toString(args.VALUE));
        } catch (e) {
            // Storage can be disabled or full; keep the project running.
        }
    }

    getValue (args) {
        const storage = this._storage();
        if (!storage) return '';
        try {
            const value = storage.getItem(this._key(args.KEY));
            return value === null ? '' : value;
        } catch (e) {
            return '';
        }
    }

    hasKey (args) {
        const storage = this._storage();
        if (!storage) return false;
        try {
            return storage.getItem(this._key(args.KEY)) !== null;
        } catch (e) {
            return false;
        }
    }

    deleteValue (args) {
        const storage = this._storage();
        if (!storage) return;
        try {
            storage.removeItem(this._key(args.KEY));
        } catch (e) {
            // Ignore unavailable storage.
        }
    }

    clearStorage () {
        const storage = this._storage();
        if (!storage) return;
        try {
            const keys = [];
            for (let i = 0; i < storage.length; i++) {
                const key = storage.key(i);
                if (key && key.indexOf(PREFIX) === 0) keys.push(key);
            }
            keys.forEach(key => storage.removeItem(key));
        } catch (e) {
            // Ignore unavailable storage.
        }
    }

    storageAvailable () {
        return this._storage() !== null;
    }
}

module.exports = Scratch3Storage;
