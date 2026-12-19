const fs = require('fs');
const path = require('path');
const input = fs.readFileSync(path.join(__dirname, 'input', '07.txt'), 'utf8');
const inputRows = input.split(/\r?\n/);

const knownValues = new Map();
const unknownValues = [];

const getBetween = (between) => {
    const [first, second] = between.map(letter => knownValues.get(letter));
    if (!first || !second) {
        return null;
    }

    const x = (first.x + second.x) / 2;
    const y = (first.y + second.y) / 2;
    return { x, y };
};

inputRows.forEach(line => {
    const row = line.trim();
    if (!row) {
        return;
    }

    if (row.includes(' is between ')) {
        const [letter, endpoints] = row.split(' is between ');
        const between = endpoints.split(' and ');
        unknownValues.push({ letter, between });
        return;
    }

    if (row.includes(' is at ')) {
        const [letter, coordinates] = row.split(' is at ');
        const [x, y] = coordinates.split(',').map(Number);
        knownValues.set(letter, { x, y });
        return;
    }

    const [letter, relation] = row.split(' is ');
    const [offsets, from] = relation.split(' from ');
    const [dx, dy] = offsets.split(',').map(Number);
    unknownValues.push({ letter, from, dx, dy });
});

while (unknownValues.length > 0) {
    const previousLength = unknownValues.length;

    for (let i = unknownValues.length - 1; i >= 0; i--) {
        const { letter, between, from, dx, dy } = unknownValues[i];

        if (between) {
            const position = getBetween(between);
            if (!position) {
                continue;
            }
            knownValues.set(letter, position);
        } else {
            const reference = knownValues.get(from);
            if (!reference) {
                continue;
            }
            knownValues.set(letter, { x: reference.x + dx, y: reference.y + dy });
        }

        unknownValues.splice(i, 1);
    }

    if (unknownValues.length === previousLength) {
        break;
    }
}

const shovelPosition = knownValues.get('SHOVEL');
let result = '';
if (shovelPosition) {
    const { x, y } = shovelPosition;
    result = `${x},${y}`;
} else {
    result = 'shovel position unresolved';
}

console.log(`0701: ${result}`);
