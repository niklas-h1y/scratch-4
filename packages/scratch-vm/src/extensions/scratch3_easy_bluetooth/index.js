const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const Cast = require('../../util/cast');

const DEFAULT_SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const DEFAULT_RX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
const DEFAULT_TX = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';

class Scratch3EasyBluetooth {
    constructor (runtime) {
        this.runtime = runtime;
        this.device = null;
        this.server = null;
        this.service = null;
        this.rxCharacteristic = null;
        this.txCharacteristic = null;
        this.receivedText = '';
        this.receivedNumber = 0;
        this.receivedRaw = '';
        this.hasNewData = false;
        this.error = '';
        this._handleNotification = this._handleNotification.bind(this);
        this._handleDisconnect = this._handleDisconnect.bind(this);
    }

    getInfo () {
        return {
            id: 'easybluetooth',
            name: 'Easy Bluetooth',
            color1: '#2878C8',
            color2: '#2165AA',
            color3: '#174B82',
            blocks: [
                {opcode: 'connect', blockType: BlockType.COMMAND, text: 'connect to Bluetooth service [SERVICE] receive [RX] send [TX]', arguments: {
                    SERVICE: {type: ArgumentType.STRING, defaultValue: DEFAULT_SERVICE},
                    RX: {type: ArgumentType.STRING, defaultValue: DEFAULT_RX},
                    TX: {type: ArgumentType.STRING, defaultValue: DEFAULT_TX}
                }},
                {opcode: 'disconnect', blockType: BlockType.COMMAND, text: 'disconnect Bluetooth'},
                {opcode: 'connected', blockType: BlockType.BOOLEAN, text: 'Bluetooth connected?'},
                {opcode: 'deviceName', blockType: BlockType.REPORTER, text: 'Bluetooth device name'},
                '---',
                {opcode: 'receivedText', blockType: BlockType.REPORTER, text: 'Bluetooth received text'},
                {opcode: 'receivedNumber', blockType: BlockType.REPORTER, text: 'Bluetooth received number'},
                {opcode: 'receivedData', blockType: BlockType.REPORTER, text: 'Bluetooth received data'},
                {opcode: 'containsText', blockType: BlockType.BOOLEAN, text: 'Bluetooth received data contains [TEXT]?', arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'hello'}
                }},
                {opcode: 'hasNewData', blockType: BlockType.BOOLEAN, text: 'Bluetooth has received new data?'},
                {opcode: 'clearNewData', blockType: BlockType.COMMAND, text: 'clear Bluetooth new data flag'},
                {opcode: 'whenReceived', blockType: BlockType.HAT, text: 'when Bluetooth receives data', isEdgeActivated: false},
                '---',
                {opcode: 'sendText', blockType: BlockType.COMMAND, text: 'send [TEXT] to Bluetooth', arguments: {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'Hello'}
                }},
                {opcode: 'lastError', blockType: BlockType.REPORTER, text: 'Bluetooth error'}
            ]
        };
    }

    _uuid (value) {
        return Cast.toString(value).trim().toLowerCase();
    }

    async connect (args) {
        this.error = '';
        if (!navigator.bluetooth) {
            this.error = 'Web Bluetooth is not available in this browser. Try Chrome or Edge on Android or desktop.';
            return;
        }
        try {
            const serviceUUID = this._uuid(args.SERVICE);
            const rxUUID = this._uuid(args.RX);
            const txUUID = this._uuid(args.TX);
            const optionalServices = [serviceUUID];
            this.device = await navigator.bluetooth.requestDevice({
                acceptAllDevices: true,
                optionalServices
            });
            this.device.removeEventListener('gattserverdisconnected', this._handleDisconnect);
            this.device.addEventListener('gattserverdisconnected', this._handleDisconnect);
            this.server = await this.device.gatt.connect();
            this.service = await this.server.getPrimaryService(serviceUUID);
            this.rxCharacteristic = await this.service.getCharacteristic(rxUUID);
            await this.rxCharacteristic.startNotifications();
            this.rxCharacteristic.removeEventListener('characteristicvaluechanged', this._handleNotification);
            this.rxCharacteristic.addEventListener('characteristicvaluechanged', this._handleNotification);
            this.txCharacteristic = null;
            if (txUUID) {
                try {
                    this.txCharacteristic = await this.service.getCharacteristic(txUUID);
                } catch (e) {
                    this.txCharacteristic = null;
                }
            }
            this.receivedText = '';
            this.receivedRaw = '';
            this.receivedNumber = 0;
            this.hasNewData = false;
            this.runtime.startHats('easybluetooth_whenReceived');
        } catch (e) {
            this.error = e && e.message ? e.message : String(e);
            this._clearConnection();
        }
    }

    _handleNotification (event) {
        const value = event.target.value;
        const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
        this.receivedRaw = Array.from(bytes).join(',');
        try {
            this.receivedText = new TextDecoder('utf-8').decode(bytes);
        } catch (e) {
            this.receivedText = String.fromCharCode.apply(null, bytes);
        }
        const parsed = Number(this.receivedText.trim());
        this.receivedNumber = this.receivedText.trim() !== '' && Number.isFinite(parsed) ? parsed : 0;
        this.hasNewData = true;
        this.runtime.startHats('easybluetooth_whenReceived');
    }

    _handleDisconnect () {
        this._clearConnection();
    }

    _clearConnection () {
        if (this.rxCharacteristic) {
            this.rxCharacteristic.removeEventListener('characteristicvaluechanged', this._handleNotification);
        }
        this.rxCharacteristic = null;
        this.txCharacteristic = null;
        this.service = null;
        this.server = null;
    }

    disconnect () {
        if (this.device && this.device.gatt && this.device.gatt.connected) {
            this.device.gatt.disconnect();
        }
        this._clearConnection();
    }

    connected () {
        return Boolean(this.device && this.device.gatt && this.device.gatt.connected);
    }

    deviceName () {
        return this.device ? this.device.name || '' : '';
    }

    receivedText () {
        return this.receivedText;
    }

    receivedNumber () {
        return this.receivedNumber;
    }

    receivedData () {
        return this.receivedRaw;
    }

    containsText (args) {
        return this.receivedText.includes(Cast.toString(args.TEXT));
    }

    hasNewData () {
        return this.hasNewData;
    }

    clearNewData () {
        this.hasNewData = false;
    }

    async sendText (args) {
        if (!this.connected() || !this.txCharacteristic) {
            this.error = 'Not connected, or the selected send characteristic is unavailable.';
            return;
        }
        try {
            const bytes = new TextEncoder().encode(Cast.toString(args.TEXT));
            if (this.txCharacteristic.writeValueWithResponse) {
                await this.txCharacteristic.writeValueWithResponse(bytes);
            } else {
                await this.txCharacteristic.writeValue(bytes);
            }
            this.error = '';
        } catch (e) {
            this.error = e && e.message ? e.message : String(e);
        }
    }

    lastError () {
        return this.error;
    }
}

module.exports = Scratch3EasyBluetooth;
