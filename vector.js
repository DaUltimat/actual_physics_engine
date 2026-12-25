class Vector {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    add(vec) {
        return new Vector(this.x + vec.x, this.y + vec.y);
    }
    sub(vec) {
        return new Vector(this.x - vec.x, this.y - vec.y);
    }
    multi_one(val) {
        return new Vector(this.x * val, this.y * val);
    }
    multi(vec) {
        return new Vector(this.x * vec.x, this.y * vec.y);
    }
    div(vec) {
        return new Vector(this.x / vec.x, this.y / vec.y);
    }

    mag() {
        return Math.sqrt(this.x ** 2 + this.y ** 2);
    }

    normal() {
        return new Vector(-this.y, this.x).unit();
    }

    c_normal() {
        return new Vector(this.y, -this.x).unit();
    }

    unit() {
        if (this.mag() == 0) {
            return new Vector(0, 0);
        }
        return new Vector(this.x / this.mag(), this.y / this.mag());
    }

    draw(x, y, scale, color = "black") {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + this.x * scale, y + this.y * scale);
        c.strokeStyle = color;
        c.stroke();
    }

    is(vec) {
        return ((this.x == vec.x) && (this.y == vec.y));
    }

    static dot(v1, v2) {
        return v1.x * v2.x + v1.y * v2.y;
    }

    static cross(v1, v2) {
        return v1.x * v2.y - v1.y * v2.x;
    }

    static triple(v1, v2, v3) {
        const dotAC = Vector.dot(v1, v3);
        const dotBC = Vector.dot(v2, v3);
        return new Vector(dotAC * v2.x - dotBC * v1.x, dotAC * v1, v2.y - dotBC * v1.y);
    }
}