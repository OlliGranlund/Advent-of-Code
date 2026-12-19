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
const matrix = inputRows.map(row => [...row].map(value => value === '.' ? traceShapes : [value]));
const traceTiles = [];
matrix.forEach((row, y) => {
    row.forEach((shapes, x) => {
        if (shapes[0] !== '#') {
            traceTiles.push({ x, y });
        }
    });
});
const directions = [
    { dx: 0, dy: -1, side: 'N', opposite: 'S' },
    { dx: 0, dy: 1, side: 'S', opposite: 'N' },
    { dx: -1, dy: 0, side: 'W', opposite: 'E' },
    { dx: 1, dy: 0, side: 'E', opposite: 'W' },
];

const getShapesAtCoordinate = (x, y) => matrix[y]?.[x] ?? ['#'];

const evalSurroundingCells = (x, y) => {
    return matrix[y][x].filter(shape => directions.every(direction => {
        const neighborShapes = getShapesAtCoordinate(x + direction.dx, y + direction.dy);
        const connects = connections[shape].includes(direction.side);
        return neighborShapes.some(neighborShape =>
            connections[neighborShape].includes(direction.opposite) === connects
        );
    }));
};

const addNeighbors = (pending, x, y) => {
    for (const { dx, dy } of directions) {
        pending.push({ x: x + dx, y: y + dy });
    }
};

const narrowShapes = (pending, changes) => {
    while (pending.length > 0) {
        const { x, y } = pending.pop();
        const shapes = getShapesAtCoordinate(x, y);
        if (shapes[0] === '#') {
            continue;
        }

        const remainingShapes = evalSurroundingCells(x, y);
        if (remainingShapes.length === 0) {
            return false;
        }
        if (remainingShapes.length < shapes.length) {
            changes.push({ x, y, shapes });
            matrix[y][x] = remainingShapes;
            addNeighbors(pending, x, y);
        }
    }
    return true;
};

const hasPrematureLoop = tilesToCheck => {
    const visited = new Set();

    for (const { x, y } of tilesToCheck) {
        if (visited.has(`${x},${y}`)) {
            continue;
        }

        const pending = [{ x, y }];
        let groupSize = 0;
        let closed = true;
        while (pending.length > 0) {
            const tile = pending.pop();
            const key = `${tile.x},${tile.y}`;
            if (visited.has(key)) {
                continue;
            }

            visited.add(key);
            groupSize++;
            const shapes = matrix[tile.y][tile.x];
            const forced = directions.filter(({ side }) =>
                shapes.every(shape => connections[shape].includes(side))
            );
            if (forced.length < 2) {
                closed = false;
            }
            for (const { dx, dy } of forced) {
                pending.push({ x: tile.x + dx, y: tile.y + dy });
            }
        }

        if (closed && groupSize < traceTiles.length) {
            return true;
        }
    }
    return false;
};

const applyShapes = (x, y, shapes, changes) => {
    changes.push({ x, y, shapes: matrix[y][x] });
    matrix[y][x] = shapes;

    const pending = [{ x, y }];
    addNeighbors(pending, x, y);

    // A new forced loop must include a tile whose candidates changed.
    return narrowShapes(pending, changes) && !hasPrematureLoop(changes);
};

if (traceTiles.length === 0 || !narrowShapes(traceTiles.slice(), []) || hasPrematureLoop(traceTiles)) {
    return;
}

let changed = true;
while (changed) {
    changed = false;

    for (const { x, y } of traceTiles) {
        const shapes = matrix[y][x];
        if (shapes.length === 1) {
            continue;
        }

        const remainingShapes = [];
        for (const shape of shapes) {
            const changes = [];
            const possible = applyShapes(x, y, [shape], changes);

            // Restore the guess and any changes it caused before trying another shape.
            while (changes.length > 0) {
                const previous = changes.pop();
                matrix[previous.y][previous.x] = previous.shapes;
            }

            if (possible) {
                remainingShapes.push(shape);
            }
        }

        if (remainingShapes.length === 0) {
            return;
        }
        if (remainingShapes.length < shapes.length) {
            if (!applyShapes(x, y, remainingShapes, [])) {
                return;
            }
            changed = true;
        }
    }

}

if (traceTiles.some(({ x, y }) => matrix[y][x].length > 1)) {
    return;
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

console.log(`0902-2: ${time}`);
