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
            title.className = 'title';
            title.id = `tile-${i}-${j}`;
            row.appendChild(title);
        }
        boardElement.appendChild(row);
    }
}