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

        console.log(this.ref_unit);

        this.keys = { w: false, a: false, s: false, d: false };
    }

    update() {
        this.angle += this.angular_vel;
        this.angular_vel *= rotation_friction;
        let rt_mat = rt_matrix(this.angle);
        let new_direction = rt_mat.multi_vec(this.ref_unit);
        this.dir = new_direction;
        this.start = this.center.add(new_direction.multi_one(-this.length / 2));
        this.end = this.center.add(new_direction.multi_one(this.length / 2));
    }

    draw() {
        render.wall(this);
    }
}