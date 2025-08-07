class Capsule {
    constructor(x1, y1, x2, y2, radius, mass) {
        this.comp = [];

        let start = new Vector(x1, y1);
        let end = new Vector(x2, y2);

        let rect = { normal: start.sub(end).normal(), pos: end.add(start).multi_one(0.5) };
        let rect_verts = [
            rect.normal.multi_one(radius).add(start),
            rect.normal.multi_one(-radius).add(start),
            rect.normal.multi_one(-radius).add(end),
            rect.normal.multi_one(radius).add(end)
        ];

        let rect_poly = new Polygon(rect.pos.x, rect.pos.y, rect_verts, 1);
        this.comp.push(rect_poly);

        let circles = [new Circle(x1, y1, radius), new Circle(x2, y2, radius)];
        this.comp = this.comp.concat(circles);

        this.acceleration = .1;
        this.acc = new Vector(0, 0);
        this.vel = new Vector(0, 0);

        this.angular_vel = 0;
        
        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.inertia = this.mass * (radius ** 2 + (start.sub(end).mag() + 2 * radius) ** 2) / 12;
        this.inv_inertia = this.mass === 0 ? 0 : 1 / this.inertia;
        this.elasticity = 1;

        this.length = start.sub(end).mag();

        this.keys = { w: false, a: false, s: false, d: false, ArrowLeft: false, ArrowRight: false };
    }

    update() {
        register_c(this);
        
        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.comp[0].pos = this.comp[0].pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.comp[0].angle += this.angular_vel;
        this.comp[0].verticies = this.comp[0].return_verticies();
        // let rot_mat = rt_matrix(this.comp[0].angle);
        // let dir = rot_mat.multi_vec(new Vector(0, 1));
        // this.comp[1].pos = this.comp[0].pos.add(dir.multi_one(this.length / 2));
        // this.comp[2].pos = this.comp[0].pos.add(dir.multi_one(-this.length / 2));
        let verts = this.comp[0].verticies
        this.comp[1].pos = verts[0].add(verts[1]).multi_one(0.5);
        this.comp[2].pos = verts[2].add(verts[3]).multi_one(0.5);
    }

    draw() {
        this.comp.map(part => part.draw());
    }
}