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
const matrix = inputRows.map(row => [...row].map(value => value === '.' ? Object.keys(baseTimes) : [value]));
const directions = [
    { dx: 0, dy: -1, side: 'N', opposite: 'S' },
    { dx: 0, dy: 1, side: 'S', opposite: 'N' },
    { dx: -1, dy: 0, side: 'W', opposite: 'E' },
    { dx: 1, dy: 0, side: 'E', opposite: 'W' },
];

const renderMatrix = () => {
    matrix.forEach(row => {
        console.log(row.map(shapes => shapes.length === 1 ? shapes[0] : '.').join(''));
    });
}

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

let changed = true;
while (changed) {
    changed = false;

    matrix.forEach((row, y) => {
        row.forEach((shapes, x) => {
            if (shapes.length === 1){
                return
            };

            const remainingShapes = evalSurroundingCells(x, y);
            if (remainingShapes.length === shapes.length){
                return
            };

            matrix[y][x] = remainingShapes;
            changed = true;
        });
    });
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
console.log(`0901: ${time}`);
