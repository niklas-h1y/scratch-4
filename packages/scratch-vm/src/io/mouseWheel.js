class MouseWheel {
    constructor (runtime) {
        /**
         * Reference to the owning Runtime.
         * @type{!Runtime}
         */
        this.runtime = runtime;
        this._deltaX = 0;
        this._deltaY = 0;
        this._direction = 'none';
    }

    /**
     * Mouse wheel DOM event handler.
     * @param  {object} data Data from DOM event.
     */
    postData (data) {
        this._deltaX = Number(data.deltaX) || 0;
        this._deltaY = Number(data.deltaY) || 0;
        this._direction = this._deltaY < 0 ? 'up' : (this._deltaY > 0 ? 'down' :
            (this._deltaX < 0 ? 'left' : (this._deltaX > 0 ? 'right' : 'none')));
        this.runtime.emit('CUBIX_MOUSE_WHEEL');
        const matchFields = {};
        if (data.deltaY < 0) {
            matchFields.KEY_OPTION = 'up arrow';
        } else if (data.deltaY > 0) {
            matchFields.KEY_OPTION = 'down arrow';
        } else {
            return;
        }

        this.runtime.startHats('event_whenkeypressed', matchFields);
    }
}

module.exports = MouseWheel;
