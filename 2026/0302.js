const fs = require('fs');
const input = fs.readFileSync('input/03.txt', 'utf8');
const inputRows = input.split(/\r?\n/);
const matrix = inputRows.map(row => row.split(''));
const allHashtags = [];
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

matrix.forEach((row, y) => {
    row.forEach((value, x) => {
        if( value === '#' ){
            allHashtags.push({ x, y });
        }
    });
});

allHashtags.forEach(hashtagLeft => {
    const { x: xl, y: yl } = hashtagLeft;

    allHashtags.forEach(hashtagBot => {
        const { x: xb, y: yb } = hashtagBot;
        if( yb > yl && xb >= xl && !(xl === xb && yl === yb) ){

            const width = xb - xl;
            const height = yb - yl;

            // had to flip width and height
            const hashtagRight = getValueAtCoordinate(matrix, xb + height, yb - width);

            if( hashtagRight === '#' ){
                const hashtagTop = getValueAtCoordinate(matrix, xl + height, yl - width);
                if( hashtagTop === '#' ){
                    total++;
                }
            }
        }
    });
});

console.log(`0302: ${total}`);