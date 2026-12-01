const fs = require('fs');
const input = fs.readFileSync('input/01.txt', 'utf8');
const inputAsArray = input.split(/\r?\n/);
let keyAnswerCount = 3;
let keyValsObj = {};
let keyValsArr = [];
let total = 0;

inputAsArray.forEach(value => {
    if( !keyValsObj[value] ){
        keyValsObj[value] = 1;
    } else {
        keyValsObj[value]++;
    }
});

keyValsArr = Object.entries(keyValsObj).sort((a,b) => b[1] - a[1])

keyValsArr.splice(keyValsArr.length - keyAnswerCount, keyAnswerCount).forEach(arr => {
    const key = arr[0];

    if( total === 0 ){
        total = key;
    } else {
        total = total * key;
    }
});

console.log(`0102: ${total}`);