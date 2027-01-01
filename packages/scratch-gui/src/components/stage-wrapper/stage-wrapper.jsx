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

import styles from './stage-wrapper.css';

class StageWrapperComponent extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            activeView: 'stage',
            html5Loaded: props.vm.extensionManager.isExtensionLoaded('html5')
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
        if (categoryInfo.id === 'html5') {
            this.setState({html5Loaded: true});
        }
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
        const previewEnabled = showHTML5Preview && this.state.html5Loaded && !isFullScreen;
        const showStage = !previewEnabled || this.state.activeView === 'stage';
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
                {previewEnabled ? <div className={styles.previewTabs} role="tablist" aria-label="Preview">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={showStage}
                        className={classNames(styles.previewTab, {[styles.activePreviewTab]: showStage})}
                        onClick={() => this.setState({activeView: 'stage'})}
                    >
                        Stage
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={!showStage}
                        className={classNames(styles.previewTab, {[styles.activePreviewTab]: !showStage})}
                        onClick={() => this.setState({activeView: 'html5'})}
                    >
                        HTML Preview
                    </button>
                </div> : null}
                <Box
                    className={styles.stageCanvasWrapper}
                    style={{display: showStage ? 'block' : 'none'}}
                    aria-hidden={!showStage}
                >
                    {isRendererSupported ? <Stage stageSize={stageSize} vm={vm} /> : null}
                </Box>
                {previewEnabled ? <div
                    className={styles.htmlPreviewWrapper}
                    style={{display: showStage ? 'none' : 'block'}}
                    aria-hidden={showStage}
                >
                    <HTML5Preview vm={vm} />
                </div> : null}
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
