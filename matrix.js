class Matrix {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.data = [];

        for(let i = 0; i < this.rows; i += 1) {
            this.data[i] = [];
            for(let j = 0; j < this.cols; j += 1) {
                this.data[i][j] = 0;
            }
        }
    }

    multi_vec(vec) {
        let result = new Vector(0, 0);
        result.x = this.data[0][0] * vec.x + this.data[0][1] * vec.y;
        result.y = this.data[1][0] * vec.x + this.data[1][1] * vec.y;
        return result;
    }
}

function rt_matrix(angle) {
    let mat = new Matrix(2, 2);
    mat.data[0][0] = Math.cos(angle);
    mat.data[0][1] = -Math.sin(angle);
    mat.data[1][0] = Math.sin(angle);
    mat.data[1][1] = Math.cos(angle);
    return mat;
}