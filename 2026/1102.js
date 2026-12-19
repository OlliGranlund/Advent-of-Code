const fs = require('fs');
const path = require('path');
const input = fs.readFileSync(path.join(__dirname, 'input', '11.txt'), 'utf8');
const inputRows = input.trim().split(/\r?\n/).filter(row => row.trim());

const instructions = inputRows.map(row => {
    const [, , left, operator, right, , , comparison, threshold] = row.trim().split(' ');
    const value = Number(operator === '+' ? right : left);
    return { operator, value, comparison, threshold: Number(threshold) };
});

const getPreviousRanges = ({ operator, value, comparison, threshold }, [min, max]) => {
    const [previousMin, previousMax] = operator === '+'
        ? [min - value, max - value]
        : [value - max, value - min];

    if (comparison === '<') {
        return [
            [previousMin, Math.min(previousMax, threshold - 1)],
            [Math.max(min, threshold), max],
        ];
    }
    if (comparison === '>') {
        return [
            [Math.max(previousMin, threshold + 1), previousMax],
            [min, Math.min(max, threshold)],
        ];
    }
    return [[previousMin, previousMax]];
};

const mergeRanges = ranges => {
    const merged = [];
    ranges.sort(([a], [b]) => a - b);
    ranges.forEach(([min, max]) => {
        if (min > max) {
            return;
        }

        const last = merged.at(-1);
        if (last && min <= last[1] + 1) {
            last[1] = Math.max(last[1], max);
        } else {
            merged.push([min, max]);
        }
    });
    return merged;
};

const target = 2026;
let candidates = [[target, target]];
instructions.reverse().forEach(instruction => {
    candidates = mergeRanges(candidates.flatMap(range => getPreviousRanges(instruction, range)));
});

const result = candidates.reduce((count, [min, max]) => count + max - min + 1, 0);
console.log(`1102: ${result}`);
