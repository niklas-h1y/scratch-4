import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import VM from '@scratch/scratch-vm';

import Box from '../box/box.jsx';
import {STAGE_DISPLAY_SIZES} from '../../lib/layout-constants.js';
import StageHeader from '../../containers/stage-header.jsx';
import Stage from '../../containers/stage.jsx';
import Loader from '../loader/loader.jsx';
import HTML5Preview from '../html5-preview/html5-preview.jsx';
import ChartPreview from '../chart-preview/chart-preview.jsx';
import DataPreview from '../data-preview/data-preview.jsx';
import PresentationPreview from '../presentation-preview/presentation-preview.jsx';
import Cubix3DPreview from '../cubix3d-preview/cubix3d-preview.jsx';

import styles from './stage-wrapper.css';

class StageWrapperComponent extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            activeView: 'stage',
            html5Loaded: props.vm.extensionManager.isExtensionLoaded('html5'),
            chartsLoaded: props.vm.extensionManager.isExtensionLoaded('charts'),
            dataLoaded: props.vm.extensionManager.isExtensionLoaded('cubixdata'),
            presentationLoaded: props.vm.extensionManager.isExtensionLoaded('cubixpresentation'),
            cubix3dLoaded: props.vm.extensionManager.isExtensionLoaded('cubix3d')
        };
        this.handleExtensionAdded = this.handleExtensionAdded.bind(this);
    }

    componentDidMount () {
        this.props.vm.addListener('EXTENSION_ADDED', this.handleExtensionAdded);
    }

    componentWillUnmount () {
        this.props.vm.removeListener('EXTENSION_ADDED', this.handleExtensionAdded);
    }

    handleExtensionAdded (categoryInfo) {
        if (categoryInfo.id === 'html5') this.setState({html5Loaded: true});
        if (categoryInfo.id === 'charts') this.setState({chartsLoaded: true});
        if (categoryInfo.id === 'cubixdata') this.setState({dataLoaded: true});
        if (categoryInfo.id === 'cubixpresentation') this.setState({presentationLoaded: true});
        if (categoryInfo.id === 'cubix3d') this.setState({cubix3dLoaded: true});
    }

    render () {
        const {
            ariaLabel,
            ariaRole,
            isCreating,
            isFullScreen,
            isRtl,
            isRendererSupported,
            loading,
            manuallySaveThumbnails,
            onSetManualThumbnail,
            onSetManualThumbnailButtonClick,
            onUpdateProjectThumbnail,
            username,
            userOwnsProject,
            stageSize,
            showNewFeatureCallouts,
            vm,
            showHTML5Preview
        } = this.props;
        const htmlPreviewEnabled = showHTML5Preview && this.state.html5Loaded && !isFullScreen;
        const chartsPreviewEnabled = this.state.chartsLoaded && !isFullScreen;
        const dataPreviewEnabled = this.state.dataLoaded && !isFullScreen;
        const presentationPreviewEnabled = this.state.presentationLoaded && !isFullScreen;
        const cubix3dPreviewEnabled = this.state.cubix3dLoaded && !isFullScreen;
        const anyPreviewEnabled = htmlPreviewEnabled || chartsPreviewEnabled || dataPreviewEnabled || presentationPreviewEnabled || cubix3dPreviewEnabled;
        const showStage = !anyPreviewEnabled || this.state.activeView === 'stage';
        return (
            <Box
                className={classNames(
                    styles.stageWrapper,
                    {[styles.fullScreen]: isFullScreen}
                )}
                dir={isRtl ? 'rtl' : 'ltr'}
                role={ariaRole}
                aria-label={ariaLabel}
                element="section"
            >
                <Box className={styles.stageMenuWrapper}>
                    <StageHeader
                        manuallySaveThumbnails={manuallySaveThumbnails}
                        onSetManualThumbnail={onSetManualThumbnail}
                        onSetManualThumbnailButtonClick={onSetManualThumbnailButtonClick}
                        username={username}
                        userOwnsProject={userOwnsProject}
                        loadingOrCreating={loading || isCreating}
                        onUpdateProjectThumbnail={onUpdateProjectThumbnail}
                        showNewFeatureCallouts={showNewFeatureCallouts}
                        stageSize={stageSize}
                        vm={vm}
                    />
                </Box>
                {anyPreviewEnabled ? <div className={styles.previewTabs} role="tablist" aria-label="Preview">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={showStage}
                        className={classNames(styles.previewTab, {[styles.activePreviewTab]: showStage})}
                        onClick={() => this.setState({activeView: 'stage'})}
                    >
                        Stage
                    </button>
                    {htmlPreviewEnabled ? <button
                        type="button"
                        role="tab"
                        aria-selected={this.state.activeView === 'html5'}
                        className={classNames(styles.previewTab, {[styles.activePreviewTab]: this.state.activeView === 'html5'})}
                        onClick={() => this.setState({activeView: 'html5'})}
                    >HTML Preview</button> : null}
                    {dataPreviewEnabled ? <button type="button" role="tab" aria-selected={this.state.activeView === 'data'} className={classNames(styles.previewTab, {[styles.activePreviewTab]: this.state.activeView === 'data'})} onClick={() => this.setState({activeView: 'data'})}>Spreadsheet</button> : null}
                    {cubix3dPreviewEnabled ? <button type="button" role="tab" aria-selected={this.state.activeView === 'cubix3d'} className={classNames(styles.previewTab, {[styles.activePreviewTab]: this.state.activeView === 'cubix3d'})} onClick={() => this.setState({activeView: 'cubix3d'})}>3D Preview</button> : null}
                    {presentationPreviewEnabled ? <button type="button" role="tab" aria-selected={this.state.activeView === 'presentation'} className={classNames(styles.previewTab, {[styles.activePreviewTab]: this.state.activeView === 'presentation'})} onClick={() => this.setState({activeView: 'presentation'})}>Presentation</button> : null}
                    {chartsPreviewEnabled ? <button
                        type="button"
                        role="tab"
                        aria-selected={this.state.activeView === 'charts'}
                        className={classNames(styles.previewTab, {[styles.activePreviewTab]: this.state.activeView === 'charts'})}
                        onClick={() => this.setState({activeView: 'charts'})}
                    >Charts</button> : null}
                </div> : null}
                <Box
                    className={styles.stageCanvasWrapper}
                    style={{display: showStage ? 'block' : 'none'}}
                    aria-hidden={!showStage}
                >
                    {isRendererSupported ? <Stage stageSize={stageSize} vm={vm} /> : null}
                </Box>
                {htmlPreviewEnabled ? <div
                    className={styles.htmlPreviewWrapper}
                    style={{display: this.state.activeView === 'html5' ? 'block' : 'none'}}
                    aria-hidden={this.state.activeView !== 'html5'}
                ><HTML5Preview vm={vm} /></div> : null}
                {dataPreviewEnabled ? <div className={styles.htmlPreviewWrapper} style={{display: this.state.activeView === 'data' ? 'block' : 'none'}} aria-hidden={this.state.activeView !== 'data'}><DataPreview vm={vm} /></div> : null}
                {cubix3dPreviewEnabled ? <div className={styles.htmlPreviewWrapper} style={{display: this.state.activeView === 'cubix3d' ? 'block' : 'none'}} aria-hidden={this.state.activeView !== 'cubix3d'}><Cubix3DPreview vm={vm} /></div> : null}
                {presentationPreviewEnabled ? <div className={styles.htmlPreviewWrapper} style={{display: this.state.activeView === 'presentation' ? 'block' : 'none'}} aria-hidden={this.state.activeView !== 'presentation'}><PresentationPreview vm={vm} /></div> : null}
                {chartsPreviewEnabled ? <div
                    className={styles.htmlPreviewWrapper}
                    style={{display: this.state.activeView === 'charts' ? 'block' : 'none'}}
                    aria-hidden={this.state.activeView !== 'charts'}
                ><ChartPreview vm={vm} /></div> : null}
                {loading ? <Loader isFullScreen={isFullScreen} /> : null}
            </Box>
        );
    }
}

StageWrapperComponent.propTypes = {
    ariaLabel: PropTypes.string,
    ariaRole: PropTypes.string,
    isCreating: PropTypes.bool,
    isFullScreen: PropTypes.bool,
    isRendererSupported: PropTypes.bool.isRequired,
    showHTML5Preview: PropTypes.bool,
    isRtl: PropTypes.bool.isRequired,
    loading: PropTypes.bool,
    manuallySaveThumbnails: PropTypes.bool,
    onSetManualThumbnail: PropTypes.func,
    onSetManualThumbnailButtonClick: PropTypes.func,
    showNewFeatureCallouts: PropTypes.bool,
    username: PropTypes.string,
    userOwnsProject: PropTypes.bool,
    onUpdateProjectThumbnail: PropTypes.func,
    stageSize: PropTypes.oneOf(Object.keys(STAGE_DISPLAY_SIZES)).isRequired,
    vm: PropTypes.instanceOf(VM).isRequired
};

export default StageWrapperComponent;
