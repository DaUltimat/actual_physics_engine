class Ball {
    constructor(x, y, radius, mass, color = "red") {
        this.acceleration = .1;
        this.pos = new Vector(x, y);
        this.acc = new Vector(0, 0);
        this.vel = new Vector(0, 0);

        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.elasticity = .25;
        this.radius = radius;

        this.color = color;

        this.verticies = [];

        this.keys = { w: false, a: false, s: false, d: false };
    }

    update() {
        register_b(this);
        this.update_pos();
    }

    update_pos() {
        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.pos = this.pos.add(this.vel);
    }

    draw() {
        render.circle(this.pos, this.radius, this.color);
    }
}