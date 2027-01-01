import PropTypes from 'prop-types';
import React from 'react';
import VM from '@scratch/scratch-vm';
import styles from './raycasting-preview.css';

class RaycastingPreview extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            rays: [],
            renderEnabled: false,
            loaded: props.vm.extensionManager.isExtensionLoaded('raycasting')
        };
        this.canvas = null;
        this.handleUpdate = this.handleUpdate.bind(this);
        this.handleExtensionAdded = this.handleExtensionAdded.bind(this);
        this.draw = this.draw.bind(this);
        this.resizeObserver = null;
    }

    componentDidMount () {
        this.props.vm.runtime.on('CUBIX_RAYCAST_UPDATE', this.handleUpdate);
        this.props.vm.addListener('EXTENSION_ADDED', this.handleExtensionAdded);
        if (typeof ResizeObserver !== 'undefined' && this.canvas && this.canvas.parentElement) {
            this.resizeObserver = new ResizeObserver(this.draw);
            this.resizeObserver.observe(this.canvas.parentElement);
        }
        this.draw();
    }

    componentDidUpdate () {
        this.draw();
    }

    componentWillUnmount () {
        this.props.vm.runtime.removeListener('CUBIX_RAYCAST_UPDATE', this.handleUpdate);
        this.props.vm.removeListener('EXTENSION_ADDED', this.handleExtensionAdded);
        if (this.resizeObserver) this.resizeObserver.disconnect();
    }

    handleExtensionAdded (categoryInfo) {
        if (categoryInfo.id === 'raycasting') this.setState({loaded: true});
    }

    handleUpdate (data) {
        this.setState({
            rays: data.rays || [],
            renderEnabled: Boolean(data.renderEnabled)
        });
    }

    draw () {
        if (!this.canvas) return;
        const canvas = this.canvas;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(1, rect.width);
        const height = Math.max(1, rect.height);
        const ratio = window.devicePixelRatio || 1;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, width, height);
        if (!this.state.renderEnabled || !this.state.rays.length) return;

        const columnWidth = width / this.state.rays.length;
        this.state.rays.forEach((ray, index) => {
            const distance = Math.max(0.05, ray.distance || 0.05);
            const wallHeight = Math.min(height * 1.8, height * 0.82 / distance);
            const top = (height - wallHeight) / 2;
            const code = (ray.wall || '1').charCodeAt(0);
            const hue = (code * 37 + 255) % 360;
            const light = Math.max(18, Math.min(68, 62 - distance * 5 - (ray.side ? 12 : 0)));
            ctx.fillStyle = 'hsl(' + hue + ', 48%, ' + light + '%)';
            ctx.fillRect(index * columnWidth, top, Math.ceil(columnWidth + 0.5), wallHeight);
            ctx.fillStyle = 'rgba(10, 12, 24, 0.22)';
            ctx.fillRect(index * columnWidth, top, Math.ceil(columnWidth + 0.5), 1);
        });
    }

    render () {
        if (!this.state.loaded) return null;
        return <canvas ref={node => { this.canvas = node; }} className={styles.canvas} />;
    }
}

RaycastingPreview.propTypes = {vm: PropTypes.instanceOf(VM).isRequired};
export default RaycastingPreview;
