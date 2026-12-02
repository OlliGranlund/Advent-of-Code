const fs = require('fs');
const input = fs.readFileSync('input/02.txt', 'utf8');
const inputAsArray = input.split('');
let currentIndex = 0;

const loop = [
    'r','o','y','g','b','v','r','o','y','g','b','v'
];

console.log( inputAsArray );

let total = 0;

inputAsArray.forEach(value => {
    let nextIndex = loop.indexOf(value, currentIndex + 1);
    let distance = Math.abs(nextIndex - currentIndex);
    total += distance;
    currentIndex = loop.indexOf(value);
});

console.log(`0201: ${total}`);