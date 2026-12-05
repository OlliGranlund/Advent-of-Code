const fs = require('fs');
const path = require('path');
const input = fs.readFileSync(path.join(__dirname, 'input', '05.txt'), 'utf8');
const buttonRules = input.substring(1).slice(0, -1).split('] [');

const applyRule = (display, rule) => {
    if (rule === 'oct') {
        return BigInt(display).toString(8);
    }

    if (rule === 'bksp') {
        return display.slice(0, -1) || '0';
    }

    if (rule.includes('->')) {
        const [from, to] = rule.split('->');
        return display.replaceAll(from, to);
    }

    if (rule.startsWith('*')) {
        return String(BigInt(display) * BigInt(rule.slice(1)));
    }

    if (rule.startsWith('/')) {
        return String(BigInt(display) / BigInt(rule.slice(1)));
    }

    return display === '0' ? rule : display + rule;
};

// inspired by 2024/1001.js
const sumReachableValues = (rules) => {
    const queue = ['0'];
    const visitedDisplays = new Set(queue);
    const values = new Set([0n]);
    let total = 0n;

    for (let head = 0; head < queue.length; head++) {
        const display = queue[head];

        for (const rule of rules) {
            const nextDisplay = applyRule(display, rule);

            if (nextDisplay.length > 4 || visitedDisplays.has(nextDisplay)) {
                continue;
            }

            visitedDisplays.add(nextDisplay);
            queue.push(nextDisplay);

            const value = BigInt(nextDisplay);
            if (!values.has(value)) {
                values.add(value);
                total += value;
            }
        }
    }

    return total;
};

const total = sumReachableValues(buttonRules);

console.log(`0502: ${total}`);
