const fs = require('fs');
const path = require('path');
const input = fs.readFileSync(path.join(__dirname, 'input', '11.txt'), 'utf8');
const inputRows = input.trim().split(/\r?\n/).filter(row => row.trim());

const applyInstruction = (row, acc) => {
    const [, , left, operator, right, , , comparison, threshold] = row.trim().split(' ');
    if (comparison === '<' && acc >= Number(threshold)) {
        return acc;
    }
    if (comparison === '>' && acc <= Number(threshold)) {
        return acc;
    }

    return operator === '+' ? acc + Number(right) : Number(left) - acc;
};

let acc = 2026;
inputRows.forEach(row => {
    acc = applyInstruction(row, acc);
});

console.log(`1101: ${acc}`);
