import PropTypes from 'prop-types';
import React from 'react';
import {connect} from 'react-redux';

import styles from './tips-library.css';
import {closeTipsLibrary} from '../reducers/modals';

const hasType = (blocks, type) => blocks.some(block => block.type === type);
const descendants = block => block && block.getDescendants ? block.getDescendants(false) : [];
const hasNested = (blocks, parentType, childType) => blocks.some(block =>
    block.type === parentType && descendants(block).some(child => child.type === childType)
);
const keyName = block => String(
    block.getFieldValue('KEY_OPTION') || block.getFieldValue('KEY') || ''
).toLowerCase();
const hasKeyCondition = (blocks, key) => blocks.some(block =>
    block.type === 'sensing_keypressed' && keyName(block).indexOf(key) !== -1
);
const hasIfForKey = (blocks, key, actionType) => blocks.some(block =>
    block.type === 'control_if' &&
    descendants(block).some(child => child.type === 'sensing_keypressed' && keyName(child).indexOf(key) !== -1) &&
    descendants(block).some(child => child.type === actionType)
);
const workspaceIsUsable = workspace => Boolean(workspace &&
    (typeof workspace.isDisposed !== 'function' || !workspace.isDisposed()) &&
    typeof workspace.getAllBlocks === 'function'
);
const allBlocks = () => {
    const workspace = window.__cubixTutorialWorkspace;
    return workspaceIsUsable(workspace) ? workspace.getAllBlocks(false) : [];
};
const lessonData = [
    {
        title: '1. Navigation',
        subtitle: 'Build your first working script',
        intro: 'Complete each task in the editor behind this panel. Cubix checks your blocks automatically and marks each task complete.',
        skip: true,
        steps: [
            {
                title: 'Add a movement block',
                text: 'Open Motion. Drag a “move 10 steps” block into the coding workspace.',
                hint: 'Look for the blue Motion category.',
                check: () => hasType(allBlocks(), 'motion_movesteps')
            },
            {
                title: 'Add the green flag',
                text: 'Drag “when green flag clicked” into the workspace and snap the move block underneath it.',
                hint: 'The green-flag hat block is in Events.',
                check: () => {
                    const blocks = allBlocks();
                    return blocks.some(b => b.type === 'event_whenflagclicked' &&
                        descendants(b).some(child => child.type === 'motion_movesteps'));
                }
            },
            {
                title: 'Run your script',
                text: 'Click the green flag above the stage. Your sprite should move.',
                hint: 'The green flag is above the stage.',
                check: () => Boolean(window.__cubixTutorialRanFlag)
            }
        ]
    },
    {
        title: '2. Loops & logic',
        subtitle: 'Repeat actions and make decisions',
        intro: 'Build the logic yourself. Each task completes when the required blocks are connected.',
        skip: true,
        steps: [
            {
                title: 'Add a forever loop',
                text: 'Under your green flag, add a Control “forever” loop.',
                hint: 'The loop repeats everything placed inside it.',
                check: () => hasType(allBlocks(), 'control_forever')
            },
            {
                title: 'Add an if block inside the loop',
                text: 'Place an “if then” block inside forever.',
                hint: 'Snap it into the C-shaped space inside forever.',
                check: () => hasNested(allBlocks(), 'control_forever', 'control_if')
            },
            {
                title: 'Check whether D is pressed',
                text: 'Put “key d pressed?” from Sensing into the if block’s condition slot.',
                hint: 'The hexagonal key reporter plugs into the if condition.',
                check: () => allBlocks().some(b => b.type === 'control_if' &&
                    b.getInputTargetBlock('CONDITION')?.type === 'sensing_keypressed' &&
                    keyName(b.getInputTargetBlock('CONDITION')).indexOf('d') !== -1)
            },
            {
                title: 'Move when D is pressed',
                text: 'Put “move 10 steps” inside the if block. Press the green flag, then hold D to test it.',
                hint: 'The move block belongs inside the if block, not below it.',
                check: () => hasIfForKey(allBlocks(), 'd', 'motion_movesteps')
            }
        ]
    },
    {
        title: '3. Movement',
        subtitle: 'Create four-direction WASD controls',
        intro: 'Build four separate if checks inside your forever loop. Each one moves the sprite in a different direction.',
        skip: false,
        steps: [
            {title: 'Move right with D', text: 'Inside forever, add an if with “key d pressed?” and place “change x by 10” inside it.', hint: 'D moves right.', check: () => hasIfForKey(allBlocks(), 'd', 'motion_changexby')},
            {title: 'Move left with A', text: 'Add another if with “key a pressed?” and “change x by -10”.', hint: 'A moves left.', check: () => hasIfForKey(allBlocks(), 'a', 'motion_changexby')},
            {title: 'Move up with W', text: 'Add an if with “key w pressed?” and “change y by 10”.', hint: 'W moves up.', check: () => hasIfForKey(allBlocks(), 'w', 'motion_changeyby')},
            {title: 'Move down with S', text: 'Add an if with “key s pressed?” and “change y by -10”.', hint: 'S moves down.', check: () => hasIfForKey(allBlocks(), 's', 'motion_changeyby')},
            {title: 'Finish your movement script', text: 'Make sure all four if blocks are inside the forever loop, then test W, A, S and D on the stage.', hint: 'Each direction should work while its key is held.', check: () => ['w', 'a', 's', 'd'].every(key => ['motion_changexby', 'motion_changeyby'].some(type => hasIfForKey(allBlocks(), key, type)))}
        ]
    },
    {
        title: '4. Game & variables',
        subtitle: 'Make a coin-collecting game',
        intro: 'Add a coin, create a score, and build the collection logic. Cubix checks your project as you work.',
        skip: false,
        steps: [
            {title: 'Add a Coin sprite', text: 'Open the sprite library and add a sprite. Rename it exactly “Coin”.', hint: 'The sprite name appears in the sprite list.', check: () => (window.__cubixTutorialVM?.runtime?.targets || []).some(t => !t.isStage && t.sprite?.name?.toLowerCase() === 'coin')},
            {title: 'Create the Score variable', text: 'Open Variables, choose Make a Variable, and name it Score. Make it for all sprites.', hint: 'The variable should be visible in the Variables category.', check: () => (window.__cubixTutorialVM?.runtime?.targets || []).some(t => Object.values(t.variables || {}).some(v => v.name?.toLowerCase() === 'score'))},
            {title: 'Set Score to zero', text: 'On your player sprite, connect “set Score to 0” below “when green flag clicked”.', hint: 'Use the Score variable you just created.', check: () => allBlocks().some(b => b.type === 'event_whenflagclicked' && descendants(b).some(child => child.type === 'data_setvariableto'))},
            {title: 'Detect the Coin', text: 'Add a forever loop with an if block. Put “touching Coin?” into its condition.', hint: 'Choose Coin from the touching dropdown.', check: () => allBlocks().some(b => b.type === 'control_if' && b.getInputTargetBlock('CONDITION')?.type === 'sensing_touchingobject')},
            {title: 'Increase the score and move the Coin', text: 'Inside that if block, add “change Score by 1”. On the Coin sprite, add “go to random position”.', hint: 'The score change must be inside the touching check.', check: () => allBlocks().some(b => b.type === 'control_if' && descendants(b).some(child => child.type === 'data_changevariableby')) && (window.__cubixTutorialVM?.runtime?.targets || []).some(t => !t.isStage && t.sprite?.name?.toLowerCase() === 'coin' && allBlocks().some(b => b.type === 'motion_goto'))},
            {title: 'Test your game', text: 'Click the green flag and collect the Coin with WASD. Your Score should increase.', hint: 'The finished game combines your movement and collection scripts.', check: () => (window.__cubixTutorialVM?.runtime?.targets || []).some(t => Object.values(t.variables || {}).some(v => v.name?.toLowerCase() === 'score' && Number(v.value) > 0))}
        ]
    }
];

