import PropTypes from 'prop-types';
import React from 'react';
import VM from '@scratch/scratch-vm';
import styles from './presentation-preview.css';

class PresentationPreview extends React.Component {
    constructor (props) { super(props); this.state = {slides: [], current: 0, presenting: false}; this.handleUpdate = this.handleUpdate.bind(this); this.handleShow = this.handleShow.bind(this); }
    componentDidMount () { this.props.vm.runtime.on('CUBIX_PRESENTATION_UPDATE', this.handleUpdate); this.props.vm.runtime.on('CUBIX_PRESENTATION_SHOW', this.handleShow); }
    componentWillUnmount () { this.props.vm.runtime.removeListener('CUBIX_PRESENTATION_UPDATE', this.handleUpdate); this.props.vm.runtime.removeListener('CUBIX_PRESENTATION_SHOW', this.handleShow); }
    handleUpdate (data) { this.setState({slides: data.slides || [], current: data.current || 0}); }
    handleShow () { this.setState({presenting: true}); }
    move (delta) { this.setState(state => ({current: Math.max(0, Math.min(state.slides.length - 1, state.current + delta))})); }
    render () {
        const slide = this.state.slides[this.state.current];
        return <div className={this.state.presenting ? styles.presenting : styles.root}>
            {!this.state.presenting ? <header className={styles.header}><div><h2>Presentation Tools</h2><p>Build slides with the Presentation Tools blocks.</p></div><span>{this.state.slides.length} slides</span></header> : null}
            {slide ? <><div className={styles.slide} style={{background: slide.background || '#fff'}}><h1>{slide.title}</h1><p>{slide.text}</p></div><nav className={styles.controls}>{this.state.presenting ? <button type='button' onClick={() => this.setState({presenting: false})}>Exit presentation</button> : null}<button type="button" disabled={this.state.current === 0} onClick={() => this.move(-1)}>Previous</button><span>Slide {this.state.current + 1} of {this.state.slides.length}</span><button type="button" disabled={this.state.current >= this.state.slides.length - 1} onClick={() => this.move(1)}>Next</button></nav></> :
            <div className={styles.empty}><strong>No slides yet</strong><p>Load Presentation Tools and use “add slide” to create your first slide.</p></div>}
        </div>;
    }
}
PresentationPreview.propTypes = {vm: PropTypes.instanceOf(VM).isRequired};
export default PresentationPreview;
