import PropTypes from 'prop-types';
import React from 'react';
import {connect} from 'react-redux';

import styles from './tips-library.css';
import {closeTipsLibrary} from '../reducers/modals';

const hasType = (blocks, type) => blocks.some(block => block.type === type);
const descendants = block => {
    if (!block) return [];
    if (typeof block.getDescendants === 'function') {
        const found = block.getDescendants(false) || [];
        if (found.length > 1) return found;
    }
    const found = [block];
    const visit = parent => {
        (parent.inputList || []).forEach(input => {
            const child = typeof parent.getInputTargetBlock === 'function' ?
                parent.getInputTargetBlock(input.name) : null;
            if (child && found.indexOf(child) === -1) {
                found.push(child);
                visit(child);
            }
        });
        if (typeof parent.getNextBlock === 'function') {
            const next = parent.getNextBlock();
            if (next && found.indexOf(next) === -1) {
                found.push(next);
                visit(next);
            }
        }
    };
    visit(block);
    return found;
};
const hasNested = (blocks, parentType, childType) => blocks.some(block =>
    block.type === parentType && descendants(block).some(child => child.type === childType)
);
const keyName = block => {
    if (!block) return '';
    const values = ['KEY_OPTION', 'KEY', 'KEY_NAME'].map(name => {
        try {
            return block.getFieldValue(name);
        } catch (e) {
            return '';
        }
    });
    (block.inputList || []).forEach(input => (input.fieldRow || []).forEach(field => {
        if (field && typeof field.getValue === 'function') values.push(field.getValue());
    }));
    return values.filter(value => value !== null && value !== undefined).join(' ').toLowerCase();
};
const hasKeyCondition = (blocks, key) => blocks.some(block =>
    block.type === 'sensing_keypressed' && keyName(block).indexOf(key) !== -1
);
const hasIfForKey = (blocks, key, actionType) => blocks.some(block => {
    if (block.type !== 'control_if') return false;
    const nested = descendants(block);
    const condition = typeof block.getInputTargetBlock === 'function' ?
        block.getInputTargetBlock('CONDITION') : null;
    const keyMatches = nested.some(child =>
        child.type === 'sensing_keypressed' && keyName(child).indexOf(key) !== -1
    ) || (condition && condition.type === 'sensing_keypressed' &&
        keyName(condition).indexOf(key) !== -1);
    return keyMatches && nested.some(child => child.type === actionType);
});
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
        title: '1. Erste Schritte',
        subtitle: 'Dein erstes Skript erstellen',
        intro: 'Erledige die Aufgaben im Editor. Cubix erkennt automatisch, wenn deine Blöcke richtig aufgebaut sind.',
        skip: true,
        steps: [
            {
                title: 'Bewegungsblock hinzufügen',
                text: 'Öffne Bewegung und ziehe den Block „gehe 10er-Schritt“ in den Programmierbereich.',
                hint: 'Die Kategorie Bewegung ist blau.',
                check: () => hasType(allBlocks(), 'motion_movesteps')
            },
            {
                title: 'Grüne Flagge hinzufügen',
                text: 'Ziehe „Wenn die grüne Flagge angeklickt wird“ in den Programmierbereich und verbinde den Bewegungsblock darunter.',
                hint: 'Den Startblock findest du unter Ereignisse.',
                check: () => {
                    const blocks = allBlocks();
                    return blocks.some(b => b.type === 'event_whenflagclicked' &&
                        descendants(b).some(child => child.type === 'motion_movesteps'));
                }
            },
            {
                title: 'Starte dein Skript',
                text: 'Klicke auf die grüne Flagge über der Bühne. Deine Figur sollte sich bewegen.',
                hint: 'Die grüne Flagge befindet sich über der Bühne.',
                check: () => Boolean(window.__cubixTutorialRanFlag)
            }
        ]
    },
    {
        title: '2. Schleifen & Logik',
        subtitle: 'Aktionen wiederholen und Entscheidungen treffen',
        intro: 'Baue die Logik selbst. Eine Aufgabe gilt als erledigt, sobald die benötigten Blöcke verbunden sind.',
        skip: true,
        steps: [
            {
                title: 'Endlosschleife hinzufügen',
                text: 'Füge unter der grünen Flagge eine „wiederhole fortlaufend“-Schleife aus Steuerung ein.',
                hint: 'Die Schleife wiederholt alles, was sich in ihrem Inneren befindet.',
                check: () => hasType(allBlocks(), 'control_forever')
            },
            {
                title: 'Falls-Block in die Schleife einsetzen',
                text: 'Setze einen „falls … dann“-Block in die Endlosschleife.',
                hint: 'Verbinde ihn mit der C-förmigen Öffnung der Schleife.',
                check: () => hasNested(allBlocks(), 'control_forever', 'control_if')
            },
            {
                title: 'Prüfen, ob D gedrückt wird',
                text: 'Setze den Fühler-Block „Taste d gedrückt?“ in das Bedingungsfeld des Falls-Blocks.',
                hint: 'Der sechseckige Tasten-Block gehört in das Bedingungsfeld.',
                check: () => allBlocks().some(b => b.type === 'control_if' &&
                    b.getInputTargetBlock('CONDITION')?.type === 'sensing_keypressed' &&
                    keyName(b.getInputTargetBlock('CONDITION')).indexOf('d') !== -1)
            },
            {
                title: 'Bei D nach rechts bewegen',
                text: 'Setze „gehe 10er-Schritt“ in den Falls-Block. Starte mit der grünen Flagge und halte D gedrückt.',
                hint: 'Der Bewegungsblock muss im Falls-Block liegen, nicht darunter.',
                check: () => hasIfForKey(allBlocks(), 'd', 'motion_movesteps')
            }
        ]
    },
    {
        title: '3. Figuren bewegen',
        subtitle: 'Steuerung mit W, A, S und D erstellen',
        intro: 'Erstelle vier getrennte Falls-Abfragen in deiner Endlosschleife. Jede bewegt die Figur in eine andere Richtung.',
        skip: false,
        steps: [
            {title: 'Mit D nach rechts', text: 'Füge in der Endlosschleife einen Falls-Block mit „Taste d gedrückt?“ ein. Darin kommt „ändere x um 10“.', hint: 'D bewegt die Figur nach rechts.', check: () => hasIfForKey(allBlocks(), 'd', 'motion_changexby')},
            {title: 'Mit A nach links', text: 'Füge einen weiteren Falls-Block mit „Taste a gedrückt?“ und „ändere x um -10“ hinzu.', hint: 'A bewegt die Figur nach links.', check: () => hasIfForKey(allBlocks(), 'a', 'motion_changexby')},
            {title: 'Mit W nach oben', text: 'Füge einen Falls-Block mit „Taste w gedrückt?“ und „ändere y um 10“ hinzu.', hint: 'W bewegt die Figur nach oben.', check: () => hasIfForKey(allBlocks(), 'w', 'motion_changeyby')},
            {title: 'Mit S nach unten', text: 'Füge einen Falls-Block mit „Taste s gedrückt?“ und „ändere y um -10“ hinzu.', hint: 'S bewegt die Figur nach unten.', check: () => hasIfForKey(allBlocks(), 's', 'motion_changeyby')},
            {title: 'Steuerung testen', text: 'Prüfe, ob alle vier Falls-Blöcke in der Endlosschleife liegen. Teste danach W, A, S und D auf der Bühne.', hint: 'Die Figur sollte sich bewegen, solange du die jeweilige Taste gedrückt hältst.', check: () => ['w', 'a', 's', 'd'].every(key => ['motion_changexby', 'motion_changeyby'].some(type => hasIfForKey(allBlocks(), key, type)))}
        ]
    },
    {
        title: '4. Spiel & Variablen',
        subtitle: 'Ein Münz-Sammelspiel erstellen',
        intro: 'Füge eine Münze hinzu, erstelle eine Punkte-Variable und programmiere das Einsammeln. Cubix überprüft dein Projekt.',
        skip: false,
        steps: [
            {title: 'Münz-Figur hinzufügen', text: 'Öffne die Figurenbibliothek, füge eine Figur hinzu und nenne sie genau „Coin“.', hint: 'Den Namen siehst du in der Figurenliste.', check: () => (window.__cubixTutorialVM?.runtime?.targets || []).some(t => !t.isStage && t.sprite?.name?.toLowerCase() === 'coin')},
            {title: 'Variable „Punkte“ erstellen', text: 'Öffne Variablen, wähle „Neue Variable“ und nenne sie „Punkte“. Wähle „Für alle Figuren“.', hint: 'Die Variable sollte in der Kategorie Variablen erscheinen.', check: () => (window.__cubixTutorialVM?.runtime?.targets || []).some(t => Object.values(t.variables || {}).some(v => v.name?.toLowerCase() === 'punkte'))},
            {title: 'Punkte auf null setzen', text: 'Verbinde bei deiner Spielfigur „setze Punkte auf 0“ unter „Wenn die grüne Flagge angeklickt wird“.', hint: 'Verwende die gerade erstellte Variable „Punkte“.', check: () => allBlocks().some(b => b.type === 'event_whenflagclicked' && descendants(b).some(child => child.type === 'data_setvariableto'))},
            {title: 'Berührung mit der Münze erkennen', text: 'Füge eine Endlosschleife mit einem Falls-Block hinzu. Setze „wird Coin berührt?“ in die Bedingung.', hint: 'Wähle „Coin“ im Auswahlfeld des Berührungs-Blocks.', check: () => allBlocks().some(b => b.type === 'control_if' && b.getInputTargetBlock('CONDITION')?.type === 'sensing_touchingobject')},
            {title: 'Punkte erhöhen und Münze versetzen', text: 'Füge in den Falls-Block „ändere Punkte um 1“ ein. Programmiere bei der Coin-Figur zusätzlich „gehe zu Zufallsposition“.', hint: 'Die Punkte müssen innerhalb der Berührungs-Abfrage erhöht werden.', check: () => allBlocks().some(b => b.type === 'control_if' && descendants(b).some(child => child.type === 'data_changevariableby')) && (window.__cubixTutorialVM?.runtime?.targets || []).some(t => !t.isStage && t.sprite?.name?.toLowerCase() === 'coin' && allBlocks().some(b => b.type === 'motion_goto'))},
            {title: 'Teste dein Spiel', text: 'Klicke auf die grüne Flagge und sammle die Münze mit W, A, S und D ein. Deine Punktzahl sollte steigen.', hint: 'Dein fertiges Spiel verbindet die Bewegungssteuerung mit dem Einsammeln.', check: () => (window.__cubixTutorialVM?.runtime?.targets || []).some(t => Object.values(t.variables || {}).some(v => v.name?.toLowerCase() === 'punkte' && Number(v.value) > 0))}
        ]
    }
];

