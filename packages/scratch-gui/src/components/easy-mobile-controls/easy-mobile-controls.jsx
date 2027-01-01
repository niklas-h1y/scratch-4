import PropTypes from 'prop-types';
import React from 'react';
import VM from '@scratch/scratch-vm';
import styles from './easy-mobile-controls.css';

class EasyMobileControls extends React.Component {
    constructor (props) {
        super(props);
        this.state = {controls: [], visible: false};
        this.handleUpdate = this.handleUpdate.bind(this);
    }

    componentDidMount () {
        this.props.vm.runtime.on('CUBIX_EASY_MOBILE_UPDATE', this.handleUpdate);
    }

    componentWillUnmount () {
        this.props.vm.runtime.removeListener('CUBIX_EASY_MOBILE_UPDATE', this.handleUpdate);
    }

    handleUpdate (data) {
        this.setState({controls: data.controls || [], visible: Boolean(data.visible)});
    }

    emit (event, id) {
        this.props.vm.runtime.emit(event, id);
    }

    renderButton (control, id, label, left, top, size) {
        return <button key={id} className={styles.button} style={{left, top, width: size, height: size}}
            onPointerDown={event => {
                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);
                this.emit('CUBIX_EASY_MOBILE_PRESS', id);
            }}
            onPointerUp={() => this.emit('CUBIX_EASY_MOBILE_RELEASE', id)}
            onPointerCancel={() => this.emit('CUBIX_EASY_MOBILE_RELEASE', id)}
            onLostPointerCapture={() => this.emit('CUBIX_EASY_MOBILE_RELEASE', id)}
            aria-label={label}>{label}</button>;
    }

    render () {
        if (!this.state.visible) return null;
        return <div className={styles.overlay}>
            {this.state.controls.map(control => {
                const left = 'calc(50% + ' + control.x + 'px)';
                const top = 'calc(50% - ' + control.y + 'px)';
                if (control.type === 'button') {
                    return this.renderButton(control, control.name, control.label, left, top, control.size);
                }
                if (control.type === 'dpad') {
                    const s = control.size;
                    return <div key={control.name} className={styles.dpad} style={{left, top, width: s * 3, height: s * 3}}>
                        {['up', 'left', 'right', 'down'].map(direction => {
                            const positions = {up: [1, 0], left: [0, 1], right: [2, 1], down: [1, 2]};
                            const p = positions[direction];
                            const id = control.name + ':' + direction;
                            return this.renderButton(control, id, direction === 'up' ? '▲' : direction === 'down' ? '▼' : direction === 'left' ? '◀' : '▶',
                                p[0] * s + s / 2, p[1] * s + s / 2, s);
                        })}
                    </div>;
                }
                return <Joystick key={control.name} control={control} vm={this.props.vm} />;
            })}
        </div>;
    }
}

class Joystick extends React.Component {
    constructor (props) {
        super(props);
        this.state = {x: 0, y: 0};
        this.update = this.update.bind(this);
        this.release = this.release.bind(this);
    }
    update (event) {
        const rect = event.currentTarget.getBoundingClientRect();
        const radius = rect.width / 2;
        const x = Math.max(-1, Math.min(1, (event.clientX - rect.left - radius) / (radius * 0.7)));
        const y = Math.max(-1, Math.min(1, (event.clientY - rect.top - radius) / (radius * 0.7)));
        const length = Math.sqrt(x * x + y * y) || 1;
        const nx = Math.min(1, 1 / length) * x;
        const ny = Math.min(1, 1 / length) * y;
        this.setState({x: nx, y: ny});
        this.props.vm.runtime.emit('CUBIX_EASY_MOBILE_JOYSTICK', this.props.control.name, nx, ny);
    }
    release () {
        this.setState({x: 0, y: 0});
        this.props.vm.runtime.emit('CUBIX_EASY_MOBILE_JOYSTICK', this.props.control.name, 0, 0);
    }
    render () {
        const size = this.props.control.size;
        return <div className={styles.joystick} style={{left: 'calc(50% + ' + this.props.control.x + 'px)',
            top: 'calc(50% - ' + this.props.control.y + 'px)', width: size, height: size}}
            onPointerDown={event => {event.currentTarget.setPointerCapture(event.pointerId); this.update(event);}}
            onPointerMove={event => {if (event.buttons) this.update(event);}}
            onPointerUp={this.release} onPointerCancel={this.release}>
            <span style={{transform: 'translate(' + this.state.x * size * 0.28 + 'px,' + this.state.y * size * 0.28 + 'px)'}} />
        </div>;
    }
}

EasyMobileControls.propTypes = {vm: PropTypes.instanceOf(VM).isRequired};
export default EasyMobileControls;
