/* https://www.codewithfaraz.com/content/579/wordle-clone-using-html-css-javascript-free-code */

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const WORDS = [
    'APPLE',
    'ADDAX',
    'BEACH',
    'BRAIN',
    'BREAD',
    'BRUSH',
    'CHAIR',
    'CHEST',
    'CHORD',
    'CLICK',
    'CLOCK',
    'CLOUD',
    'DANCE',
    'DIARY',
    'DRINK',
    'DRIVE',
    'EARTH',
    'FEAST',
    'FIELD',
    'FRUIT',
    'GLASS',
    'GLEBA',
    'GRAPE',
    'GREEN',
    'GROUND',
    'GUARD',
    'HEART',
    'HOUSE',
    'JUICE',
    'KYLIX',
    'LIGHT',
    'LEMON',
    'MUJIK',
    'MUSIC',
    'NIGHT',
    'OCEAN',
    'PIANO',
    'PILOT',
    'PLANE',
    'PHONE',
    'PIZZA',
    'PLANT',
    'QAJAQ',
    'RADIO',
    'RIVER',
    'ROBOT',
    'SHIRT',
    'SHOES',
    'SMILE',
    'SNAKE',
    'SPACE',
    'SPOON',
    'STORM',
    'TABLE',
    'TIGER',
    'TOAST',
    'TOUCH',
    'TRAIN',
    'TRUCK',
    'VEXIL',
    'VOICE',
    'WATER',
    'WATCH',
    'WHALE',
    'WORLD',
    'WRITE',
    'YOUTH',
    'ZEBRA',
    'ZORIL',
];

let targetWord = '';
let currentGuess = '';
let guesses = [];
let gameOver = false;
let isAnimating = false;
let statsOpen = false;
let helpOpen = false;

let stats = JSON.parse(localStorage.getItem('wordle-stats')) || {
    played: 0,
    wins: 0,
    streak: 0,
    maxStreak: 0,
};

const boardElement = document.getElementById('board');
const keyboardElement = document.getElementById('keyboard');
const messageContainer = document.getElementById('message-container');

function init() {
    targetWord = WORDS[Math.floor(Math.random() * WORDS.length)];
    createBoard();
    createKeyboard();
    setupEventListeners();
}

function createBoard() {
    boardElement.innerHTML = '';
    for (let i = 0; i < MAX_GUESSES; i++) {
        const row = document.createElement('div');
        row.className = 'row';
        for (let j = 0; j < WORD_LENGTH; j++) {
            const title = document.createElement('div');
            title.className = 'tile';
            title.id = `tile-${i}-${j}`;
            row.appendChild(title);
        }
        boardElement.appendChild(row);
    }
}

function createKeyboard() {
    const layout = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL'],
    ];

    keyboardElement.innerHTML = '';
    layout.forEach((rowKeys) => {
        const row = document.createElement('div');
        row.className = 'keyboard-row'
        rowKeys.forEach((key) => {
            const btn = document.createElement('button');
            btn.className = 
                'key' + (key === "ENTER" || key === "DEL" ? ' large' : '');
            btn.textContent = key;
            btn.id = `key-${key}`;
            btn.onclick = (e) => {
                e.preventDefault();
                handleInput(key);
            };
            row.appendChild(btn);
        });
        keyboardElement.appendChild(row);
    });
}

function handleInput(key) {
    if (gameOver || isAnimating) return;

    if (key === 'ENTER') {
        submitGuess();
    } else if (key === 'DEL' || key === 'DELETE' || key === 'BACKSPACE') {
        deleteLetter();
    } else if (/^[A-Z]$/i.test(key) && currentGuess.length < WORD_LENGTH) {
        addLetter(key.toUpperCase());
    }
}

function getKeyboardButton(key) {
    if (key === 'BACKSPACE') {
        key = 'DEL';
    }

    return document.getElementById(`key-${key}`);
}

function setKeyboardButtonPressed(key, pressed) {
    const button = getKeyboardButton(key);

    if (button) {
        button.classList.toggle('pressed', pressed)
    }
}

function addLetter(letter) {
    if (currentGuess.length >= WORD_LENGTH) return;
    const tile = document.getElementById(
        `tile-${guesses.length}-${currentGuess.length}`
    );
    if (tile) {
        currentGuess += letter;
        tile.textContent = letter;
        tile.setAttribute('data-state', 'active');
        tile.classList.add('pop');
        setTimeout(() => tile.classList.remove('pop'), 100);
    }
}

function deleteLetter() {
    if (currentGuess.length == 0) return;
    const tile = document.getElementById(
        `tile-${guesses.length}-${currentGuess.length - 1}`
    );
    if (tile) {
        tile.textContent = '';
        tile.removeAttribute('data-state');
        currentGuess = currentGuess.slice(0, -1);
    }
}

function clearCurrentGuess() {
    while (currentGuess.length > 0) {
        deleteLetter();
    }
}

