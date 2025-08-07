class Box {
    constructor(x, y, width, height, mass) {
        this.comp = [];

        let half_width = width / 2, half_height = height / 2;
        let rect_verts = [new Vector(-half_width, -half_height), new Vector(-half_width, half_height), new Vector(half_width, half_height), new Vector(half_width, -half_height)];

        let rect_poly = new Polygon(x, y, rect_verts, 1);
        this.comp.push(rect_poly);

        this.acceleration = .1;
        this.acc = new Vector(0, 0);
        this.vel = new Vector(0, 0);

        this.angular_vel = 0;
        
        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.inertia = this.mass * (height ** 2 + width ** 2) / 12;
        this.inv_inertia = this.mass === 0 ? 0 : 1 / this.inertia;
        this.elasticity = 1;

        this.keys = { w: false, a: false, s: false, d: false, ArrowLeft: false, ArrowRight: false };
    }

    update() {
        register_bx(this);

        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.acc.x += 0.01;
        this.comp[0].pos = this.comp[0].pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.comp[0].angle += this.angular_vel;
        this.comp[0].verticies = this.comp[0].return_verticies();
    }

    draw() {
        this.comp[0].draw();
    }
}