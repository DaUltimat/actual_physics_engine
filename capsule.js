class Capsule {
    constructor(x1, y1, x2, y2, radius, mass) {
        this.start = new Vector(x1, y1);
        this.end = new Vector(x2, y2);

        this.radius = radius;

        this.acceleration = .1;
        this.acc = new Vector(0, 0);
        this.vel = new Vector(0, 0);
        this.pos = this.start.add(this.end).multi_one(0.5);

        this.angle = 0;
        this.angular_vel = 0;

        this.length = this.end.sub(this.start).mag();
        this.dir = this.end.sub(this.start).unit();
        this.ref_dir = this.end.sub(this.start).unit();
        this.ref_angle = Math.acos(Vector.dot(this.ref_dir, new Vector(1, 0)));
        if (Vector.cross(this.ref_dir, new Vector(1, 0)) > 0) {
            this.ref_angle *= -1;
        }

        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
<<<<<<< HEAD
        this.inertia = this.mass * (this.radius ** 2 + (this.length + 2 * this.radius) ** 2) / 12;
=======
        this.inertia = this.mass * (this.radius**2 + (this.length+2*this.radius)**2) / 12;
>>>>>>> d617ca473ef448d92195ffe622dc1343cc7ac312
        this.inv_inertia = this.mass === 0 ? 0 : 1 / this.inertia;
        this.elasticity = 1;

        this.keys = { w: false, a: false, s: false, d: false, ArrowLeft: false, ArrowRight: false };
    }

    update() {
        register_c(this);

        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.pos = this.pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.angle += this.angular_vel;

        let rot_mat = rt_matrix(this.angle);
        this.dir = rot_mat.multi_vec(this.ref_dir);

        this.start = this.pos.add(this.dir.multi_one(-this.length / 2));
        this.end = this.pos.add(this.dir.multi_one(this.length / 2));
    }

    draw() {
        render.capsule(this);
    }
}