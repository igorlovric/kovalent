# Kovalent

A puzzle game about sliding atoms into molecules, in 3D, right in your browser.

**[Play Kovalent](https://igorlovric.github.io/kovalent/)**

![The Kovalent start screen, with a large water molecule floating above a tiled tray](images/menu.jpg)

## How it works

Push an atom and it slides until it hits a wall or another atom. It cannot stop halfway, so the walls and the other atoms are your only brakes. Arrange all the atoms into the molecule shown beside the board and the level is solved.

It starts simple, with the three atoms of water. By the time you reach the fourteen atoms of butane, you will be planning many moves ahead.

![Level 36, sulfuric acid, with the possible moves of the selected atom marked on the board](images/level.jpg)

## What's inside

- 60 levels in four difficulties, from easy to expert, all unlocked from the start and all proven solvable
- A target number of moves for every level, and your personal best to beat
- A short fact about each molecule you build
- A countdown clock, which you can turn off
- Unlimited undo, and a full solution to watch when you are stuck
- Original ambient music and sound effects, generated live by the game
- English and Serbian
- No ads, no tracking, no accounts

## Controls

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Select an atom | Click or tap it | `Space`, or `Shift` + `Space` to go back |
| Push it | Drag it in the direction you want | Arrow keys |
| Undo a move | **Undo** | `Z` or `Backspace` |
| Restart the level | **Restart** | `R` |
| Back to the home screen | **Home** | `Esc` |

## Install it on your phone

Open the [game](https://igorlovric.github.io/kovalent/) in Chrome on Android and choose **Install app** or **Add to Home screen** from the menu. It then opens like any other app, and works offline.

## Run it on your computer

Download the repository and open `index.html`. There is nothing to install or build, and it works offline. You need a modern browser with WebGL.

## For developers

Kovalent is plain HTML, CSS and JavaScript. The only library is [three.js](https://threejs.org), which is included.

| File | Contents |
| --- | --- |
| `js/game.js` | Rules, 3D scenes, controls and menus |
| `js/levels.js` | Molecules, boards and solutions, with the format explained at the top |
| `js/i18n.js` | Interface texts |
| `js/music.js` | The music, written as notes and chords |
| `js/sound.js` | Sound effects |
| `js/sync.js` | Optional Google sign-in and syncing of results between devices |
| `js/firebase-config.js`, `firestore.rules` | The Firebase project that stores the results, and who may read them |
| `manifest.webmanifest`, `sw.js` | Installing the game and playing it offline |

To add a language, translate one block in `js/i18n.js` and add the same language code to the names and facts in `js/levels.js`. A button for it appears in the settings automatically.

## Inspired by Atomix

Kovalent is a tribute to [Atomix](https://en.wikipedia.org/wiki/Atomix_(video_game)), the puzzle game created by Günter Krämer and published by Thalion Software in 1990 for the Amiga, Atari ST, Commodore 64 and MS-DOS. The idea of sliding atoms comes from there. The code, levels, graphics and music are new, and Kovalent is not affiliated with the authors or publisher of the original.

## License

[MIT](LICENSE) © 2026 Igor Lovrić