async function isValidWord(word) {
    if (WORDS.includes(word)) {
        return true;
    }

    const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${word.toLowerCase()}`
    );
    return response.ok;
}

async function submitGuess() {
    if (currentGuess.length !== WORD_LENGTH) {
        showMessage('Not enough letters!');
        shakeRow(guesses.length);
        return;
    }

    isAnimating = true;

    let valid;
    try {
        valid = await isValidWord(currentGuess);
    } catch {
        showMessage('Could not check word.');
        isAnimating = false;
        return;
    }

    if (!valid) {
        showMessage('Not a word!');
        shakeRow(guesses.length);
        isAnimating = false;
        return;
    }

    const row = guesses.length;
    const result = checkGuess(currentGuess, targetWord);

    keyboardElement.style.pointerEvents = 'none';

    for (let i = 0; i < WORD_LENGTH; i++) {
        const tile = document.getElementById(`tile-${row}-${i}`);
        if (tile) {
            tile.classList.add('flip');
            await new Promise((r) => setTimeout(r, 200));
            tile.setAttribute('data-state', result[i]);
            tile.classList.remove('flip');
            updateKeyColor(currentGuess[i], result[i]);
        }
    }

    keyboardElement.style.pointerEvents = 'auto';
    guesses.push(currentGuess);
    isAnimating = false;

    if (currentGuess === targetWord) {
        handleWin();
    } else if (guesses.length === MAX_GUESSES) {
        handleLoss();
    }

    currentGuess = '';
}

function checkGuess(guess, target) {
    const res = Array(WORD_LENGTH).fill('absent');
    const targetArr = target.split('');
    const guessArr = guess.split('');

    for (let i = 0; i < WORD_LENGTH; i++) {
        if (guessArr[i] === targetArr[i]) {
            res[i] = 'correct';
            targetArr[i] = null;
            guessArr[i] = null;
        }
    }

    for (let i = 0; i < WORD_LENGTH; i++) {
        if (guessArr[i] && targetArr.includes(guessArr[i])) {
            res[i] = 'present';
            targetArr[targetArr.indexOf(guessArr[i])] = null;
        }
    }
    return res;
}

function updateKeyColor(letter, state) {
    const key = document.getElementById(`key-${letter}`);
    if (!key) return;
    const currentState = key.getAttribute('data-state');
    if (currentState === 'correct') return;
    if (currentState === 'present' && state === 'absent') return;
    key.setAttribute('data-state', state);
}

function handleWin() {
    gameOver = true;
    stats.played++;
    stats.wins++;
    stats.streak++;
    stats.maxStreak = Math.max(stats.streak, stats.maxStreak);
    saveStats();

    const msg = `Splendid! You found <b>${targetWord}</b>`;
    document.getElementById('stats-title').textContent = 'CONGRATS! 🎉';
    document.getElementById('game-over-msg').innerHTML = msg;

    setTimeout(() => {
        showMessage('Winner!');
        openModal('stats-modal');
    }, 800);
}

function handleLoss() {
    gameOver = true;
    stats.played++;
    stats.streak = 0;
    saveStats();

    const msg = `Unlucky. The correct word was <b>${targetWord}</b>. Better luck next time!`;
    document.getElementById('stats-title').textContent = 'GAME OVER';
    document.getElementById('game-over-msg').innerHTML = msg;

    setTimeout(() => {
        showMessage(targetWord);
        openModal('stats-modal');
    }, 800);
}

function showMessage(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = msg;
    messageContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('remove');
        setTimeout(() => toast.remove(), 250);
    }, 2500);
}

function shakeRow(rowIdx) {
    const rows = document.querySelectorAll('#board .row');
    if (rows[rowIdx]) {
        rows[rowIdx].style.animation = 'shake 0.5s';
        setTimeout(() => (rows[rowIdx].style.animation = ''), 500);
    }
}

function openModal(id) {
    document.getElementById('stat-played').textContent = stats.played;
    document.getElementById('stat-win').textContent = stats.played
        ? Math.round((stats.wins / stats.played) * 100)
        : 0;
    document.getElementById('stat-streak').textContent = stats.streak;
    document.getElementById('stat-max').textContent = stats.maxStreak;
    document.getElementById(id).classList.remove('hidden');
}

function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
}

function saveStats() {
    localStorage.setItem('wordle-stats', JSON.stringify(stats));
}

function resetStats() {
    if (confirm('Reset your statistics? This cannot be undone.')) {
        stats = { played: 0, wins: 0, streak: 0, maxStreak: 0 };
        saveStats();
        openModal('stats-modal');
        showMessage('Progress Reset');
    }
}

function resetGame() {
    closeModal('stats-modal');
    document.getElementById('game-over-msg').innerHTML = '';
    document.getElementById('stats-title').textContent = 'STATISTICS';
    currentGuess = '';
    guesses = [];
    gameOver = false;
    isAnimating = false;
    targetWord = WORDS[Math.floor(Math.random() * WORDS.length)];
    createBoard();
    createKeyboard();
    showMessage('New Word Loaded!');
}

function setupEventListeners() {
    window.addEventListener('keydown', (e) => {
        const key = e.key.toUpperCase();

        if (e.ctrlKey && (key === 'BACKSPACE' || key === 'DELETE')) {
            e.preventDefault();
            clearCurrentGuess();
            return;
        }

        if (e.ctrlKey || e.metaKey || e.altKey) return;

        if (key === 'BACKSPACE' || key === 'DELETE') {
            e.preventDefault();
        }

        setKeyboardButtonPressed(key, true);
        handleInput(key);
    });

    window.addEventListener('keyup', (e) => {
        setKeyboardButtonPressed(e.key.toUpperCase(), false);
    });

    document.getElementById('help-btn').onclick = () => {
        if (helpOpen == false) {
            openModal('help-modal');
            helpOpen = true;
        } else if (helpOpen) {
            closeModal('help-modal');
            helpOpen = false;
        }
    }
    document.getElementById('stats-btn').onclick = () => {
        if (statsOpen == false) {
            openModal('stats-modal');
            statsOpen = true;
        } else if (statsOpen) {
            closeModal('stats-modal');
            statsOpen = false;
        }
        
    }
}

window.onload = init;