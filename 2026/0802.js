const fs = require('fs');
const path = require('path');
const input = fs.readFileSync(path.join(__dirname, 'input', '08.txt'), 'utf8');
const inputRows = input.trim().split(/\r?\n/);
const [seed, passwordStartValue, passwordLengthValue] = inputRows.map(row => row.split(':')[1].trim());
const passwordStart = Number(passwordStartValue) + 100000000000000;
const passwordLength = Number(passwordLengthValue);
const seedLength = seed.length;

const getBlockStart = (blockIndex) => {
    const lettersBeforeBlock = blockIndex * (blockIndex + 1) / 2;
    return seedLength + lettersBeforeBlock;
};

const getBlockIndex = (index) => {
    const indexAfterSeed = index - seedLength;

    const blockIndex = Math.floor((Math.sqrt(8 * indexAfterSeed + 1) - 1) / 2);

    if (getBlockStart(blockIndex) > index) {
        return blockIndex - 1;
    }
    return blockIndex;
};

const getLetter = (index) => {
    while (index >= seedLength) {
        const blockIndex = getBlockIndex(index);
        const blockStart = getBlockStart(blockIndex);
        const offsetInBlock = index - blockStart;

        const blockLength = blockIndex + 1;
        const lastCopiedIndex = blockIndex + blockLength - 1;
        index = lastCopiedIndex - offsetInBlock;

        console.log(blockLength, lastCopiedIndex, seed[index]);
    }
    return seed[index];
};

const password = [];
const firstIndex = passwordStart - 1;
for (let i = 0; i < passwordLength; i++) {
    const index = firstIndex + i;
    password.push(getLetter(index));
}

console.log(`0802: ${password.join('')}`);
