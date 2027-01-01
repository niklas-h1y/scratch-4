const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

class Scratch3Data {
    constructor (runtime) {
        this.runtime = runtime;
        this.tables = {};
        this.runtime.on('CUBIX_DATA_EDIT_CELL', data => this.setCell({ID: data.id, ROW: data.row, COL: data.col, VALUE: data.value}));
        this.runtime.on('CUBIX_DATA_EXPORT_REQUEST', data => this.exportCSV({ID: data.id}));
    }
    publish () {
        this.runtime.emit('CUBIX_DATA_UPDATE', JSON.parse(JSON.stringify(this.tables)));
    }
    getInfo () {
        return {id: 'cubixdata', name: 'Data & Spreadsheet', color1: '#168A72', color2: '#11745F', color3: '#0B5949',
            blocks: [
                {opcode: 'createTable', blockType: BlockType.COMMAND, text: 'create table [ID]', arguments: {ID: {type: ArgumentType.STRING, defaultValue: 'classData'}}},
                {opcode: 'setCell', blockType: BlockType.COMMAND, text: 'set table [ID] cell row [ROW] column [COL] to [VALUE]', arguments: {ID: {type: ArgumentType.STRING, defaultValue: 'classData'}, ROW: {type: ArgumentType.NUMBER, defaultValue: 1}, COL: {type: ArgumentType.NUMBER, defaultValue: 1}, VALUE: {type: ArgumentType.STRING, defaultValue: 'Value'}}},
                {opcode: 'getCell', blockType: BlockType.REPORTER, text: 'table [ID] cell row [ROW] column [COL]', arguments: {ID: {type: ArgumentType.STRING, defaultValue: 'classData'}, ROW: {type: ArgumentType.NUMBER, defaultValue: 1}, COL: {type: ArgumentType.NUMBER, defaultValue: 1}}},
                {opcode: 'addRow', blockType: BlockType.COMMAND, text: 'add row to table [ID]', arguments: {ID: {type: ArgumentType.STRING, defaultValue: 'classData'}}},
                {opcode: 'addColumn', blockType: BlockType.COMMAND, text: 'add column [NAME] to table [ID]', arguments: {NAME: {type: ArgumentType.STRING, defaultValue: 'Column'}, ID: {type: ArgumentType.STRING, defaultValue: 'classData'}}},
                {opcode: 'deleteRow', blockType: BlockType.COMMAND, text: 'delete row [ROW] from table [ID]', arguments: {ROW: {type: ArgumentType.NUMBER, defaultValue: 1}, ID: {type: ArgumentType.STRING, defaultValue: 'classData'}}},
                {opcode: 'deleteTable', blockType: BlockType.COMMAND, text: 'delete table [ID]', arguments: {ID: {type: ArgumentType.STRING, defaultValue: 'classData'}}},
                {opcode: 'tableStat', blockType: BlockType.REPORTER, text: '[STAT] of table [ID] column [COL]', arguments: {STAT: {type: ArgumentType.STRING, menu: 'stats', defaultValue: 'sum'}, ID: {type: ArgumentType.STRING, defaultValue: 'classData'}, COL: {type: ArgumentType.NUMBER, defaultValue: 1}}},
                {opcode: 'exportCSV', blockType: BlockType.COMMAND, text: 'export table [ID] as CSV', arguments: {ID: {type: ArgumentType.STRING, defaultValue: 'classData'}}}
            ],
            menus: {stats: {acceptReporters: true, items: ['sum', 'average', 'minimum', 'maximum']}}
        };
    }
    createTable (a) {
        const id = Cast.toString(a.ID).trim(); if (!id) return;
        this.tables[id] = {id, columns: ['Column 1', 'Column 2', 'Column 3'], rows: [['', '', '']]}; this.publish();
    }
    setCell (a) {
        const t = this.tables[Cast.toString(a.ID)]; if (!t) return;
        const r = Math.max(1, Math.min(500, Math.floor(Cast.toNumber(a.ROW)))) - 1;
        const c = Math.max(1, Math.min(100, Math.floor(Cast.toNumber(a.COL)))) - 1;
        while (t.rows.length <= r) t.rows.push(Array(t.columns.length).fill(''));
        while (t.columns.length <= c) { t.columns.push('Column ' + (t.columns.length + 1)); t.rows.forEach(row => row.push('')); }
        t.rows[r][c] = Cast.toString(a.VALUE); this.publish();
    }
    getCell (a) {
        const t = this.tables[Cast.toString(a.ID)]; if (!t) return '';
        const r = Math.floor(Cast.toNumber(a.ROW)) - 1; const c = Math.floor(Cast.toNumber(a.COL)) - 1;
        return r >= 0 && c >= 0 && t.rows[r] && t.rows[r][c] !== undefined ? t.rows[r][c] : '';
    }
    addRow (a) { const t = this.tables[Cast.toString(a.ID)]; if (t) { t.rows.push(Array(t.columns.length).fill('')); this.publish(); } }
    addColumn (a) { const t = this.tables[Cast.toString(a.ID)]; if (t) { t.columns.push(Cast.toString(a.NAME)); t.rows.forEach(row => row.push('')); this.publish(); } }
    deleteRow (a) { const t = this.tables[Cast.toString(a.ID)]; const n = Math.floor(Cast.toNumber(a.ROW)) - 1; if (t && n >= 0 && n < t.rows.length) { t.rows.splice(n, 1); this.publish(); } }
    deleteTable (a) { delete this.tables[Cast.toString(a.ID)]; this.publish(); }
    tableStat (a) {
        const t = this.tables[Cast.toString(a.ID)]; if (!t) return 0;
        const c = Math.floor(Cast.toNumber(a.COL)) - 1;
        const values = t.rows.map(row => row[c]).filter(value => String(value).trim() !== '').map(Number).filter(Number.isFinite);
        if (!values.length) return 0;
        const stat = Cast.toString(a.STAT);
        if (stat === 'average') return values.reduce((x, y) => x + y, 0) / values.length;
        if (stat === 'minimum') return Math.min(...values);
        if (stat === 'maximum') return Math.max(...values);
        return values.reduce((x, y) => x + y, 0);
    }
    exportCSV (a) {
        const t = this.tables[Cast.toString(a.ID)]; if (!t) return;
        const quote = value => '"' + String(value).replace(/"/g, '""') + '"';
        const csv = [t.columns, ...t.rows].map(row => row.map(quote).join(',')).join('\r\n');
        this.runtime.emit('CUBIX_DATA_EXPORT', {id: t.id, csv});
    }
}
module.exports = Scratch3Data;
