const fs = require('fs');
const input = fs.readFileSync('input/02.txt', 'utf8');
const inputAsArray = input.split('');

const colors = [
    'r','o','y','g','b','v'
];
const colorIds = {};
colors.forEach((color, index) => {
    colorIds[color] = index;
});

const colorCounts = inputAsArray.reduce((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
}, {}); 

let preptotal = 0;
let reorderedProgram = [];
let prepcurrentValue = colorIds[colors[0]]

inputAsArray.forEach(() => {
    let maxDistance = -1;
    let selectedColor = null;
    let selectedIds = prepcurrentValue;

    Object.keys(colorCounts).forEach(color => {
        if (colorCounts[color] > 0) {
            const targetIds = colorIds[color];
            const distance = (targetIds === prepcurrentValue) 
                ? 6 
                : (targetIds - prepcurrentValue + 6) % 6;

            if (distance > maxDistance) {
                maxDistance = distance;
                selectedColor = color;
                selectedIds = targetIds;
            }
        }
    });

    if (selectedColor) {
        reorderedProgram.push(selectedColor);
        preptotal += maxDistance;
        colorCounts[selectedColor]--;
        prepcurrentValue = selectedIds;
    }
});

let currentValue = colorIds[colors[0]]
let total = 0;


reorderedProgram.forEach(value => {
    const targetPos = colorIds[value];
    const distance = targetPos === currentValue ? 6 : (targetPos - currentValue + 6) % 6;
    total += distance;
    currentValue = targetPos;
});

console.log(`0202: ${total}`);