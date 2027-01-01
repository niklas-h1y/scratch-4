import PropTypes from 'prop-types';
import React from 'react';
import VM from '@scratch/scratch-vm';
import styles from './cubix3d-preview.css';

const rotate = (point, object) => {
    let [x, y, z] = point;
    const rx = object.rx * Math.PI / 180;
    const ry = object.ry * Math.PI / 180;
    const rz = object.rz * Math.PI / 180;
    let nextY = y * Math.cos(rx) - z * Math.sin(rx);
    let nextZ = y * Math.sin(rx) + z * Math.cos(rx);
    y = nextY; z = nextZ;
    let nextX = x * Math.cos(ry) + z * Math.sin(ry);
    nextZ = -x * Math.sin(ry) + z * Math.cos(ry);
    x = nextX; z = nextZ;
    nextX = x * Math.cos(rz) - y * Math.sin(rz);
    nextY = x * Math.sin(rz) + y * Math.cos(rz);
    return [nextX + object.x, nextY + object.y, z + object.z];
};

class Cubix3DPreview extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            scene: {objects: {}, camera: {yaw: -0.55, pitch: 0.35, zoom: 1}},
            loaded: props.vm.extensionManager.isExtensionLoaded('cubix3d')
        };
        this.canvas = null;
        this.drag = null;
        this.handleUpdate = this.handleUpdate.bind(this);
        this.draw = this.draw.bind(this);
        this.resizeObserver = null;
    }

    componentDidMount () {
        this.props.vm.runtime.on('CUBIX_3D_UPDATE', this.handleUpdate);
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
        this.props.vm.runtime.removeListener('CUBIX_3D_UPDATE', this.handleUpdate);
        this.props.vm.removeListener('EXTENSION_ADDED', this.handleExtensionAdded);
        if (this.resizeObserver) this.resizeObserver.disconnect();
    }

    handleExtensionAdded (categoryInfo) {
        if (categoryInfo.id === 'cubix3d') this.setState({loaded: true});
    }

    handleUpdate (scene) {
        this.setState({scene});
    }

    project (point, width, height, camera) {
        const cy = Math.cos(camera.yaw);
        const sy = Math.sin(camera.yaw);
        const cp = Math.cos(camera.pitch);
        const sp = Math.sin(camera.pitch);
        const x = point[0] * cy - point[2] * sy;
        const z = point[0] * sy + point[2] * cy;
        const y = point[1] * cp - z * sp;
        const depth = point[1] * sp + z * cp;
        const perspective = 520 / Math.max(100, 520 + depth);
        const scale = Math.min(width, height) * 0.72 * camera.zoom * perspective / 100;
        return {x: width / 2 + x * scale, y: height / 2 - y * scale, depth};
    }

    draw () {
        const canvas = this.canvas;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(1, rect.width);
        const height = Math.max(1, rect.height);
        const ratio = window.devicePixelRatio || 1;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, width, height);
        const camera = this.state.scene.camera || {yaw: -0.55, pitch: 0.35, zoom: 1};
        const origin = this.project([0, 0, 0], width, height, camera);
        ctx.strokeStyle = 'rgba(80, 130, 190, 0.18)';
        ctx.lineWidth = 1;
        for (let i = -5; i <= 5; i++) {
            const a = this.project([i * 40, 0, -200], width, height, camera);
            const b = this.project([i * 40, 0, 200], width, height, camera);
            const c = this.project([-200, 0, i * 40], width, height, camera);
            const d = this.project([200, 0, i * 40], width, height, camera);
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(40, 90, 150, 0.55)';
        ctx.font = '12px Arial';
        ctx.fillText('X', origin.x + 82, origin.y + 4);
        ctx.fillText('Z', origin.x + 4, origin.y + 82);
        const faces = [];
        Object.keys(this.state.scene.objects || {}).forEach(id => {
            const object = this.state.scene.objects[id];
            const s = object.size / 2;
            if (object.type === 'sphere') {
                const center = this.project([object.x, object.y, object.z], width, height, camera);
                const edge = this.project([object.x + s, object.y, object.z], width, height, camera);
                faces.push({depth: center.depth, sphere: true, center, radius: Math.max(2, Math.abs(edge.x - center.x)), color: object.color, id});
            } else {
                const vertices = [
                    [-s,-s,-s],[s,-s,-s],[s,s,-s],[-s,s,-s],
                    [-s,-s,s],[s,-s,s],[s,s,s],[-s,s,s]
                ].map(vertex => this.project(rotate(vertex, object), width, height, camera));
                const faceDefs = [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]];
                faceDefs.forEach((indices, index) => {
                    const pts = indices.map(i => vertices[i]);
                    faces.push({depth: pts.reduce((sum, p) => sum + p.depth, 0) / 4, pts, color: object.color, shade: [0.72, 1.12, 0.88, 0.96, 0.62, 0.82][index], id});
                });
            }
        });
        faces.sort((a, b) => b.depth - a.depth);
        faces.forEach(face => {
            if (face.sphere) {
                const g = ctx.createRadialGradient(face.center.x - face.radius * .3, face.center.y - face.radius * .35, 2, face.center.x, face.center.y, face.radius);
                g.addColorStop(0, '#ffffff');
                g.addColorStop(.22, face.color);
                g.addColorStop(1, '#173b70');
                ctx.beginPath(); ctx.arc(face.center.x, face.center.y, face.radius, 0, Math.PI * 2);
                ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#183d70'; ctx.lineWidth = 1.5; ctx.stroke();
            } else {
                const hex = face.color.replace('#', '');
                const r = parseInt(hex.slice(0, 2), 16);
                const g = parseInt(hex.slice(2, 4), 16);
                const b = parseInt(hex.slice(4, 6), 16);
                const shade = face.shade;
                ctx.beginPath(); ctx.moveTo(face.pts[0].x, face.pts[0].y);
                face.pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y)); ctx.closePath();
                ctx.fillStyle = 'rgb(' + [r,g,b].map(v => Math.max(0, Math.min(255, Math.round(v * shade))).toString()).join(',') + ')';
                ctx.fill(); ctx.strokeStyle = '#183d70'; ctx.lineWidth = 1.5; ctx.stroke();
            }
        });
        if (!Object.keys(this.state.scene.objects || {}).length) {
        }
    }

    handlePointerDown (event) {
        this.drag = {x: event.clientX, y: event.clientY};
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    handlePointerMove (event) {
        if (!this.drag) return;
        const dx = event.clientX - this.drag.x;
        const dy = event.clientY - this.drag.y;
        this.drag = {x: event.clientX, y: event.clientY};
        const camera = this.state.scene.camera || {yaw: -0.55, pitch: 0.35, zoom: 1};
        this.setState({scene: {...this.state.scene, camera: {
            ...camera, yaw: camera.yaw + dx * .008,
            pitch: Math.max(-1.35, Math.min(1.35, camera.pitch + dy * .008))
        }}});
    }

    handlePointerUp () {
        this.drag = null;
    }

    handleWheel (event) {
        event.preventDefault();
        const camera = this.state.scene.camera || {yaw: -0.55, pitch: 0.35, zoom: 1};
        this.setState({scene: {...this.state.scene, camera: {
            ...camera, zoom: Math.max(.25, Math.min(3, camera.zoom * (event.deltaY < 0 ? 1.1 : .9)))
        }}});
    }

    render () {
        if (!this.state.loaded) return null;
        return <canvas
                ref={node => { this.canvas = node; }}
                className={styles.canvas}
                onPointerDown={event => this.handlePointerDown(event)}
                onPointerMove={event => this.handlePointerMove(event)}
                onPointerUp={() => this.handlePointerUp()}
                onPointerCancel={() => this.handlePointerUp()}
                onWheel={event => this.handleWheel(event)}
            />;
    }
}

Cubix3DPreview.propTypes = {vm: PropTypes.instanceOf(VM).isRequired};
export default Cubix3DPreview;
