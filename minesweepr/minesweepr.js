document.addEventListener('DOMContentLoaded', function init() {
    const body = document.body;
    const board = document.querySelector('#board');
    const grid = document.querySelector('#grid');
    const timer = document.querySelector('#timer');
    const mineCounter = document.querySelector('#minecounter');
    const levelSelect = document.querySelector('#level');
    const levels = {
        'beginner': '9x9x10',
        'intermediate': '16x16x44',
        'expert': '16x30x99'
    };

    body.classList.add('loaded');
});