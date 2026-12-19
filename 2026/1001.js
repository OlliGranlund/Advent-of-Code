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

const bfs = (region, start) => {
    const queue = [{ ...start, steps: 0 }];
    const visited = new Set([`${start.x},${start.y}`]);

    for (let index = 0; index < queue.length; index++) {
        const { x, y, steps } = queue[index];
        if (region[y][x] === 'S') {
            return steps;
        }

        for (const { dx, dy } of directions) {
            const nextX = x + dx;
            const nextY = y + dy;
            const tile = region[nextY]?.[nextX];
            const key = `${nextX},${nextY}`;
            if (!tile?.trim() || tile === '#' || visited.has(key)) {
                continue;
            }

            visited.add(key);
            queue.push({ x: nextX, y: nextY, steps: steps + 1 });
        }
    }
};

// Walls isolate the sections, so each search from @ can reach only its own section's S.
const regionSteps = regions.map(region => {
    let steps = 0;
    for (const [y, row] of region.entries()) {
        for (let x = 0; x < row.length; x++) {
            if (row[x] === '@') {
                let sectionSteps = 0;
                sectionSteps = bfs(region, { x, y });
                steps += sectionSteps;
            }
        }
    }
    return steps;
});

console.log(`1001: ${regionSteps.reduce((acc,curr) => acc * curr)}`);
