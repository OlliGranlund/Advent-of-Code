const fs = require('fs');
const path = require('path');
const input = fs.readFileSync(path.join(__dirname, 'input', '07.txt'), 'utf8');
const inputRows = input.split(/\r?\n/);

const letters = new Set();
const knownValues = new Map();
let unknownValues = [];

const findOffset = ({ letter, from, dx, dy }) => {
    const position = knownValues.get(letter);
    const reference = knownValues.get(from);
    if (reference) {
        if (!position) {
            knownValues.set(letter, { x: reference.x + dx, y: reference.y + dy });
        }
        return true;
    }
    if (position) {
        knownValues.set(from, { x: position.x - dx, y: position.y - dy });
        return true;
    }
    return false;
};

const findBetween = ({ letter, between }) => {
    const middle = knownValues.get(letter);
    const [first, second] = between.map(name => knownValues.get(name));

    if (first && second) {
        if (!middle) {
            knownValues.set(letter, { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 });
        }
        return true;
    }
    if (middle && (first || second)) {
        const other = first || second;
        const missing = first ? between[1] : between[0];
        knownValues.set(missing, { x: 2 * middle.x - other.x, y: 2 * middle.y - other.y });
        return true;
    }
    return false;
};

const addTerm = (terms, letter, amount) => {
    const value = (terms.get(letter) || 0) + amount;
    if (value === 0) {
        terms.delete(letter);
    } else {
        terms.set(letter, value);
    }
};

const getEquation = ({ letter, between, from, dx = 0, dy = 0 }) => {
    let points = [[letter, 1], [from, -1]];
    if (between) {
        const [first, second] = between;
        points = [[letter, 2], [first, -1], [second, -1]];
    }
    const terms = new Map();
    let x = -dx;
    let y = -dy;

    points.forEach(([name, weight]) => {
        const position = knownValues.get(name);
        if (position) {
            x += weight * position.x;
            y += weight * position.y;
        } else {
            addTerm(terms, name, weight);
        }
    });
    return { terms, x, y };
};

const replaceLetters = (terms, x, y, letterValues) => {
    for (const [letter, value] of letterValues) {
        const amount = terms.get(letter);
        if (!amount) {
            continue;
        }

        terms.delete(letter);
        value.terms.forEach((weight, name) => {
            addTerm(terms, name, amount * weight);
        });
        x += amount * value.x;
        y += amount * value.y;
    }

    return { x, y };
};

const getFormulas = () => {
    const letterValues = new Map();
    unknownValues.forEach(clue => {
        const { terms, x, y } = getEquation(clue);
        const value = replaceLetters(terms, x, y, letterValues);
        if (terms.size === 0) {
            return;
        }

        const [name, weight] = terms.entries().next().value;
        terms.delete(name);
        terms.forEach((amount, term) => {
            terms.set(term, -amount / weight);
        });
        letterValues.set(name, { terms, x: -value.x / weight, y: -value.y / weight });
    });
    return letterValues;
};

inputRows.forEach(line => {
    const row = line.trim();
    if (!row) {
        return;
    }

    if (row.includes(' is between ')) {
        const [letter, endpoints] = row.split(' is between ');
        const between = endpoints.split(' and ');
        letters.add(letter);
        between.forEach(name => letters.add(name));
        unknownValues.push({ letter, between });
        return;
    }

    if (row.includes(' is at ')) {
        const [letter, coordinates] = row.split(' is at ');
        const [x, y] = coordinates.split(',').map(Number);
        letters.add(letter);
        knownValues.set(letter, { x, y });
        return;
    }

    const [letter, relation] = row.split(' is ');
    const [offsets, from] = relation.split(' from ');
    const [dx, dy] = offsets.split(',').map(Number);
    letters.add(letter);
    letters.add(from);
    unknownValues.push({ letter, from, dx, dy });
});

let previousSize;
do {
    previousSize = knownValues.size;
    unknownValues = unknownValues.filter(clue => {
        if (clue.between) {
            return !findBetween(clue);
        }
        return !findOffset(clue);
    });
} while (knownValues.size > previousSize);

const formulas = getFormulas();
const relativeValues = new Map();

letters.forEach(letter => {
    if (knownValues.has(letter) || !formulas.has(letter)) {
        return;
    }

    const terms = new Map([[letter, 1]]);
    const { x, y } = replaceLetters(terms, 0, 0, formulas);
    if (terms.size === 0) {
        knownValues.set(letter, { x, y });
    } else {
        relativeValues.set(letter, { terms, x, y });
    }
});

const position = knownValues.get('X');
let result = 'X not calculated';
if (position) {
    result = `${position.x},${position.y}`;
}

console.log(`0702: ${result}`);
