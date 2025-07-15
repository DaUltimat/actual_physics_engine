class Wall {
    constructor(x1, y1, x2, y2) {
        this.start = new Vector(x1, y1);
        this.end = new Vector(x2, y2);
    }

    draw() {
        render.wall(this);
    }

    unit() {
        return this.end.sub(this.start).unit();
    }
}