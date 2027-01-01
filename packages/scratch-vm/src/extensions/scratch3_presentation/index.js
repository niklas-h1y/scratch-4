const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

class Scratch3Presentation {
    constructor (runtime) { this.runtime = runtime; this.slides = []; this.current = 0; }
    publish () { this.runtime.emit('CUBIX_PRESENTATION_UPDATE', {slides: this.slides, current: this.current}); }
    getInfo () {
        return {id: 'cubixpresentation', name: 'Presentation Tools', color1: '#D47732', color2: '#B65C20', color3: '#874216',
            blocks: [
                {opcode: 'newPresentation', blockType: BlockType.COMMAND, text: 'new presentation'},
                {opcode: 'addSlide', blockType: BlockType.COMMAND, text: 'add slide title [TITLE] text [TEXT]', arguments: {TITLE: {type: ArgumentType.STRING, defaultValue: 'New slide'}, TEXT: {type: ArgumentType.STRING, defaultValue: 'Slide content'}}},
                {opcode: 'setSlide', blockType: BlockType.COMMAND, text: 'set slide [NUMBER] title [TITLE] text [TEXT]', arguments: {NUMBER: {type: ArgumentType.NUMBER, defaultValue: 1}, TITLE: {type: ArgumentType.STRING, defaultValue: 'Title'}, TEXT: {type: ArgumentType.STRING, defaultValue: 'Text'}}},
                {opcode: 'deleteSlide', blockType: BlockType.COMMAND, text: 'delete slide [NUMBER]', arguments: {NUMBER: {type: ArgumentType.NUMBER, defaultValue: 1}}},
                {opcode: 'goToSlide', blockType: BlockType.COMMAND, text: 'show slide [NUMBER]', arguments: {NUMBER: {type: ArgumentType.NUMBER, defaultValue: 1}}},
                {opcode: 'nextSlide', blockType: BlockType.COMMAND, text: 'next slide'},
                {opcode: 'previousSlide', blockType: BlockType.COMMAND, text: 'previous slide'},
                {opcode: 'setBackground', blockType: BlockType.COMMAND, text: 'set slide background to [COLOR]', arguments: {COLOR: {type: ArgumentType.STRING, defaultValue: '#ffffff'}}},
                {opcode: 'startShow', blockType: BlockType.COMMAND, text: 'start presentation'},
                {opcode: 'slideCount', blockType: BlockType.REPORTER, text: 'number of slides'}
            ]};
    }
    newPresentation () { this.slides = []; this.current = 0; this.publish(); }
    addSlide (a) { this.slides.push({title: Cast.toString(a.TITLE), text: Cast.toString(a.TEXT), background: '#ffffff'}); this.current = this.slides.length - 1; this.publish(); }
    setSlide (a) {
        const i = Math.floor(Cast.toNumber(a.NUMBER)) - 1; if (!this.slides[i]) return;
        this.slides[i].title = Cast.toString(a.TITLE); this.slides[i].text = Cast.toString(a.TEXT); this.publish();
    }
    deleteSlide (a) { const i = Math.floor(Cast.toNumber(a.NUMBER)) - 1; if (i < 0 || i >= this.slides.length) return; this.slides.splice(i, 1); this.current = Math.max(0, Math.min(this.current, this.slides.length - 1)); this.publish(); }
    goToSlide (a) { if (!this.slides.length) return; this.current = Math.max(0, Math.min(this.slides.length - 1, Math.floor(Cast.toNumber(a.NUMBER)) - 1)); this.publish(); }
    nextSlide () { this.goToSlide({NUMBER: this.current + 2}); }
    previousSlide () { this.goToSlide({NUMBER: this.current}); }
    setBackground (a) { if (this.slides[this.current]) { const color = Cast.toString(a.COLOR); this.slides[this.current].background = /^#[0-9a-f]{3,8}$/i.test(color) ? color : '#ffffff'; this.publish(); } }
    startShow () { this.runtime.emit('CUBIX_PRESENTATION_SHOW'); this.publish(); }
    slideCount () { return this.slides.length; }
}
module.exports = Scratch3Presentation;
