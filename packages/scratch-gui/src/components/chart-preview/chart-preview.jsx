import PropTypes from 'prop-types';
import React from 'react';
import VM from '@scratch/scratch-vm';
import styles from './chart-preview.css';

const palette = ['#3978D4', '#E49A35', '#37A58B', '#A66AD1', '#D65A91', '#6D9ECA'];

const PieSlice = ({start, end, color}) => {
    const point = angle => [100 + 82 * Math.cos(angle), 100 + 82 * Math.sin(angle)];
    const a = point(start);
    const b = point(end);
    const large = end - start > Math.PI ? 1 : 0;
    const d = end - start >= Math.PI * 2 - 0.001 ? 'M 100 100 m -82 0 a 82 82 0 1 0 164 0 a 82 82 0 1 0 -164 0' :
        'M 100 100 L ' + a.join(' ') + ' A 82 82 0 ' + large + ' 1 ' + b.join(' ') + ' Z';
    return <path d={d} fill={color} stroke="#fff" strokeWidth="1.5" />;
};
PieSlice.propTypes = {start: PropTypes.number, end: PropTypes.number, color: PropTypes.string};

const Chart = ({chart}) => {
    const points = chart.points || [];
    const max = Math.max(1, ...points.map(p => Math.max(0, p.value)));
    if (chart.type === 'pie') {
        const total = points.reduce((sum, p) => sum + Math.max(0, p.value), 0);
        let angle = -Math.PI / 2;
        return <article className={styles.chartCard}><h3>{chart.title}</h3>
            {total > 0 ? <svg viewBox="0 0 200 200" role="img" aria-label={chart.title}>
                {points.map((p, i) => {
                    const start = angle;
                    angle += Math.max(0, p.value) / total * Math.PI * 2;
                    return <PieSlice key={i} start={start} end={angle} color={palette[i % palette.length]} />;
                })}
            </svg> : <p className={styles.empty}>Add positive values to display this pie chart.</p>}
            <div className={styles.legend}>{points.map((p, i) => <span key={i}><i style={{background: palette[i % palette.length]}} />{p.label}: {p.value}</span>)}</div>
        </article>;
    }
    const coords = points.map((p, i) => ({
        x: points.length < 2 ? 110 : 42 + i * (296 / (points.length - 1)),
        y: 190 - Math.max(0, p.value) / max * 145
    }));
    return <article className={styles.chartCard}><h3>{chart.title}</h3>
        <svg viewBox="0 0 380 250" role="img" aria-label={chart.title}>
            <path d="M 38 20 V 195 H 350" fill="none" stroke="#8792A5" strokeWidth="1.5" />
            {chart.type === 'line' ? <polyline points={coords.map(p => p.x + ',' + p.y).join(' ')} fill="none" stroke="#3978D4" strokeWidth="3" /> : null}
            {points.map((p, i) => chart.type === 'line' ?
                <circle key={i} cx={coords[i].x} cy={coords[i].y} r="5" fill="#3978D4" /> :
                <rect key={i} x={coords[i].x - Math.min(24, 140 / Math.max(1, points.length)) / 2}
                    y={coords[i].y} width={Math.min(24, 140 / Math.max(1, points.length))}
                    height={190 - coords[i].y} rx="3" fill={palette[i % palette.length]} />)}
            {points.map((p, i) => <text key={i} x={coords[i].x} y="210" textAnchor="middle" fontSize="10" fill="currentColor">{p.label.slice(0, 12)}</text>)}
            <text x="195" y="240" textAnchor="middle" fontSize="11" fill="currentColor">{chart.xLabel}</text>
            <text x="12" y="16" fontSize="11" fill="currentColor">{chart.yLabel}</text>
        </svg>
    </article>;
};
Chart.propTypes = {chart: PropTypes.object.isRequired};

class ChartPreview extends React.Component {
    constructor (props) {
        super(props);
        this.state = {charts: {}};
        this.handleUpdate = charts => this.setState({charts: charts || {}});
    }
    componentDidMount () {
        this.props.vm.runtime.on('CUBIX_CHARTS_UPDATE', this.handleUpdate);
    }
    componentWillUnmount () {
        this.props.vm.runtime.removeListener('CUBIX_CHARTS_UPDATE', this.handleUpdate);
    }
    render () {
        const charts = Object.keys(this.state.charts).map(id => this.state.charts[id]);
        return <div className={styles.preview}>
            <header className={styles.header}>Charts Preview <span>{charts.length} chart{charts.length === 1 ? '' : 's'}</span></header>
            {charts.length ? <div className={styles.grid}>{charts.map(chart => <Chart key={chart.id} chart={chart} />)}</div> :
                <div className={styles.empty}>Create a chart with the Charts extension to see it here.</div>}
        </div>;
    }
}
ChartPreview.propTypes = {vm: PropTypes.instanceOf(VM).isRequired};
export default ChartPreview;
