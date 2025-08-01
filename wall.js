class Wall {
    constructor(x1, y1, x2, y2) {
        this.start = new Vector(x1, y1);
        this.end = new Vector(x2, y2);
        this.dir = this.end.sub(this.start).unit();
        this.center = this.start.add(this.end).multi_one(0.5);
        this.length = this.end.sub(this.start).mag();
        this.ref_start = new Vector(x1, y1);
        this.ref_end = new Vector(x2, y2);
        this.ref_unit = this.end.sub(this.start).unit();
        this.angular_vel = 0;
        this.angle = 0;
    }

    draw() {
        render.wall(this);
    }
}