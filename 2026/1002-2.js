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

const buildMoves = region => {
    const ids = region.map(row => Array.from({ length: row.length }, () => -1));
    const tiles = [];
    for (const [y, row] of region.entries()) {
        for (let x = 0; x < row.length; x++) {
            if (row[x].trim() && row[x] !== '#') {
                ids[y][x] = tiles.length;
                tiles.push({ x, y });
            }
        }
    }

    const moves = tiles.map(({ x, y }, id) => directions.map(({ dx, dy }) => {
        const nextId = ids[y + dy]?.[x + dx] ?? -1;
        return nextId === -1 ? id : nextId;
    }));
    const starts = [];
    const exits = new Set();
    for (const [id, { x, y }] of tiles.entries()) {
        if (region[y][x] === '@') {
            starts.push(id);
        } else if (region[y][x] === 'S') {
            exits.add(id);
        }
    }
    return { moves, starts, exits };
};

const getExitDistances = (moves, exits) => {
    const distances = new Int32Array(moves.length).fill(-1);
    const queue = [...exits];
    for (const id of queue) {
        distances[id] = 0;
    }
    for (let index = 0; index < queue.length; index++) {
        const id = queue[index];
        for (const nextId of moves[id]) {
            if (distances[nextId] === -1) {
                distances[nextId] = distances[id] + 1;
                queue.push(nextId);
            }
        }
    }
    return distances;
};

const positionKey = positions => positions.join(',');

// A shared command can move every player, so the farthest one sets the lower bound.
const remainingSteps = (positions, distances) =>
    positions.reduce((farthest, id) => Math.max(farthest, distances[id]), 0);

const searchWithinLimit = (starts, moves, distances, limit) => {
    let frontier = [starts];
    const visited = new Set([positionKey(starts)]);
    let nextLimit = Infinity;

    for (let steps = 0; frontier.length; steps++) {
        const nextFrontier = [];
        for (const positions of frontier) {
            if (positions.every(id => distances[id] === 0)) {
                return { steps };
            }

            for (const direction of directions.keys()) {
                const nextPositions = positions.map(id => moves[id][direction]);
                const nextKey = positionKey(nextPositions);
                if (visited.has(nextKey)) {
                    continue;
                }

                const minimum = steps + 1 + remainingSteps(nextPositions, distances);
                if (minimum > limit) {
                    nextLimit = Math.min(nextLimit, minimum);
                    continue;
                }

                visited.add(nextKey);
                nextFrontier.push(nextPositions);
            }
        }
        frontier = nextFrontier;
    }
    return { nextLimit };
};

const findMinimumSteps = region => {
    const { moves, starts, exits } = buildMoves(region);
    const distances = getExitDistances(moves, exits);
    if (starts.some(id => distances[id] === -1)) {
        throw new Error('A player cannot reach an exit');
    }
    let limit = remainingSteps(starts, distances);
    // If a pass fails, retry at the smallest lower bound that it pruned.
    while (limit < Infinity) {
        const result = searchWithinLimit(starts, moves, distances, limit);
        if (result.steps !== undefined) {
            return result.steps;
        }
        limit = result.nextLimit;
    }
    throw new Error('No shared sequence reaches all exits');
};

const regionSteps = regions.map(findMinimumSteps);
console.log(`1002-2: ${regionSteps.reduce((acc,curr) => acc * curr)}`);
