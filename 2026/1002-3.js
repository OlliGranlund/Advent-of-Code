const fs = require('fs');
const path = require('path');
const input = fs.readFileSync(path.join(__dirname, 'input', '10.txt'), 'utf8');

const regions = [];
let region = [];
for (const row of input.split(/\r?\n/)) {
    if (!row[0]?.trim()) {
        if (region.length > 0) {
            regions.push(region);
            region = [];
        }
        continue;
    }

    region.push(row);
}
if (region.length > 0) {
    regions.push(region);
}

const directions = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
];

const positionKey = positions => positions.map(({ x, y }) => `${x},${y}`).join(';');

const bfs = (region, starts) => {
    const queue = [{ positions: starts, steps: 0 }];
    const visited = new Set([positionKey(starts)]);

    for (let index = 0; index < queue.length; index++) {
        const { positions, steps } = queue[index];
        if (positions.every(({ x, y }) => region[y][x] === 'S')) {
            return steps;
        }

        for (const { dx, dy } of directions) {
            const nextPositions = positions.map(position => {
                const x = position.x + dx;
                const y = position.y + dy;
                const tile = region[y]?.[x];
                return !tile?.trim() || tile === '#' ? position : { x, y };
            });
            const key = positionKey(nextPositions);
            if (visited.has(key)) {
                continue;
            }

            visited.add(key);
            queue.push({ positions: nextPositions, steps: steps + 1 });
        }
    }

    throw new Error('No shared sequence reaches all exits');
};

const regionSteps = regions.map(region => {
    const starts = [];
    for (const [y, row] of region.entries()) {
        for (let x = 0; x < row.length; x++) {
            if (row[x] === '@') {
                starts.push({ x, y });
            }
        }
    }
    return bfs(region, starts);
});

console.log(`1002-3: ${regionSteps}`);
console.log(`1002-3: ${regionSteps.reduce((acc,curr) => acc * curr)}`);
