import PropTypes from 'prop-types';
import React from 'react';
import {connect} from 'react-redux';

import Modal from '../components/modal/modal.jsx';
import styles from './tips-library.css';
import {closeTipsLibrary} from '../reducers/modals';

const lessons = [
    {
        title: '1. Navigation',
        subtitle: 'Find your way around Cubix',
        intro: 'Let’s make your first script. A script is a stack of blocks that tells your sprite what to do.',
        steps: [
            ['Choose a sprite', 'Select the sprite you want to control in the sprite list below the stage.'],
            ['Drag blocks', 'Open the Motion category. Drag a “move 10 steps” block into the empty coding area.'],
            ['Start your script', 'Snap a “when green flag clicked” block above “move 10 steps”. Click the green flag above the stage to run it.'],
            ['Try it again', 'Click the green flag again. Your sprite moves another 10 steps. You can change the number in the movement block.']
        ],
        stack: ['when green flag clicked', 'move 10 steps'],
        skip: true
    },
    {
        title: '2. Loops & logic',
        subtitle: 'Repeat actions and make decisions',
        intro: 'A loop repeats the blocks inside it. An if block checks a condition and only runs its blocks when that condition is true.',
        steps: [
            ['Repeat forever', 'Find “forever” in Control and put it below the green-flag block. Blocks inside it run again and again.'],
            ['Check a key', 'Put an “if then” block inside forever. In Sensing, use “key d pressed?” as its condition.'],
            ['Move when D is pressed', 'Put “move 10 steps” inside the if block. Now the sprite moves while D is held, instead of moving only once.'],
            ['Test the logic', 'Click the green flag, then hold D. Release D and notice that the sprite stops moving.']
        ],
        stack: ['when green flag clicked', 'forever', 'if <key d pressed?> then', 'move 10 steps'],
        skip: true
    },
    {
        title: '3. Movement',
        subtitle: 'Build four-direction WASD controls',
        intro: 'Now combine a forever loop with four separate if blocks. Each key gets its own direction.',
        steps: [
            ['Create the loop', 'Add “when green flag clicked”, then “forever”. All four key checks go inside forever.'],
            ['Move right — D', 'Add an if block with “key d pressed?” and put “change x by 10” inside it.'],
            ['Move left — A', 'Add another if block with “key a pressed?” and “change x by -10”.'],
            ['Move up — W', 'Add an if block with “key w pressed?” and “change y by 10”.'],
            ['Move down — S', 'Add an if block with “key s pressed?” and “change y by -10”.'],
            ['Play!', 'Click the green flag and use W, A, S and D. Adjust the numbers to change movement speed.']
        ],
        stack: ['when green flag clicked', 'forever', 'if <key d pressed?> then → change x by 10', 'if <key a pressed?> then → change x by -10', 'if <key w pressed?> then → change y by 10', 'if <key s pressed?> then → change y by -10'],
        skip: false
    },
    {
        title: '4. Game & variables',
        subtitle: 'Collect coins and keep score',
        intro: 'Turn your movement project into a game. Add a coin sprite, detect when the player touches it, and update a Score variable.',
        steps: [
            ['Add a Coin sprite', 'Use the sprite library to add a coin. Place it somewhere on the stage. Keep your WASD movement script on the player sprite.'],
            ['Create a Score variable', 'Open Variables, choose “Make a Variable”, name it Score, and make it available to all sprites.'],
            ['Set the starting score', 'On the player sprite, add “when green flag clicked” followed by “set Score to 0”.'],
            ['Detect the coin', 'Add a forever loop. Inside it, add an if block with “touching [Coin]?” as the condition.'],
            ['Collect and score', 'Inside that if block, add “change Score by 1”, then move the Coin to a new position using “go to random position”.'],
            ['Test your game', 'Click the green flag, move with W/A/S/D, and touch the coin. The Score display should increase each time you collect it.']
        ],
        stack: ['when green flag clicked', 'set [Score] to 0', 'forever', 'if <touching [Coin]?> then', 'change [Score] by 1', 'go to random position'],
        skip: false
    }
];

