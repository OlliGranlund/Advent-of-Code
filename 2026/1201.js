const fs = require('fs');
const path = require('path');
const input = fs.readFileSync(path.join(__dirname, 'input', '12.txt'), 'utf8');
const sections = input.trim().split(/\r?\n(?:[ \t]*\r?\n)+/);
const startingPoint = 'T';
const expansionsAfterStartingGrid = 8;

const parseMatrix = section => section.split(/\r?\n/).map(row => row.trim().split(''));

const getOpenings = matrix => {
    const lastRow = matrix.length - 1;
    const lastColumn = matrix[0].length - 1;
    const openings = [];

    const addOpening = (side, index, x, y) => {
        if (matrix[y][x] === '.') {
            openings.push({ side, index, x, y });
        }
    };

    matrix[0].forEach((_, x) => {
        addOpening('top', x, x, 0);
        addOpening('bottom', x, x, lastRow);
    });
    matrix.forEach((_, y) => {
        addOpening('left', y, 0, y);
        addOpening('right', y, lastColumn, y);
    });

    return openings;
};

const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];

const getOpeningPaths = (matrix, openings) => openings.flatMap((from, index) => {
    const distances = matrix.map(row => row.map(() => -1));
    const queue = [from];
    distances[from.y][from.x] = 0;

    for (let head = 0; head < queue.length; head++) {
        const { x, y } = queue[head];
        for (const [dx, dy] of directions) {
            const nextX = x + dx;
            const nextY = y + dy;
            if (matrix[nextY]?.[nextX] === '.' && distances[nextY][nextX] === -1) {
                distances[nextY][nextX] = distances[y][x] + 1;
                queue.push({ x: nextX, y: nextY });
            }
        }
    }

    return openings.slice(index + 1)
        .map(to => ({ from, to, steps: distances[to.y][to.x] }))
        .filter(path => path.steps >= 0);
});

const openingKey = ({ side, index }) => `${side}[${index}]`;

const getExitsByEntry = (openings, openingPaths) => {
    const exitsByEntry = Object.fromEntries(openings.map(opening => [openingKey(opening), []]));

    for (const { from, to, steps } of openingPaths) {
        exitsByEntry[openingKey(from)].push({ exit: to, steps });
        exitsByEntry[openingKey(to)].push({ exit: from, steps });
    }

    return exitsByEntry;
};

const rooms = [];
for (let index = 0; index < sections.length; index += 3) {
    const [roomHeader, numberRows, mundaneRows] = sections.slice(index, index + 3);
    const [, room] = roomHeader.trim().match(/^Room "([^"]+)":$/);
    const numberMatrix = parseMatrix(numberRows).map(row =>
        row.map(cell => /\d/.test(cell) ? Number(cell) : cell)
    );
    const mundaneMatrix = parseMatrix(mundaneRows);
    const openings = getOpenings(mundaneMatrix);
    const openingPaths = getOpeningPaths(mundaneMatrix, openings);
    const exitsByEntry = getExitsByEntry(openings, openingPaths);

    rooms.push({ room, numberMatrix, mundaneMatrix, openings, openingPaths, exitsByEntry });
}

const roomsByName = new Map(rooms.map(room => [room.room, room]));
const getRoom = name => roomsByName.get(String(name));

const oppositeSides = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
const seams = [
    { dx: 1, dy: 0, side: 'right' },
    { dx: 0, dy: 1, side: 'bottom' },
];

const getRoomCrossings = (room, neighbor, side, oppositeSide) => {
    const neighborOpenings = new Map(neighbor.openings
        .filter(opening => opening.side === oppositeSide)
        .map(opening => [opening.index, opening]));

    return room.openings
        .filter(opening => opening.side === side && neighborOpenings.has(opening.index))
        .map(from => ({ from, to: neighborOpenings.get(from.index), steps: 1 }));
};

const roomConnectionsByName = Object.fromEntries(rooms.map(room => {
    const connectionsByDirection = Object.entries(oppositeSides).map(([side, oppositeSide]) => {
        const neighbors = rooms
            .map(neighbor => [neighbor.room, getRoomCrossings(room, neighbor, side, oppositeSide)])
            .filter(([, crossings]) => crossings.length > 0);

        return [side, Object.fromEntries(neighbors)];
    });

    return [room.room, Object.fromEntries(connectionsByDirection)];
}));

const stitchMatrices = (layout, getMatrix) => layout.flatMap(row => {
    const matrices = row.map(name => getMatrix(getRoom(name)));
    return matrices[0].map((_, y) => matrices.flatMap(matrix => matrix[y]));
});

const getTileConnections = layout => {
    const connections = [];

    layout.forEach((row, y) => row.forEach((name, x) => {
        const room = getRoom(name);
        for (const { dx, dy, side } of seams) {
            const nextX = x + dx;
            const nextY = y + dy;
            const nextRoom = getRoom(layout[nextY]?.[nextX]);
            if (!nextRoom) {
                continue;
            }

            const crossings = roomConnectionsByName[room.room][side][nextRoom.room] ?? [];
            for (const { from, to, steps } of crossings) {
                connections.push({
                    from: { x, y, room: room.room, opening: from },
                    to: { x: nextX, y: nextY, room: nextRoom.room, opening: to },
                    steps,
                });
            }
        }
    }));

    return connections;
};

