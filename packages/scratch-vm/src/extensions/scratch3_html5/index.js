const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

const escapeHTML = value => Cast.toString(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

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
                    opcode: 'addHeading',
                    blockType: BlockType.COMMAND,
                    text: 'add heading level [LEVEL] text [TEXT]',
                    arguments: {
                        LEVEL: {type: ArgumentType.NUMBER, defaultValue: 1},
                        TEXT: {type: ArgumentType.STRING, defaultValue: 'My heading'}
                    }
                },
                {
                    opcode: 'addParagraph',
                    blockType: BlockType.COMMAND,
                    text: 'add paragraph [TEXT]',
                    arguments: {
                        TEXT: {type: ArgumentType.STRING, defaultValue: 'Write something here.'}
                    }
                },
                {
                    opcode: 'addButton',
                    blockType: BlockType.COMMAND,
                    text: 'add button [LABEL] with ID [ID]',
                    arguments: {
                        LABEL: {type: ArgumentType.STRING, defaultValue: 'Click me'},
                        ID: {type: ArgumentType.STRING, defaultValue: 'my-button'}
                    }
                },
                {
                    opcode: 'addScript',
                    blockType: BlockType.COMMAND,
                    text: 'add script [CODE]',
                    arguments: {
                        CODE: {type: ArgumentType.STRING, defaultValue: "console.log('Hello from HTML5!');"}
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
                    opcode: 'setElementText',
                    blockType: BlockType.COMMAND,
                    text: 'set text of element [ID] to [TEXT]',
                    arguments: {
                        ID: {type: ArgumentType.STRING, defaultValue: 'my-button'},
                        TEXT: {type: ArgumentType.STRING, defaultValue: 'Clicked!'}
                    }
                },
                {
                    opcode: 'setElementAttribute',
                    blockType: BlockType.COMMAND,
                    text: 'set attribute [ATTRIBUTE] of element [ID] to [VALUE]',
                    arguments: {
                        ATTRIBUTE: {type: ArgumentType.STRING, defaultValue: 'title'},
                        ID: {type: ArgumentType.STRING, defaultValue: 'my-button'},
                        VALUE: {type: ArgumentType.STRING, defaultValue: 'Tooltip'}
                    }
                },
                {
                    opcode: 'removeElement',
                    blockType: BlockType.COMMAND,
                    text: 'remove element with ID [ID]',
                    arguments: {
                        ID: {type: ArgumentType.STRING, defaultValue: 'my-button'}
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

    addHeading (args) {
        const level = Math.max(1, Math.min(6, Math.round(Cast.toNumber(args.LEVEL))));
        this.runtime.emit('HTML5_APPEND_HTML', `<h${level}>${escapeHTML(args.TEXT)}</h${level}>`);
    }

    addParagraph (args) {
        this.runtime.emit('HTML5_APPEND_HTML', `<p>${escapeHTML(args.TEXT)}</p>`);
    }

    addButton (args) {
        const id = escapeHTML(args.ID);
        const label = escapeHTML(args.LABEL);
        this.runtime.emit('HTML5_APPEND_HTML', `<button type="button" id="${id}">${label}</button>`);
    }

    addScript (args) {
        this.runCode(args.CODE);
    }

    runJavaScript (args) {
        this.runCode(args.CODE);
    }

    runCode (code) {
        this.runtime.emit('HTML5_RUN_JAVASCRIPT', Cast.toString(code));
    }

    setElementText (args) {
        const script = `(function(){var e=document.getElementById(${JSON.stringify(Cast.toString(args.ID))});if(e)e.textContent=${JSON.stringify(Cast.toString(args.TEXT))};})();`;
        this.runCode(script);
    }

    setElementAttribute (args) {
        const attribute = Cast.toString(args.ATTRIBUTE).replace(/[^a-zA-Z0-9_:-]/g, '');
        if (!attribute || /^on/i.test(attribute) || attribute === 'srcdoc') return;
        const script = `(function(){var e=document.getElementById(${JSON.stringify(Cast.toString(args.ID))});if(e)e.setAttribute(${JSON.stringify(attribute)},${JSON.stringify(Cast.toString(args.VALUE))});})();`;
        this.runCode(script);
    }

    removeElement (args) {
        const script = `(function(){var e=document.getElementById(${JSON.stringify(Cast.toString(args.ID))});if(e)e.remove();})();`;
        this.runCode(script);
    }

    setPreviewTitle (args) {
        this.runtime.emit('HTML5_SET_TITLE', Cast.toString(args.TITLE));
    }

    clearPreview () {
        this.runtime.emit('HTML5_CLEAR_PREVIEW');
    }
}

module.exports = Scratch3HTML5;