class TipsLibrary extends React.PureComponent {
    constructor (props) {
        super(props);
        this.state = {lesson: 0, step: 0, complete: false};
        this.evaluate = this.evaluate.bind(this);
        this.next = this.next.bind(this);
        this.back = this.back.bind(this);
        this.skip = this.skip.bind(this);
        this.handleWorkspaceEvent = this.handleWorkspaceEvent.bind(this);
    }
    componentDidMount () {
        window.__cubixTutorialVM = this.props.vm;
        window.__cubixTutorialRanFlag = false;
        this.attachWorkspace();
        this.props.vm?.addListener('targetsUpdate', this.evaluate);
        this.flagListener = () => {
            window.__cubixTutorialRanFlag = true;
            this.evaluate();
        };
        this.props.vm?.runtime?.on('PROJECT_START', this.flagListener);
        this.poll = window.setInterval(this.evaluate, 300);
    }
    componentDidUpdate (prevProps) {
        if (prevProps.vm !== this.props.vm) {
            window.__cubixTutorialVM = this.props.vm;
        }
    }
    componentWillUnmount () {
        if (this.workspace && this.handleWorkspaceEvent) {
            this.workspace.removeChangeListener(this.handleWorkspaceEvent);
        }
        this.props.vm?.runtime?.removeListener('PROJECT_START', this.flagListener);
        this.props.vm?.removeListener('targetsUpdate', this.evaluate);
        window.clearInterval(this.poll);
        delete window.__cubixTutorialVM;
    }
    attachWorkspace () {
        this.workspace = window.__cubixTutorialWorkspace;
        if (this.workspace) this.workspace.addChangeListener(this.handleWorkspaceEvent);
    }
    handleWorkspaceEvent () {
        if (!workspaceIsUsable(this.workspace)) {
            this.workspace = window.__cubixTutorialWorkspace;
            if (this.workspace) this.workspace.addChangeListener(this.handleWorkspaceEvent);
        }
        this.evaluate();
    }
    evaluate () {
        const step = lessonData[this.state.lesson].steps[this.state.step];
        const complete = Boolean(step.check());
        if (complete !== this.state.complete) this.setState({complete});
    }
    next () {
        if (!this.state.complete) return;
        const lesson = lessonData[this.state.lesson];
        if (this.state.step < lesson.steps.length - 1) {
            this.setState(state => ({step: state.step + 1, complete: false}), this.evaluate);
        } else if (this.state.lesson < lessonData.length - 1) {
            this.setState(state => ({lesson: state.lesson + 1, step: 0, complete: false}), this.evaluate);
        } else {
            this.props.onRequestClose();
        }
    }
    back () {
        if (this.state.step > 0) this.setState(state => ({step: state.step - 1, complete: false}), this.evaluate);
        else if (this.state.lesson > 0) {
            const previous = lessonData[this.state.lesson - 1];
            this.setState(state => ({lesson: state.lesson - 1, step: previous.steps.length - 1, complete: false}), this.evaluate);
        }
    }
    skip () {
        if (this.state.lesson < lessonData.length - 1) {
            this.setState(state => ({lesson: state.lesson + 1, step: 0, complete: false}), this.evaluate);
        }
    }
    render () {
        if (!this.props.visible) return null;
        const lesson = lessonData[this.state.lesson];
        const step = lesson.steps[this.state.step];
        const finished = this.state.lesson === lessonData.length - 1 && this.state.step === lesson.steps.length - 1;
        return (
            <aside className={styles.tutorialPanel}>
                <div className={styles.panelTop}>
                    <span className={styles.brand}>CUBIX TUTORIALS</span>
                    <button className={styles.closeButton} onClick={this.props.onRequestClose} aria-label="Close tutorials">×</button>
                </div>
                <div className={styles.progress}>
                    {lessonData.map((item, index) => <div className={index <= this.state.lesson ? styles.progressActive : styles.progressItem} key={item.title} />)}
                </div>
                <div className={styles.lessonCount}>LESSON {this.state.lesson + 1} OF {lessonData.length} · STEP {this.state.step + 1} OF {lesson.steps.length}</div>
                <h2 className={styles.title}>{lesson.title}</h2>
                <h3 className={styles.subtitle}>{lesson.subtitle}</h3>
                <p className={styles.intro}>{lesson.intro}</p>
                <div className={styles.stepCard}>
                    <div className={styles.stepNumber}>YOUR TASK</div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    <p className={styles.hint}>{step.hint}</p>
                </div>
                <div className={this.state.complete ? styles.complete : styles.waiting}>
                    {this.state.complete ? '✓ Step complete — great work!' : 'Waiting for you to build this in the editor…'}
                </div>
                <div className={styles.footer}>
                    <button className={styles.secondaryButton} onClick={this.back} disabled={this.state.lesson === 0 && this.state.step === 0}>Back</button>
                    <div className={styles.footerRight}>
                        {lesson.skip ? <button className={styles.skipButton} onClick={this.skip}>Skip lesson</button> : null}
                        <button className={styles.nextButton} onClick={this.next} disabled={!this.state.complete}>
                            {finished ? 'Finish tutorials' : (this.state.step === lesson.steps.length - 1 ? 'Next lesson' : 'Next step')}
                        </button>
                    </div>
                </div>
            </aside>
        );
    }
}
TipsLibrary.propTypes = {
    visible: PropTypes.bool,
    vm: PropTypes.object,
    onRequestClose: PropTypes.func.isRequired
};
const mapStateToProps = state => ({
    visible: state.scratchGui.modals.tipsLibrary,
    vm: state.scratchGui.vm
});
const mapDispatchToProps = dispatch => ({
    onRequestClose: () => dispatch(closeTipsLibrary())
});
export default connect(mapStateToProps, mapDispatchToProps)(TipsLibrary);
