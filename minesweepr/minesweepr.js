document.addEventListener('DOMContentLoaded', function init() {
    const body = document.body;
    let document,
        time,
        unstarted;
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
    const level = levelSelect.value;
    let levelParams,
        rows,
        rowElements,
        columns,
        cellCount,
        mines,
        freeCells,
        mineTally,
        pauseTime,
        beginnerHighScore = 999,
        intermediateHighScore = 999,
        expertHighScore = 999;
    const countColors = {0: '', 1: 'blue', 2: 'green', 3: 'red', 4: 'blue-dark', 5: 'maroon', 6: 'turquoise', 7: 'purple', 8: 'gray-dark'};

    time = 0;
    timer = false;
    unstarted = true;
    const statusIndicator = '<div class="status-indicator"></div>';

    function setLevel(level) {
        levelParams = levels[level];
        rows = parseInt(levelParams.split('x')[0]);
        columns = parseInt(levelParams.split('x')[1]);
        cellCount = rows*columns;
        mines = levelParams.split('x')[2];
        freeCells = cellCount - mines;
    }

    function setBoard(level) {
        grid.html(statusIndicator).removeClass('disabled lose win').addClass('unstarted');
        setLevel(level);
        unstarted = true;
        for (r = 0; r < rows; r++) {
            m--;
            continue;
        }
        takeCells.push(mineCell);
        freeCells[mineCell].classList.add("mine");
    }


    body.classList.add('loaded');
});