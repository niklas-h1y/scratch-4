const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

class Scratch3Charts {
    constructor (runtime) {
        this.runtime = runtime;
        this.charts = {};
    }

    _publish () {
        this.runtime.emit('CUBIX_CHARTS_UPDATE', JSON.parse(JSON.stringify(this.charts)));
    }

    getInfo () {
        return {
            id: 'charts',
            name: 'Charts',
            color1: '#D65A91',
            color2: '#BD4078',
            color3: '#96305E',
            blocks: [
                {opcode: 'createChart', blockType: BlockType.COMMAND, text: 'create [TYPE] chart with ID [ID] title [TITLE]', arguments: {
                    TYPE: {type: ArgumentType.STRING, menu: 'chartTypes', defaultValue: 'bar'},
                    ID: {type: ArgumentType.STRING, defaultValue: 'myChart'},
                    TITLE: {type: ArgumentType.STRING, defaultValue: 'My Chart'}
                }},
                {opcode: 'addPoint', blockType: BlockType.COMMAND, text: 'add data point [LABEL] value [VALUE] to chart [ID]', arguments: {
                    LABEL: {type: ArgumentType.STRING, defaultValue: 'Apples'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: 10},
                    ID: {type: ArgumentType.STRING, defaultValue: 'myChart'}
                }},
                {opcode: 'updatePoint', blockType: BlockType.COMMAND, text: 'set data point [LABEL] to [VALUE] in chart [ID]', arguments: {
                    LABEL: {type: ArgumentType.STRING, defaultValue: 'Apples'},
                    VALUE: {type: ArgumentType.NUMBER, defaultValue: 15},
                    ID: {type: ArgumentType.STRING, defaultValue: 'myChart'}
                }},
                {opcode: 'removePoint', blockType: BlockType.COMMAND, text: 'remove data point [LABEL] from chart [ID]', arguments: {
                    LABEL: {type: ArgumentType.STRING, defaultValue: 'Apples'},
                    ID: {type: ArgumentType.STRING, defaultValue: 'myChart'}
                }},
                {opcode: 'setTitle', blockType: BlockType.COMMAND, text: 'set title of chart [ID] to [TITLE]', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myChart'},
                    TITLE: {type: ArgumentType.STRING, defaultValue: 'My Chart'}
                }},
                {opcode: 'setAxisLabels', blockType: BlockType.COMMAND, text: 'set chart [ID] x-axis [X] y-axis [Y]', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myChart'},
                    X: {type: ArgumentType.STRING, defaultValue: 'Category'},
                    Y: {type: ArgumentType.STRING, defaultValue: 'Value'}
                }},
                {opcode: 'deleteChart', blockType: BlockType.COMMAND, text: 'delete chart [ID]', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myChart'}
                }},
                {opcode: 'clearCharts', blockType: BlockType.COMMAND, text: 'clear all charts'},
                {opcode: 'chartExists', blockType: BlockType.BOOLEAN, text: 'chart [ID] exists?', arguments: {
                    ID: {type: ArgumentType.STRING, defaultValue: 'myChart'}
                }}
            ],
            menus: {
                chartTypes: {acceptReporters: true, items: ['bar', 'line', 'pie']}
            }
        };
    }

    createChart (args) {
        const id = Cast.toString(args.ID).trim();
        if (!id) return;
        this.charts[id] = {
            id,
            type: ['bar', 'line', 'pie'].includes(Cast.toString(args.TYPE).toLowerCase()) ?
                Cast.toString(args.TYPE).toLowerCase() : 'bar',
            title: Cast.toString(args.TITLE),
            xLabel: 'Category',
            yLabel: 'Value',
            points: []
        };
        this._publish();
    }

    addPoint (args) {
        const chart = this.charts[Cast.toString(args.ID)];
        if (!chart) return;
        const label = Cast.toString(args.LABEL);
        chart.points.push({label, value: Cast.toNumber(args.VALUE)});
        this._publish();
    }

    updatePoint (args) {
        const chart = this.charts[Cast.toString(args.ID)];
        if (!chart) return;
        const point = chart.points.find(item => item.label === Cast.toString(args.LABEL));
        if (point) point.value = Cast.toNumber(args.VALUE);
        this._publish();
    }

    removePoint (args) {
        const chart = this.charts[Cast.toString(args.ID)];
        if (!chart) return;
        chart.points = chart.points.filter(item => item.label !== Cast.toString(args.LABEL));
        this._publish();
    }

    setTitle (args) {
        const chart = this.charts[Cast.toString(args.ID)];
        if (!chart) return;
        chart.title = Cast.toString(args.TITLE);
        this._publish();
    }

    setAxisLabels (args) {
        const chart = this.charts[Cast.toString(args.ID)];
        if (!chart) return;
        chart.xLabel = Cast.toString(args.X);
        chart.yLabel = Cast.toString(args.Y);
        this._publish();
    }

    deleteChart (args) {
        delete this.charts[Cast.toString(args.ID)];
        this._publish();
    }

    clearCharts () {
        this.charts = {};
        this._publish();
    }

    chartExists (args) {
        return Boolean(this.charts[Cast.toString(args.ID)]);
    }
}

module.exports = Scratch3Charts;
