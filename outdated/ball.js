class Ball {
    constructor(x, y, radius, mass, color = "red") {
        this.comp = [new Circle(x, y, radius)];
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

        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.comp[0].pos = this.comp[0].pos.add(this.vel);
    }

    draw() {
        this.comp[0].draw();
    }
}