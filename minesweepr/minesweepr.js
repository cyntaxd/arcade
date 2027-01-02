document.addEventListener('DOMContentLoaded', function () {
    const body = document.body;
    const board = document.querySelector('#board');
    const grid = document.querySelector('#grid');
    const timerDisplay = document.querySelector('#timer');
    const mineCounter = document.querySelector('#minecounter');
    const levelSelect = document.querySelector('#level');
    const resetButton = document.querySelector('.reset');

    const levels = {
        beginner: { rows: 9, columns: 9, mines: 10 },
        intermediate: { rows: 16, columns: 16, mines: 44 },
        expert: { rows: 16, columns: 30, mines: 99 }
    };

    const countColors = {
        0: '',
        1: 'blue',
        2: 'green',
        3: 'red',
        4: 'blue-dark',
        5: 'maroon',
        6: 'turquoise',
        7: 'purple',
        8: 'gray-dark'
    };

    let level = levelSelect.value;
    let rows = 0;
    let columns = 0;
    let mineCount = 0;
    let mineTally = 0;
    let freeCells = 0;
    let timer = null;
    let time = 0;
    let unstarted = true;
    let pausedTime = null;
    let finished = false;

    body.classList.add('loaded');

    function formatCounter(value) {
        return value < 10 ? '0' + value : String(value);
    }

    function resetTimer() {
        window.clearInterval(timer);
        timer = null;
        time = 0;
        timerDisplay.textContent = '000';
    }

    function startTimer() {
        if (timer !== null) return;

        timer = window.setInterval(function () {
            time++;

            if (time < 10) {
                timerDisplay.textContent = '00' + time;
            } else if (time < 100) {
                timerDisplay.textContent = '0' + time;
            } else {
                timerDisplay.textContent = String(time);
            }
        }, 1000);
    }

    function stopTimer() {
        window.clearInterval(timer);
        timer = null;
    }

    function setLevel(selectedLevel) {
        level = selectedLevel;

        const settings = levels[level];
        rows = settings.rows;
        columns = settings.columns;
        mineCount = settings.mines;
        freeCells = rows * columns - mineCount;
    }

    function setBoard(selectedLevel) {
        stopTimer();
        resetTimer();
        setLevel(selectedLevel);

        unstarted = true;
        finished = false;
        pausedTime = null;
        mineTally = mineCount;

        mineCounter.textContent = formatCounter(mineTally);
        grid.innerHTML =
            '<div class="status-indicator" role="button" tabindex="0" aria-label="Reset board"></div>';
        grid.className = 'unstarted';

        for (let row = 0; row < rows; row++) {
            const rowElement = document.createElement('div');
            rowElement.className = 'row';

            for (let column = 0; column < columns; column++) {
                const index = row * columns + column;
                const cell = document.createElement('div');

                cell.className = 'cell';
                cell.dataset.cell = String(index);
                cell.setAttribute('role', 'button');
                cell.setAttribute('aria-label', 'Hidden cell');

                rowElement.appendChild(cell);
            }

            grid.appendChild(rowElement);
        }
    }

    function getCell(index) {
        return grid.querySelector(
            '.cell[data-cell="' + index + '"]'
        );
    }

    function getAdjacentIndexes(index) {
        const row = Math.floor(index/columns);
        const column = index % columns;
        const adjacent = [];
        
        for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
            for (let columnOffset = -1; columnOffset <= 1; columnOffset++) {
                if (rowOffset === 0 && columnOffset === 0) continue;

                const adjacentRow = row + rowOffset;
                const adjacentColumn = column + columnOffset;

                if (
                    adjacentRow >= 0 &&
                    adjacentRow < rows &&
                    adjacentColumn >= 0 &&
                    adjacentColumn < columns
                ) {
                    adjacent.push(adjacentRow * columns + adjacentColumn);
                }
            }
        }

        return adjacent;
    }

    function layMines(firstIndex) {
        const safeIndexes = new Set([
            firstIndex,
            ...getAdjacentIndexes(firstIndex)
        ]);

        const availableIndexes = [];

        for (let index = 0; index < rows * columns; index++) {
            if (!safeIndexes.has(index)) {
                availableIndexes.push(index);
            }
        }

        for (let index = availableIndexes.length -1; index > 0; index--) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            const temporary = availableIndexes[index];

            availableIndexes[index] = availableIndexes[randomIndex];
            availableIndexes[randomIndex] = temporary;
        }

        for (let index = 0; index < mineCount; index++) {
            getCell(availableIndexes[index]).classList.add('mine');
        }

        grid.querySelectorAll('.cell').forEach(function (cell) {
            if (cell.classList.contains('mine')) return;

            const index = Number(cell.dataset.cell);
            const adjacentMines = getAdjacentIndexes(index).filter(
                function (adjacentIndex) {
                    return getCell(adjacentIndex).classList.contains('mine');
                }
            ).length;

            if (adjacentMines > 0) {
                const number = document.createElement('i');
                number.textContent = String(adjacentMines);
                cell.appendChild(number);
                cell.classList.add(countColors[adjacentMines]);
            } else {
                cell.classList.add('zero');
            }
        });
    }

    function updateMineCounter() {
        mineCounter.textContent = formatCounter(mineTally);
    }

    function revealAdjacentZeros(cell) {
        getAdjacentIndexes(Number(cell.dataset.cell)).forEach(
            function (index) {
                const adjacentCell = getCell(index);

                if (
                    !adjacentCell ||
                    adjacentCell.classList.contains('mine') ||
                    adjacentCell.classList.contains('revealed') ||
                    adjacentCell.classList.contains('flagged')
                ) {
                    return;
                }

                adjacentCell.classList.add('revealed');
                adjacentCell.setAttribute('aria-label', 'Revealed');

                if (adjacentCell.classList.contains('zero')) {
                    revealAdjacentZeros(adjacentCell);
                }
            }
        );
    }

    function revealCell(cell) {
        if (
            !cell ||
            cell.classList.contains('revealed') ||
            cell.classList.contains('flagged') ||
            cell.classList.contains('maybe')
        ) {
            return;
        }

        cell.classList.add('revealed');
        cell.setAttribute('aria-label', 'Revealed');

        if (cell.classList.contains('mine')) {
            lose();
            return;
        }

        if (cell.classList.contains('zero')) {
            revealAdjacentZeros(cell);
        }

        statusCheck();
    }

    function toggleFlag(cell) {
        if (cell.classList.contains('revealed') || finished) return;
        
        if (cell.classList.contains('flagged')) {
            cell.classList.remove('flagged');
            cell.classList.add('maybe');
            mineTally++;
        } else if (cell.classList.contains('maybe')) {
            cell.classList.remove('maybe');
            const flag = cell.querySelector('.flag');
            if (flag) flag.remove();
        } else {
            cell.classList.add('flagged');
            const flag = document.createElement('span');
            flag.className = 'flag';
            cell.appendChild(flag);
            mineTally--;
        }
        
        updateMineCounter();
    }

    function clearAdjacent(cell) {
        if (
            !cell.classList.contains('revealed') ||
            cell.classList.contains('zero') ||
            finished
        ) {
            return;
        }

        const adjacentIndexes = getAdjacentIndexes(Number(cell.dataset.cell));

        let adjacentMines = 0;
        let adjacentFlags = 0;

        adjacentIndexes.forEach(function (index) {
            const adjacentCell = getCell(index);

            if (adjacentCell.classList.contains('mine')) {
                adjacentMines++;
            }
 
            if (adjacentCell.classList.contains('flagged')) {
                adjacentFlags++;
            }
        });

        if (adjacentFlags !== adjacentMines) return;

        let correctClear = true;

        adjacentIndexes.forEach(function(index) {
            const adjacentCell = getCell(index);

            if (adjacentCell.classList.contains('mine')) {
                if (!adjacentCell.classList.contains('flagged')) {
                    adjacentCell.classList.add('revealed');
                    correctClear = false;
                }
            } else if (adjacentCell.classList.contains('flagged')) {
                adjacentCell.classList.add('incorrect');
                correctClear = false;
            }
        });

        if (!correctClear) {
            lose();
            return;
        }

        adjacentIndexes.forEach(function (index) {
            const adjacentCell = getCell(index);

            if (!adjacentCell.classList.contains('mine')) {
                revealCell(adjacentCell);
            }
        });
    }

    function statusCheck() {
        const revealedFreeCells = grid.querySelectorAll(
            '.cell.revealed:not(.mine)'
        ).length;

        if (revealedFreeCells === freeCells) {
            stopTimer();
            finished = true;

            grid.classList.remove('unstarted');
            grid.classList.add('disabled', 'win');

            resetHighScore(level, time);
        }
    }

    function lose() {
        if (finished) return;

        finished = true;
        stopTimer();

        grid.classList.remove('unstarted');
        grid.classList.add('disabled', 'lose');

        grid.querySelectorAll('.cell.mine').forEach(function (mine) {
            mine.classList.add('revealed');
        });
    }

    function resetHighScore(selectedLevel, winTime) {
        const previousScore = localStorage.getItem(selectedLevel);

        if (
            previousScore === null ||
            winTime < Number(previousScore)
        ) {
            localStorage.setItem(selectedLevel, String(winTime));
            populateHighScore(selectedLevel, winTime, true);
        }
    }

    function populateHighScore(selectedLevel, highScore, highlight) {
        let leaderboard = document.querySelector('#leaderboard');

        if (!leaderboard) {
            leaderboard = document.createElement('div');
            leaderboard.id = 'leaderboard';
            leaderboard.innerHTML = `
                <h4>High Scores</h4>
                <ul>
                    <li class="beginner"></li>
                    <li class="intermediate"></li>
                    <li class="expert"></li>
                </ul>
                <div>
                    <button id="score-reset" class="game-button">Clear Scores</button>
                </div>
            `;

            board.querySelector('.bottom').appendChild(leaderboard);
        }

        ['beginner', 'intermediate', 'expert'].forEach(
            function (scoreLevel) {
                const storedScore = localStorage.getItem(scoreLevel);
                const scoreItem =
                    leaderboard.querySelector('.' + scoreLevel);

                if (!scoreItem) return;

                scoreItem.innerHTML =
                    storedScore === null
                        ? '<span>' + scoreLevel + '</span>: --'
                        : '<span>' + scoreLevel + '</span>: ' +
                          Number(storedScore) +
                          ' seconds';
            }
        );

        if (highlight) {
            leaderboard.querySelectorAll('.highlight').forEach(
                function (item) {
                    item.classList.remove('highlight');
                }
            );

            const scoreItem = leaderboard.querySelector('.' + selectedLevel);

            if (scoreItem) {
                scoreItem.classList.add('highlight');
            }
        }
    }

    grid.addEventListener('click', function (event) {
        const cell = event.target.closest('.cell');

        if (!cell || finished) return;

        event.preventDefault();

        if (unstarted) {
            layMines(Number(cell.dataset.cell));
            unstarted = false;
            grid.classList.remove('unstarted')
            startTimer();
        }

        if (event.altKey) {
            toggleFlag(cell);
            return;
        }

        if (cell.classList.contains('revealed')) {
            clearAdjacent(cell);
            return;
        }

        revealCell(cell);
    });

    grid.addEventListener('contextmenu', function (event) {
        const cell = event.target.closest('.cell');

        if (!cell) return;

        event.preventDefault();

        if (unstarted) {
            layMines(Number(cell.dataset.cell));
            unstarted = false;
            grid.classList.remove('unstarted');
            startTimer();
        }

        toggleFlag(cell);
    });

    grid.addEventListener('mousedown', function (event) {
        const cell = event.target.closest('.cell');

        if (
            !cell ||
            cell.classList.contains('revealed') ||
            cell.classList.contains('flagged') ||
            event.altKey ||
            event.button === 2
        ) {
            return;
        }

        cell.classList.add('mousedown');
    });

    grid.addEventListener('mouseup', function () {
        grid.querySelectorAll('.cell.mousedown').forEach(
            function (cell) {
                cell.classList.remove('mousedown');
            }
        );
    });

    grid.addEventListener('mouseleave', function () {
        grid.querySelectorAll('.cell.mousedown').forEach(
            function(cell) {
                cell.classList.remove('mousedown');
            }
        );
    });

    window.addEventListener('blur', function () {
        if (timer !== null) {
            stopTimer();
            pausedTime = time;
        }
    });

    window.addEventListener('focus', function () {
        if (pausedTime !== null && !finished) {
            time = pausedTime;
            pausedTime = null;
            startTimer();
        }
    });

     levelSelect.addEventListener('change', function () {
        setBoard(levelSelect.value);
    });

    resetButton.addEventListener('click', function () {
        setBoard(level);
    });

    grid.addEventListener('click', function (event) {
        if (!event.target.closest('.status-indicator')) return;

        setBoard(level);
    });

    grid.addEventListener('keydown', function (event) {
        if (
            event.key !== 'Enter' &&
            event.key !== ' '
        ) {
            return;
        }

        if (!event.target.closest('.status-indicator')) return;

        event.preventDefault();
        setBoard(level);
    });

    board.querySelector('.bottom').addEventListener(
        'click',
        function (event) {
            if (!event.target.closest('#score-reset')) return;

            ['beginner', 'intermediate', 'expert'].forEach(
                function (scoreLevel) {
                    localStorage.removeItem(scoreLevel);
                }
            );

            populateHighScore(level, null, false);
        }
    );

    setBoard(level);
    populateHighScore(level, null, false);
});