class TipsLibrary extends React.PureComponent {
    constructor (props) {
        super(props);
        this.state = {view: 'selection', lesson: 0, step: 0, complete: false, unlockedLesson: Math.max(0, Math.min(3, Number(window.localStorage.getItem('cubixTutorialUnlocked') || 0)))};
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
    saveUnlock (lesson) {
        const unlockedLesson = Math.max(this.state.unlockedLesson, Math.min(3, lesson));
        window.localStorage.setItem('cubixTutorialUnlocked', String(unlockedLesson));
        this.setState({unlockedLesson});
    }
    openLesson (lesson) {
        if (lesson > this.state.unlockedLesson) return;
        this.setState({view: 'lesson', lesson, step: 0, complete: false}, this.evaluate);
    }
    backToSelection () {
        this.setState({view: 'selection', complete: false});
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
        } else {
            this.saveUnlock(this.state.lesson + 1);
            if (this.state.lesson < lessonData.length - 1) this.setState({view: 'selection', complete: false});
            else this.props.onRequestClose();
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
            this.saveUnlock(this.state.lesson + 1);
            this.setState({view: 'selection', complete: false});
        }
    }
    render () {
        if (!this.props.visible) return null;
        if (this.state.view === 'selection') {
            return (
                <aside className={styles.tutorialPanel}>
                    <div className={styles.panelTop}>
                        <span className={styles.brand}>CUBIX LERNTUTORIALS</span>
                        <button className={styles.closeButton} onClick={this.props.onRequestClose} aria-label="Tutorials schließen">×</button>
                    </div>
                    <h2 className={styles.title}>Tutorials</h2>
                    <p className={styles.intro}>Wähle eine Lektion aus. Schließe eine Lektion ab, um die nächste freizuschalten.</p>
                    <div className={styles.lessonGrid}>
                        {lessonData.map((item, index) => {
                            const unlocked = index <= this.state.unlockedLesson;
                            const completed = index < this.state.unlockedLesson;
                            return (
                                <button className={unlocked ? styles.lessonTile : styles.lessonLocked} key={item.title}
                                    disabled={!unlocked} onClick={() => this.openLesson(index)}>
                                    <span className={styles.tileIcon}>{completed ? '✓' : (unlocked ? String(index + 1) : '🔒')}</span>
                                    <span className={styles.tileText}>
                                        <strong>{item.title}</strong><small>{item.subtitle}</small>
                                        <em>{completed ? 'Abgeschlossen' : (unlocked ? 'Jetzt starten' : 'Noch gesperrt')}</em>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <p className={styles.unlockNote}>Dein Fortschritt wird auf diesem Gerät gespeichert.</p>
                </aside>
            );
        }
        const lesson = lessonData[this.state.lesson];
        const step = lesson.steps[this.state.step];
        const finished = this.state.lesson === lessonData.length - 1 && this.state.step === lesson.steps.length - 1;
        return (
            <aside className={styles.tutorialPanel}>
                <div className={styles.panelTop}>
                    <span className={styles.brand}>CUBIX LERNTUTORIALS</span>
                    <button className={styles.closeButton} onClick={this.props.onRequestClose} aria-label="Tutorials schließen">×</button>
                </div>
                <div className={styles.progress}>
                    {lessonData.map((item, index) => <div className={index <= this.state.lesson ? styles.progressActive : styles.progressItem} key={item.title} />)}
                </div>
                <div className={styles.lessonCount}>LEKTION {this.state.lesson + 1} VON {lessonData.length} · SCHRITT {this.state.step + 1} VON {lesson.steps.length}</div>
                <h2 className={styles.title}>{lesson.title}</h2>
                <h3 className={styles.subtitle}>{lesson.subtitle}</h3>
                <p className={styles.intro}>{lesson.intro}</p>
                <div className={styles.stepCard}>
                    <div className={styles.stepNumber}>DEINE AUFGABE</div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    <p className={styles.hint}>{step.hint}</p>
                </div>
                <div className={this.state.complete ? styles.complete : styles.waiting}>
                    {this.state.complete ? '✓ Schritt geschafft – sehr gut!' : 'Warte auf deine Blöcke im Editor …'}
                </div>
                <div className={styles.footer}>
                    <button className={styles.secondaryButton} onClick={this.backToSelection}>Zur Übersicht</button>
                    <div className={styles.footerRight}>
                        {lesson.skip ? <button className={styles.skipButton} onClick={this.skip}>Lektion überspringen</button> : null}
                        <button className={styles.nextButton} onClick={this.next} disabled={!this.state.complete}>
                            {finished ? 'Tutorials beenden' : (this.state.step === lesson.steps.length - 1 ? 'Zur Übersicht' : 'Nächster Schritt')}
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
