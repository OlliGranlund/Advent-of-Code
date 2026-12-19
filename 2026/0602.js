const fs = require('fs');
const input = fs.readFileSync('input/06.txt', 'utf8');
const inputRows = input.split(/\r?\n/);
const connections = new Map();

const addConnection = (from, to) => {
    if (!connections.has(from)) {
        connections.set(from, new Set());
    }
    connections.get(from).add(to);
};

const getPerimeter = () => {
    const corners = [...connections.keys()].filter(value => connections.get(value).size === 2);
    if (corners.length !== 4) {
        console.log("not corners");
    }

    const start = Math.min(...corners);
    const perimeter = [start];
    const visited = new Set(perimeter);
    let previous = start;
    let current = Math.min(...connections.get(start));
    while (current !== start) {
        const next = [...connections.get(current)].filter(node =>
            node !== previous && connections.get(node).size <= 3
        );
        perimeter.push(current);
        visited.add(current);
        previous = current;
        [current] = next;
    }
    return perimeter;
};

const getMatrix = (perimeter) => {
    const corners = [];
    perimeter.forEach((value, index) => {
        if( connections.get(value).size === 2 ){
            corners.push(index);
        }
    });
    const [topLeft, topRight, bottomRight, bottomLeft] = corners;
    const width = topRight + 1;
    const height = bottomRight - topRight + 1;

    const visited = new Set(perimeter);
    const matrix = Array.from({ length: height }, () => Array(width));
    matrix[0] = perimeter.slice(0, width);
    matrix[height - 1] = perimeter.slice(bottomRight, bottomLeft + 1).reverse();
    for (let y = 1; y < height - 1; y++) {
        matrix[y][0] = perimeter[perimeter.length - y];
        matrix[y][width - 1] = perimeter[topRight + y];
        for (let x = 1; x < width - 1; x++) {
            const above = connections.get(matrix[y - 1][x]);
            const left = connections.get(matrix[y][x - 1]);
            const values = [...left].filter(value => above.has(value) && !visited.has(value));
            matrix[y][x] = values[0];
            visited.add(values[0]);
        }
    }

    return matrix;
};

const getPositionOfId = (matrix, id) => {
    for (let y = 0; y < matrix.length; y++) {
        const x = matrix[y].indexOf(id);
        if( x !== -1 ){
            return { x: x, y: y };
        }
    }
    return null;
};

const rotateMatrix = (matrix) => {
    return matrix.map((row, y) => row.map((_, x) => matrix[matrix.length - 1 - x][y]));
};

const flipMatrix = (matrix) => {
    return matrix.map(row => row.slice().reverse());
};

const orientMatrix = (matrix, anchors) => {
    const rotated90 = rotateMatrix(matrix);
    const rotated180 = rotateMatrix(rotated90);
    const rotated270 = rotateMatrix(rotated180);
    const orientations = [
        matrix, rotated90, rotated180, rotated270,
        flipMatrix(matrix), flipMatrix(rotated90), flipMatrix(rotated180), flipMatrix(rotated270),
    ];

    const [first, ...others] = anchors;
    let remaining = orientations.map(candidate => {
        const position = getPositionOfId(candidate, first.id);
        const offsetX = first.x - position.x;
        const offsetY = first.y - position.y;
        return { matrix: candidate, offsetX, offsetY };
    });

    others.forEach(anchor => {
        remaining = remaining.filter(candidate => {
            const position = getPositionOfId(candidate.matrix, anchor.id);
            const x = position.x + candidate.offsetX;
            const y = position.y + candidate.offsetY;
            return x === anchor.x && y === anchor.y;
        });
    });

    if (remaining.length !== 1) {
        throw new Error(`Expected one matching orientation, found ${remaining.length}`);
    }
    return remaining[0];
};

inputRows.forEach(line => {
    const row = line.trim();
    if (!row) {
        return;
    }

    const separator = row.indexOf('-', 1);
    const key = Number(row.slice(0, separator));
    const values = row.slice(separator + 1).split(',').map(Number);

    values.forEach(value => {
        addConnection(key, value);
        addConnection(value, key);
    });
});

const matrix = getMatrix(getPerimeter());
const anchors = [
    { id: 1, x: 47, y: 30 },
    { id: 2, x: 29, y: 59 },
    { id: 3, x: 56, y: 35 },
];
const oriented = orientMatrix(matrix, anchors);
const light2026 = getPositionOfId(oriented.matrix, 2026);
const x = light2026.x + oriented.offsetX;
const y = light2026.y + oriented.offsetY;

console.log(`0602: ${x},${y}`);
