function rt_matrix(angle) {
    let mat = new Matrix(2, 2);
    mat.data[0][0] = Math.cos(angle);
    mat.data[0][1] = -Math.sin(angle);
    mat.data[1][0] = Math.sin(angle);
    mat.data[1][1] = Math.cos(angle);
    return mat;
}