const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

/**
 * HTML5 preview extension. User-authored code is sent to the isolated HTML
 * preview; it is never evaluated in the editor or VM context.
 */
class Scratch3HTML5 {
    constructor (runtime) {
        this.runtime = runtime;
    }

    getInfo () {
        return {
            id: 'html5',
            name: 'HTML5',
            color1: '#2563EB',
            color2: '#1D4ED8',
            color3: '#1E40AF',
            blocks: [
                {
                    opcode: 'setHTML',
                    blockType: BlockType.COMMAND,
                    text: 'set page HTML to [HTML]',
                    arguments: {
                        HTML: {
                            type: ArgumentType.STRING,
                            defaultValue: '<h1>Hello, Cubix!</h1>'
                        }
                    }
                },
                {
                    opcode: 'setCSS',
                    blockType: BlockType.COMMAND,
                    text: 'set page CSS to [CSS]',
                    arguments: {
                        CSS: {
                            type: ArgumentType.STRING,
                            defaultValue: 'body { font-family: sans-serif; }'
                        }
                    }
                },
                {
                    opcode: 'runJavaScript',
                    blockType: BlockType.COMMAND,
                    text: 'run JavaScript [CODE]',
                    arguments: {
                        CODE: {
                            type: ArgumentType.STRING,
                            defaultValue: "document.body.insertAdjacentHTML('beforeend', '<p>It works!</p>');"
                        }
                    }
                },
                {
                    opcode: 'setPreviewTitle',
                    blockType: BlockType.COMMAND,
                    text: 'set preview title to [TITLE]',
                    arguments: {
                        TITLE: {
                            type: ArgumentType.STRING,
                            defaultValue: 'My HTML5 project'
                        }
                    }
                },
                {
                    opcode: 'clearPreview',
                    blockType: BlockType.COMMAND,
                    text: 'clear HTML preview'
                }
            ]
        };
    }

    setHTML (args) {
        this.runtime.emit('HTML5_SET_HTML', Cast.toString(args.HTML));
    }

    setCSS (args) {
        this.runtime.emit('HTML5_SET_CSS', Cast.toString(args.CSS));
    }

    runJavaScript (args) {
        this.runtime.emit('HTML5_RUN_JAVASCRIPT', Cast.toString(args.CODE));
    }

    setPreviewTitle (args) {
        this.runtime.emit('HTML5_SET_TITLE', Cast.toString(args.TITLE));
    }

    clearPreview () {
        this.runtime.emit('HTML5_CLEAR_PREVIEW');
    }
}

module.exports = Scratch3HTML5;
