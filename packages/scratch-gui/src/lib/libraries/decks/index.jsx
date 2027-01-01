import React from 'react';
import {FormattedMessage} from 'react-intl';

import libraryIntro from './thumbnails/getting-started.jpg';
import libraryMovement from './thumbnails/move-arrow-keys.jpg';
import libraryLoops from './thumbnails/spin.jpg';
import libraryGame from './thumbnails/chase-game.jpg';

export const CATEGORIES = {
    gettingStarted: 'gettingStarted',
    basics: 'basics',
    intermediate: 'intermediate',
    prompts: 'prompts'
};

const step = (id, title, description) => ({
    title: <FormattedMessage
        id={`gui.cubixTutorials.${id}.title`}
        defaultMessage={title}
        description="Cubix tutorial step title"
    />,
    description
});

export default {
    'cubix-navigation': {
        name: <FormattedMessage id="gui.cubixTutorials.navigation" defaultMessage="1. First steps" />,
        tags: ['cubix', 'basics', 'start', 'green flag'],
        category: CATEGORIES.gettingStarted,
        img: libraryIntro,
        steps: [
            step('navigation.drag', 'Drag your first block', 'Find the blue Motion category. Drag the “move 10 steps” block into the scripts area. Blocks snap together when they connect.'),
            step('navigation.stack', 'Connect the blocks', 'Drag an Events “when green flag clicked” block above “move 10 steps”. The blocks should snap together to make one script.'),
            step('navigation.run', 'Run your project', 'Click the green flag above the stage. Your sprite should move. Click the red stop button to stop the project.'),
            step('navigation.try', 'Try changing it', 'Change 10 to 50, then click the green flag again. You have made your first working program!')
        ],
        urlId: 'cubix-navigation'
    },
    'cubix-loops-logic': {
        name: <FormattedMessage id="gui.cubixTutorials.logic" defaultMessage="2. Loops & logic" />,
        tags: ['cubix', 'loops', 'logic', 'if'],
        category: CATEGORIES.basics,
        img: libraryLoops,
        steps: [
            step('logic.loop', 'Why use a loop?', 'A loop repeats the blocks inside it. Put “move 10 steps” inside a “repeat 10” block to move ten times without copying the block.'),
            step('logic.forever', 'Make it repeat forever', 'Try a “forever” loop around a small movement script. It keeps running until you press Stop.'),
            step('logic.if', 'Make a decision with IF', 'An “if” block checks a condition. Put “key d pressed?” from Sensing into the IF condition, then put “move 10 steps” inside the IF.'),
            step('logic.test', 'Test the D key', 'Click the green flag and hold D. The sprite moves while D is held. Release D and it stops. The loop checks the condition again and again.')
        ],
        urlId: 'cubix-loops-logic'
    },
    'cubix-movement': {
        name: <FormattedMessage id="gui.cubixTutorials.movement" defaultMessage="3. WASD movement" />,
        tags: ['cubix', 'movement', 'WASD', 'keyboard'],
        category: CATEGORIES.intermediate,
        img: libraryMovement,
        steps: [
            step('movement.prepare', 'Build the movement loop', 'On your player sprite, connect “when green flag clicked” to a “forever” loop. All four key checks will go inside this loop.'),
            step('movement.right', 'Move right with D', 'Inside forever, add an IF with “key d pressed?” as its condition. Put “change x by 5” inside it. Positive X moves right.'),
            step('movement.left', 'Move left with A', 'Add a second IF. Set its condition to “key a pressed?” and put “change x by -5” inside. Negative X moves left.'),
            step('movement.up', 'Move up with W', 'Add a third IF for “key w pressed?” and put “change y by 5” inside. Positive Y moves up.'),
            step('movement.down', 'Move down with S', 'Add a fourth IF for “key s pressed?” and put “change y by -5” inside. Negative Y moves down.'),
            step('movement.finish', 'Play with your controls', 'Click the green flag and use W, A, S, D. Keep each IF inside the forever loop so the game checks all four keys continuously.')
        ],
        urlId: 'cubix-movement'
    },
    'cubix-game-variables': {
        name: <FormattedMessage id="gui.cubixTutorials.game" defaultMessage="4. Coin collector & score" />,
        tags: ['cubix', 'game', 'coin', 'variables', 'score'],
        category: CATEGORIES.intermediate,
        img: libraryGame,
        steps: [
            step('game.coin', 'Add a Coin sprite', 'Rename your character sprite to “Player”. Then choose a new sprite from the library, name it “Coin”, and place it somewhere away from Player.'),
            step('game.score', 'Create a Score variable', 'Choose Variables → Make a Variable. Name it “Score” and make it for all sprites. Set Score to 0 when the green flag is clicked.'),
            step('game.collect', 'Let the Coin detect the player', 'Select the Coin sprite. Connect “when green flag clicked” to “show”, then add a “forever” loop with an IF using the Sensing block “touching Player?”.'),
            step('game.increment', 'Increase the score and move the Coin', 'Inside the IF, add “change Score by 1” and “go to random position”. The Coin moves away immediately, ready to be collected again.'),
            step('game.coinSetup', 'Avoid collecting the same Coin repeatedly', 'Keep the IF and both action blocks inside the Coin sprite’s forever loop. Moving the Coin after each touch prevents the same overlap from adding points every frame.'),
            step('game.play', 'Play your first collection game', 'Click the green flag. Move with W, A, S, D and collect the Coin. Each collection should increase Score by 1!')
        ],
        urlId: 'cubix-game-variables'
    }
};
