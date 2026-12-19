const fs = require('fs');
const input = fs.readFileSync('input/09.txt', 'utf8');
const inputRows = input.trimEnd().split(/\r?\n/);
const connections = {
    '|': 'NS',
    '-': 'WE',
    'F': 'SE',
    '7': 'SW',
    'L': 'NE',
    'J': 'NW',
    '#': '',
};
const baseTimes = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13,
}
const traceShapes = Object.keys(baseTimes);
let matrix = [];
let traceCount = 0;
const guessesToTry = [];
for (const inputRow of inputRows) {
    const row = [];
    for (const value of inputRow) {
        if (value === '.') {
            row.push(traceShapes);
        } else {
            row.push([value]);
        }
        if (value !== '#') {
            traceCount++;
        }
    }
    matrix.push(row);
}
const directions = [
    { dx: 0, dy: -1, side: 'N', opposite: 'S' },
    { dx: 0, dy: 1, side: 'S', opposite: 'N' },
    { dx: -1, dy: 0, side: 'W', opposite: 'E' },
    { dx: 1, dy: 0, side: 'E', opposite: 'W' },
];

const renderMatrix = () => {
    matrix.forEach(row => {
        const tiles = row.map(shapes => {
            if (shapes.length === 1) {
                return shapes[0];
            }
            return '.';
        });

        console.log(tiles);
    });
}

const evalSurroundingCells = (matrix, x, y) => {
    return matrix[y][x].filter(shape => directions.every(({ dx, dy, side, opposite }) => {
        const neighborShapes = matrix[y + dy]?.[x + dx] ?? ['#'];
        const connects = connections[shape].includes(side);
        return neighborShapes.some(neighborShape =>
            connections[neighborShape].includes(opposite) === connects
        );
    }));
};

const hasPrematureLoop = (matrix) => {
    const visited = new Set();

    for (const [y, row] of matrix.entries()) {
        for (const [x, shapes] of row.entries()) {
            if (shapes[0] === '#' || visited.has(`${x},${y}`)) {
                continue;
            }

            const group = new Set();
            const pending = [[x, y]];
            let closed = true;
            while (pending.length > 0) {
                const [traceX, traceY] = pending.pop();
                const tile = `${traceX},${traceY}`;
                if (group.has(tile)) {
                    continue;
                }

                group.add(tile);
                visited.add(tile);
                const forced = directions.filter(({ side }) =>
                    matrix[traceY][traceX].every(shape => connections[shape].includes(side))
                );
                if (forced.length < 2) {
                    closed = false;
                }
                for (const { dx, dy } of forced) {
                    pending.push([traceX + dx, traceY + dy]);
                }
            }

            if (closed && group.size < traceCount) {
                return true;
            }
        }
    }
    return false;
};

if (traceCount > 0) {
    guessesToTry.push({ matrix });
}

let solutionFound = false;
let attempt = 0;
while (guessesToTry.length > 0) {
    const guess = guessesToTry.pop();
    matrix = guess.matrix;
    attempt++;

    let changed = true;
    let guessIsPossible = true;
    let pass = 0;
    while (changed && guessIsPossible) {
        changed = false;
        pass++;
        let updatedTiles = 0;

        for (let y = 0; y < matrix.length && guessIsPossible; y++) {
            const row = matrix[y];
            for (const [x, shapes] of row.entries()) {
                if (shapes[0] === '#') {
                    continue;
                }

                const remainingShapes = evalSurroundingCells(matrix, x, y);
                if (remainingShapes.length === 0) {
                    guessIsPossible = false;
                    break;
                } else if (remainingShapes.length < shapes.length) {
                    row[x] = remainingShapes;
                    updatedTiles++;
                    changed = true;
                }
            }
        }
    }
    if (!guessIsPossible || hasPrematureLoop(matrix)) {
        continue;
    }

    let nextTile;
    for (const [y, row] of matrix.entries()) {
        for (const [x, shapes] of row.entries()) {
            if (shapes.length > 1 && (!nextTile || shapes.length < nextTile.shapes.length)) {
                nextTile = { x, y, shapes };
            }
        }
    }
    if (!nextTile) {
        solutionFound = true;
        break;
    }

    const { x, y, shapes } = nextTile;
    for (let index = shapes.length - 1; index >= 0; index--) {
        const shape = shapes[index];
        const nextTrial = matrix.map(row => row.slice());
        nextTrial[y][x] = [shape];
        guessesToTry.push({ matrix: nextTrial, x, y, shape });
    }
}

if (!solutionFound) {
    return null;
}

let time = 0;
matrix.forEach((row, y) => {
    row.forEach((shapes, x) => {
        const [value] = shapes;
        if (shapes.length !== 1 || value === '#') {
            return;
        }
        const baseTime = baseTimes[value];
        const posTime = 1 + (y) + (x * 1000);
        time += baseTime * posTime;
    });
});

renderMatrix();
console.log(`0902: ${time}`);
