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
    const [, topRight, bottomRight, bottomLeft] = corners;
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
const centerY = Math.floor(matrix.length / 2);
const centerX = Math.floor(matrix[centerY].length / 2);

console.log(`0601: ${matrix[centerY][centerX]}`);