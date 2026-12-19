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

const getNextPosition = (region, position, { dx, dy }) => {
    const x = position.x + dx;
    const y = position.y + dy;
    const tile = region[y]?.[x];
    return !tile?.trim() || tile === '#' ? position : { x, y };
};

const getExitDistances = (region, exits) => {
    const distances = region.map(row => [...row].map(() => -1));
    const queue = [...exits];
    for (const { x, y } of exits) {
        distances[y][x] = 0;
    }

    // Work back from the exits to get each tile's distance on its own.
    for (let index = 0; index < queue.length; index++) {
        const position = queue[index];
        for (const direction of directions) {
            const { x, y } = getNextPosition(region, position, direction);
            if (distances[y][x] === -1) {
                distances[y][x] = distances[position.y][position.x] + 1;
                queue.push({ x, y });
            }
        }
    }

    return distances;
};

const positionKey = positions => positions.map(({ x, y }) => `${x},${y}`).join(';');

const takeBestState = queue => {
    let best = 0;
    for (let index = 1; index < queue.length; index++) {
        const state = queue[index];
        const currentBest = queue[best];
        if (state.estimate < currentBest.estimate ||
            (state.estimate === currentBest.estimate && state.steps > currentBest.steps)) {
            best = index;
        }
    }
    return queue.splice(best, 1)[0];
};

const findMinimumSteps = (region, starts, exits) => {
    const distances = getExitDistances(region, exits);
    if (starts.some(({ x, y }) => distances[y][x] === -1)) {
        throw new Error('A player cannot reach an exit');
    }

    // One command can move every player, so the farthest one sets the lower bound.
    const remainingSteps = positions => positions.reduce((farthest, { x, y }) =>
        Math.max(farthest, distances[y][x]), 0
    );
    const startKey = positionKey(starts);
    const queue = [{ positions: starts, key: startKey, steps: 0, estimate: remainingSteps(starts) }];
    const bestSteps = new Map([[startKey, 0]]);

    while (queue.length > 0) {
        const { positions, key, steps, estimate } = takeBestState(queue);
        if (steps !== bestSteps.get(key)) {
            continue;
        }
        if (estimate === steps) {
            return steps;
        }

        for (const direction of directions) {
            const nextPositions = positions.map(position => getNextPosition(region, position, direction));
            const nextKey = positionKey(nextPositions);
            const nextSteps = steps + 1;
            if (nextSteps >= (bestSteps.get(nextKey) ?? Infinity)) {
                continue;
            }

            bestSteps.set(nextKey, nextSteps);
            queue.push({
                positions: nextPositions,
                key: nextKey,
                steps: nextSteps,
                estimate: nextSteps + remainingSteps(nextPositions),
            });
        }
    }

    throw new Error('No shared sequence reaches all exits');
};

const regionSteps = regions.map(region => {
    const starts = [];
    const exits = [];
    for (const [y, row] of region.entries()) {
        for (let x = 0; x < row.length; x++) {
            if (row[x] === '@') {
                starts.push({ x, y });
            } else if (row[x] === 'S') {
                exits.push({ x, y });
            }
        }
    }
    return findMinimumSteps(region, starts, exits);
});

console.log(`1002: ${regionSteps}`);
