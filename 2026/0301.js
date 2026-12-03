const fs = require('fs');
const input = fs.readFileSync('input/03.txt', 'utf8');
const inputRows = input.split(/\r?\n/);
const matrix = inputRows.map(row => row.split(''));
let total = 0;

const renderMatrix = (matrix) => {
    matrix.forEach(value => {
        console.log(value);
    });
}

const getValueAtCoordinate = (matrix, x, y) => {
    if( matrix[y] && matrix[y][x] ){
        return matrix[y][x];
    }
    return null;
};

const getValuesAtHorizontalCoordinate = (matrix, value, y, xOffset) => {
    let values = [];

    if (!matrix[y]){
        return values;
    }

    matrix[y].slice(xOffset).forEach((xValue, index) => {
        const currentX = index + xOffset;
        if (xValue === value) {
            values.push({ x: currentX, y: y });
        }
    });

    return values;
};

const getValuesAtVerticalCoordinate = (matrix, value, x, yOffset) => {
    let values = [];

    matrix.slice(yOffset).forEach((row, index) => {
        const currentY = index + yOffset;
        if (row[x] === value) {
            values.push({ x: x, y: currentY });
        }
    });

    return values;
};

matrix.forEach((row, y) => {
    row.forEach((value, x) => {
        if( value === '#' ){
            const horizontalValues = getValuesAtHorizontalCoordinate(matrix, '#', y, x + 1);
            const verticalValues = getValuesAtVerticalCoordinate(matrix, '#', x, y + 1);

            if( horizontalValues.length > 0 && verticalValues.length > 0 ){
                horizontalValues.forEach(hValue => {
                    verticalValues.forEach(vValue => {
                        const width = hValue.x - x;
                        const height = vValue.y - y;

                        if( width === height && getValueAtCoordinate(matrix, hValue.x, vValue.y) === '#' ){
                            total++;
                        }
                    });
                });
            }
        }
    });
});

console.log(`0301: ${total}`);