const connectOpenings = (from, to, steps) => {
    from.edges.push({ to, steps });
    to.edges.push({ to: from, steps });
};

const buildOpeningGraph = (layout, summaries) => {
    const tiles = layout.map(row => row.map(name => {
        const summary = summaries.get(String(name));
        const nodes = new Map(summary.openings.map(opening => [openingKey(opening), { edges: [] }]));

        for (const { from, to, steps } of summary.openingPaths) {
            connectOpenings(nodes.get(openingKey(from)), nodes.get(openingKey(to)), steps);
        }

        return { summary, nodes };
    }));

    const columnWidths = tiles[0].map(tile => tile.summary.width);
    const rowHeights = tiles.map(row => row[0].summary.height);
    const width = columnWidths.reduce((total, size) => total + size, 0);
    const height = rowHeights.reduce((total, size) => total + size, 0);
    const boundary = new Map();
    let offsetY = 0;

    for (const [y, row] of tiles.entries()) {
        let offsetX = 0;
        for (const [x, { summary, nodes }] of row.entries()) {
            if (summary.width !== columnWidths[x] || summary.height !== rowHeights[y]) {
                throw new Error('Room matrices must align along their shared edges');
            }

            for (const { dx, dy, side } of seams) {
                const neighbor = tiles[y + dy]?.[x + dx];
                if (!neighbor) {
                    continue;
                }

                const crossings = getRoomCrossings(summary, neighbor.summary, side, oppositeSides[side]);
                for (const { from, to, steps } of crossings) {
                    connectOpenings(nodes.get(openingKey(from)), neighbor.nodes.get(openingKey(to)), steps);
                }
            }

            const outside = { top: y === 0, bottom: y === tiles.length - 1, left: x === 0, right: x === row.length - 1 };
            for (const opening of summary.openings) {
                if (outside[opening.side]) {
                    const { side } = opening;
                    const blockX = offsetX + opening.x;
                    const blockY = offsetY + opening.y;
                    const index = side === 'top' || side === 'bottom' ? blockX : blockY;
                    boundary.set(nodes.get(openingKey(opening)), { side, index, x: blockX, y: blockY });
                }
            }
            offsetX += summary.width;
        }
        offsetY += rowHeights[y];
    }

    return { width, height, boundary };
};

function* shortestDistances(starts) {
    const distances = new Map(starts.map(node => [node, 0]));
    const pending = new Set(starts);

    while (pending.size > 0) {
        let closest;
        let steps = Infinity;
        for (const node of pending) {
            if (distances.get(node) < steps) {
                closest = node;
                steps = distances.get(node);
            }
        }

        pending.delete(closest);
        yield { node: closest, steps };

        for (const { to, steps: edgeSteps } of closest.edges) {
            const candidate = steps + edgeSteps;
            if (candidate < (distances.get(to) ?? Infinity)) {
                distances.set(to, candidate);
                pending.add(to);
            }
        }
    }
}

const summarizeBlock = ({ width, height, boundary }) => {
    const openings = new Set();
    const openingPaths = [];
    const remaining = new Set(boundary.keys());

    for (const [start, from] of boundary) {
        remaining.delete(start);
        for (const { node, steps } of shortestDistances([start])) {
            if (remaining.has(node)) {
                const to = boundary.get(node);
                openings.add(from);
                openings.add(to);
                openingPaths.push({ from, to, steps });
            }
        }
    }

    // A block opening with no route to a second opening cannot carry a path through the block.
    return { width, height, openings: [...openings], openingPaths };
};

const getShortestCrossing = (room, depth) => {
    let summaries = new Map(rooms.map(room => [room.room, {
        width: room.mundaneMatrix[0].length,
        height: room.mundaneMatrix.length,
        openings: room.openings,
        openingPaths: room.openingPaths,
    }]));

    for (let level = 1; level < depth; level++) {
        summaries = new Map(rooms.map(room => [room.room,
            summarizeBlock(buildOpeningGraph(room.numberMatrix, summaries)),
        ]));
    }

    const layout = depth === 0 ? [[room.room]] : room.numberMatrix;
    const { boundary } = buildOpeningGraph(layout, summaries);
    const starts = [...boundary.keys()].filter(node => boundary.get(node).side === 'left');

    for (const { node, steps } of shortestDistances(starts)) {
        if (boundary.get(node)?.side === 'right') {
            return steps;
        }
    }

    return null;
};

const expandedNumberMatrix = stitchMatrices(getRoom(startingPoint).numberMatrix, room => room.numberMatrix);
const tileConnections = getTileConnections(expandedNumberMatrix);
// The solver counts the starting room's number grid as the first level.
const shortestCrossing = getShortestCrossing(getRoom(startingPoint), 1 + expansionsAfterStartingGrid);

console.log(`1201: ${tileConnections.length} connections between tiles`);
console.log(`1201: Shortest left-to-right path after ${expansionsAfterStartingGrid} expansions of the starting grid: ${shortestCrossing ?? 'no path'}`);
