import PropTypes from 'prop-types';
import React from 'react';
import VM from '@scratch/scratch-vm';

import styles from './html5-preview.css';

const escapeHTML = value => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const buildPreviewDocument = (html, css, title) => {
    const safeCSS = String(css).replace(/<\\/style/gi, '<\\\\/style');
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; worker-src 'none';">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHTML(title)}</title>
<style>${safeCSS}</style>
</head>
<body>
${html}
<script>
(function () {
    document.addEventListener('click', function (event) {
        var anchor = event.target.closest && event.target.closest('a');
        if (anchor) event.preventDefault();
    });
    document.addEventListener('submit', function (event) {
        event.preventDefault();
    });
    window.addEventListener('message', function (event) {
        if (event.source !== parent || !event.data ||
            event.data.channel !== 'cubix-html5' || event.data.type !== 'run') return;
        var script = document.createElement('script');
        script.textContent = String(event.data.code || '');
        document.body.appendChild(script);
    });
})();
</script>
</body>
</html>`;
};

class HTML5Preview extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            html: '',
            css: 'body { font-family: sans-serif; }',
            title: 'HTML5 Preview'
        };
        this.iframe = null;
        this.iframeLoaded = false;
        this.pendingScripts = [];
        this.setIframe = this.setIframe.bind(this);
        this.handleFrameLoad = this.handleFrameLoad.bind(this);
        this.handleSetHTML = this.handleSetHTML.bind(this);
        this.handleSetCSS = this.handleSetCSS.bind(this);
        this.handleRunJavaScript = this.handleRunJavaScript.bind(this);
        this.handleSetTitle = this.handleSetTitle.bind(this);
        this.handleClear = this.handleClear.bind(this);
    }

    componentDidMount () {
        const runtime = this.props.vm.runtime;
        runtime.on('HTML5_SET_HTML', this.handleSetHTML);
        runtime.on('HTML5_SET_CSS', this.handleSetCSS);
        runtime.on('HTML5_RUN_JAVASCRIPT', this.handleRunJavaScript);
        runtime.on('HTML5_SET_TITLE', this.handleSetTitle);
        runtime.on('HTML5_CLEAR_PREVIEW', this.handleClear);
    }

    componentWillUnmount () {
        const runtime = this.props.vm.runtime;
        runtime.removeListener('HTML5_SET_HTML', this.handleSetHTML);
        runtime.removeListener('HTML5_SET_CSS', this.handleSetCSS);
        runtime.removeListener('HTML5_RUN_JAVASCRIPT', this.handleRunJavaScript);
        runtime.removeListener('HTML5_SET_TITLE', this.handleSetTitle);
        runtime.removeListener('HTML5_CLEAR_PREVIEW', this.handleClear);
    }

    setIframe (element) {
        this.iframe = element;
    }

    handleFrameLoad () {
        this.iframeLoaded = true;
        const queued = this.pendingScripts;
        this.pendingScripts = [];
        queued.forEach(code => this.sendJavaScript(code));
    }

    handleSetHTML (html) {
        this.iframeLoaded = false;
        this.setState({html: String(html)});
    }

    handleSetCSS (css) {
        this.iframeLoaded = false;
        this.setState({css: String(css)});
    }

    handleRunJavaScript (code) {
        if (!this.iframeLoaded || !this.iframe || !this.iframe.contentWindow) {
            this.pendingScripts.push(String(code));
            return;
        }
        this.sendJavaScript(code);
    }

    sendJavaScript (code) {
        if (this.iframe && this.iframe.contentWindow) {
            this.iframe.contentWindow.postMessage({
                channel: 'cubix-html5',
                type: 'run',
                code: String(code)
            }, '*');
        }
    }

    handleSetTitle (title) {
        this.setState({title: String(title)});
    }

    handleClear () {
        this.iframeLoaded = false;
        this.pendingScripts = [];
        this.setState({
            html: '',
            css: '',
            title: 'HTML5 Preview'
        });
    }

    render () {
        return (
            <div className={styles.preview}>
                <div className={styles.toolbar}>
                    <strong>{this.state.title || 'HTML5 Preview'}</strong>
                    <span className={styles.security}>JavaScript enabled · Network blocked</span>
                </div>
                <iframe
                    ref={this.setIframe}
                    className={styles.frame}
                    title="Cubix HTML5 preview"
                    sandbox="allow-scripts"
                    referrerPolicy="no-referrer"
                    srcDoc={buildPreviewDocument(this.state.html, this.state.css, this.state.title)}
                    onLoad={this.handleFrameLoad}
                />
            </div>
        );
    }
}

HTML5Preview.propTypes = {
    vm: PropTypes.instanceOf(VM).isRequired
};

export default HTML5Preview;
