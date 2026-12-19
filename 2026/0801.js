const fs = require('fs');
const path = require('path');
const input = fs.readFileSync(path.join(__dirname, 'input', '08.txt'), 'utf8');
const inputRows = input.trim().split(/\r?\n/);
const [seed, passwordStartValue, passwordLengthValue] = inputRows.map(row => row.split(':')[1].trim());
const passwordStart = Number(passwordStartValue);
const passwordLength = Number(passwordLengthValue);
const workStringMinLength = passwordStart + passwordLength;

const workString = seed.split('');
let index = 0;
const passwordEnd = passwordStart + passwordLength;

while (workString.length < passwordEnd) {
    const count = index + 1;

    const letters = [...workString].splice(index, count);
    workString.push(...letters.reverse());
    index++;

    if( index >= workStringMinLength){
        break;
    }
}

const password = workString.splice(passwordStart - 1, passwordLength).join('');

console.log(`0802: ${password}`);
