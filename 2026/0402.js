const fs = require('fs');
const input = fs.readFileSync('input/04.txt', 'utf8');
const inputAsArray = [input.split(/\r?\n/).join('')];
let total = 0;

const validColors = ['r','o','y','g','b','v'];

const isValidLength = (length, barcode) => {
    const pattern = new Array(length).fill(null);

    for( let i = 0; i < barcode.length; i++){
        
        const char = barcode[i];
        
        if( char === '?'){
            continue;
        }

        const slot = i % length;

        if (pattern[slot] === null) {
            pattern[slot] = char;
        } else if (pattern[slot] !== char) {
            return false;
        }
    }

    return true;
}

inputAsArray.forEach(barcode => {
    const barcodeArray = barcode.split('');
    const colorSet = [...new Set(barcodeArray.filter(color => validColors.includes(color)))];
    const lowerBoundary = colorSet.length;
    const upperBoundary = barcodeArray.length;

    if ([0,1].includes(lowerBoundary)) {
        total++;
        return;
    }

    for (let length = lowerBoundary; length <= upperBoundary; length++) {
        if (isValidLength(length, barcode)) {
            total += length;
            break;
        }
    }
});

console.log(`0402: ${total}`);