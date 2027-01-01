import PropTypes from 'prop-types';
import React from 'react';
import VM from '@scratch/scratch-vm';
import styles from './data-preview.css';

class DataPreview extends React.Component {
    constructor (props) { super(props); this.state = {tables: {}}; this.handleUpdate = this.handleUpdate.bind(this); this.handleExport = this.handleExport.bind(this); }
    componentDidMount () { this.props.vm.runtime.on('CUBIX_DATA_UPDATE', this.handleUpdate); this.props.vm.runtime.on('CUBIX_DATA_EXPORT', this.handleExport); }
    componentWillUnmount () { this.props.vm.runtime.removeListener('CUBIX_DATA_UPDATE', this.handleUpdate); this.props.vm.runtime.removeListener('CUBIX_DATA_EXPORT', this.handleExport); }
    handleUpdate (tables) { this.setState({tables}); }
    handleExport (data) {
        const blob = new Blob([data.csv], {type: 'text/csv;charset=utf-8;'});
        const url = URL.createObjectURL(blob); const link = document.createElement('a');
        link.href = url; link.download = (data.id || 'cubix-table') + '.csv'; link.click(); URL.revokeObjectURL(url);
    }
    render () {
        const ids = Object.keys(this.state.tables);
        return <div className={styles.root}>
            <header className={styles.header}><div><h2>Data &amp; Spreadsheet</h2><p>Tables created by your project appear here.</p></div><span>{ids.length} tables</span></header>
            {ids.length ? ids.map(id => {
                const table = this.state.tables[id];
                return <section className={styles.tableCard} key={id}><h3>{id}</h3><div className={styles.tableScroll}><table><thead><tr>{table.columns.map((name, i) => <th key={i}>{name}</th>)}</tr></thead><tbody>{table.rows.map((row, ri) => <tr key={ri}>{table.columns.map((col, ci) => <td key={ci}>{row[ci] || ''}</td>)}</tr>)}</tbody></table></div></section>;
            }) : <div className={styles.empty}><strong>No tables yet</strong><p>Load Data &amp; Spreadsheet and use the “create table” block to get started.</p></div>}
        </div>;
    }
}
DataPreview.propTypes = {vm: PropTypes.instanceOf(VM).isRequired};
export default DataPreview;