class TipsLibrary extends React.PureComponent {
    constructor (props) {
        super(props);
        this.state = {lesson: 0, step: 0};
        this.next = this.next.bind(this);
        this.back = this.back.bind(this);
        this.skip = this.skip.bind(this);
    }
    next () {
        const lesson = lessons[this.state.lesson];
        if (this.state.step < lesson.steps.length - 1) {
            this.setState(state => ({step: state.step + 1}));
        } else if (this.state.lesson < lessons.length - 1) {
            this.setState(state => ({lesson: state.lesson + 1, step: 0}));
        } else {
            this.props.onRequestClose();
        }
    }
    back () {
        if (this.state.step > 0) {
            this.setState(state => ({step: state.step - 1}));
        } else if (this.state.lesson > 0) {
            const previous = lessons[this.state.lesson - 1];
            this.setState(state => ({lesson: state.lesson - 1, step: previous.steps.length - 1}));
        }
    }
    skip () {
        if (this.state.lesson < lessons.length - 1) {
            this.setState(state => ({lesson: state.lesson + 1, step: 0}));
        }
    }
    render () {
        if (!this.props.visible) return null;
        const lesson = lessons[this.state.lesson];
        const currentStep = lesson.steps[this.state.step];
        const finished = this.state.lesson === lessons.length - 1 &&
            this.state.step === lesson.steps.length - 1;
        return (
            <Modal
                className={styles.modal}
                contentLabel="Cubix Tutorials"
                onRequestClose={this.props.onRequestClose}
            >
                <div className={styles.content}>
                    <div className={styles.progress}>
                        {lessons.map((item, index) => (
                            <div
                                className={index <= this.state.lesson ? styles.progressActive : styles.progressItem}
                                key={item.title}
                            />
                        ))}
                    </div>
                    <div className={styles.lessonCount}>LESSON {this.state.lesson + 1} OF {lessons.length}</div>
                    <h2 className={styles.title}>{lesson.title}</h2>
                    <h3 className={styles.subtitle}>{lesson.subtitle}</h3>
                    <p className={styles.intro}>{lesson.intro}</p>
                    <div className={styles.stepCard}>
                        <div className={styles.stepNumber}>STEP {this.state.step + 1}</div>
                        <h3>{currentStep[0]}</h3>
                        <p>{currentStep[1]}</p>
                    </div>
                    <div className={styles.example}>
                        <div className={styles.exampleTitle}>BLOCK SCRIPT EXAMPLE</div>
                        {lesson.stack.map((block, index) => (
                            <div className={styles.block} key={index}>{block}</div>
                        ))}
                    </div>
                    <div className={styles.footer}>
                        <button className={styles.secondaryButton} onClick={this.back} disabled={this.state.lesson === 0 && this.state.step === 0}>
                            Back
                        </button>
                        <div className={styles.footerRight}>
                            {lesson.skip ? (
                                <button className={styles.skipButton} onClick={this.skip}>Skip lesson</button>
                            ) : null}
                            <button className={styles.nextButton} onClick={this.next}>
                                {finished ? 'Finish tutorials' : (this.state.step === lesson.steps.length - 1 ? 'Next lesson' : 'Next step')}
                            </button>
                        </div>
                    </div>
                </div>
            </Modal>
        );
    }
}

TipsLibrary.propTypes = {
    visible: PropTypes.bool,
    onRequestClose: PropTypes.func.isRequired
};

const mapStateToProps = state => ({
    visible: state.scratchGui.modals.tipsLibrary
});

const mapDispatchToProps = dispatch => ({
    onRequestClose: () => dispatch(closeTipsLibrary())
});

export default connect(mapStateToProps, mapDispatchToProps)(TipsLibrary);
