class Body {
    constructor(x, y) {
        this.comp = [];
        this.pos = new Vector(x, y);
        this.mass = 0;
        this.inv_mass = 0
        this.inertia = 0
        this.inv_inertia = 0;
        this.elasticity = .7;
        
        this.acceleration = .5;
        this.acc = new Vector(0, 0);
        this.vel = new Vector(0, 0);
        this.angle = 0;
        this.angular_vel = 0;

        this.bounds = new Array(4);

        this.keys = { w: false, a: false, s: false, d: false, ArrowLeft: false, ArrowRight: false };
    }

    draw() {}
    display() {}
    sync_comps() {
        this.comp.forEach((part, i) => {
            part.sync(this.pos, this.angle);
        });
    }
    update() {}
    round_vels() {
        if (Math.abs(this.vel.x) < 0.01 * this.mass) this.vel.x = 0;
        if (Math.abs(this.vel.y) < 0.01 * this.mass) this.vel.y = 0;
        if (Math.abs(this.angular_vel) < 0.0001 * this.mass) this.angular_vel = 0;
    }
}

class Berb extends Body {
        constructor(x, y, mass) {
        super();
        this.comp = [];
        this.pos = new Vector(x, y);

        let head = new Circle(0, 0, 40, new Vector(0, -50));
        let body_upper_left = new Polygon(x, y, [
            new Vector( 0,   25),
            new Vector(-20,  25),
            new Vector(-60, -25),
            new Vector(-40, -35),
            new Vector( 0,  -10),
        ], true);
        let body_upper_right = new Polygon(x, y, [
            new Vector(0,   25),
            new Vector(20,  25),
            new Vector(60, -25),
            new Vector(40, -35),
            new Vector(0,  -10),
        ], true);
        let body_middle = new Polygon(x, y, [
            new Vector( 20, 45),
            new Vector(-20, 45),
            new Vector(-20, 25),
            new Vector( 20, 25)
        ], true);
        let body_lower = new Polygon(x, y, [
            new Vector( 20, 45),
            new Vector(-20, 45),
            new Vector(-30, 70),
            new Vector( 30, 70)
        ], true);
        let ass = new Polygon(x, y, [
            new Vector( 20, 80),
            new Vector(-20, 80),
            new Vector(-30, 70),
            new Vector( 30, 70)
        ], true);

        this.comp.push(head);
        this.comp.push(body_upper_left);
        this.comp.push(body_upper_right);
        this.comp.push(body_middle);
        this.comp.push(body_lower);
        this.comp.push(ass);
        
        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.inertia = this.mass * 150; //CHANGE
        this.inv_inertia = this.mass === 0 ? 0 : 1 / this.inertia;
    }

    update() {
        register_berb(this);

        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.acc.x += 0.01;
        this.pos = this.pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.angle += this.angular_vel;

        this.round_vels();
    }

    sync_comps() {
        this.comp.forEach((part, i) => {
            part.sync(this.pos, this.angle);
        });
    }

    draw() {
        this.comp.forEach(part => {
            part.draw();
        });
    }
}

class Box extends Body {
    constructor(x, y, width, height, mass) {
        super();
        this.comp = [];
        this.pos = new Vector(x, y);

        let half_width = width / 2, half_height = height / 2;
        let rect_verts = [new Vector(-half_width, -half_height), new Vector(-half_width, half_height), new Vector(half_width, half_height), new Vector(half_width, -half_height)];

        let rect_poly = new Polygon(x, y, rect_verts);
        this.comp.push(rect_poly);
        
        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.inertia = this.mass * (height ** 2 + width ** 2) / 12;
        this.inv_inertia = this.mass === 0 ? 0 : 1 / this.inertia;
    }

    update() {
        register_bx(this);

        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.acc.x += 0.01;
        this.pos = this.pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.angle += this.angular_vel;

        this.round_vels();
    }

    sync_comps() {
        this.comp[0].pos = this.pos;
        this.comp[0].angle = this.angle;
        this.comp[0].verticies = this.comp[0].return_verticies();
    }

    draw() {
        this.comp[0].draw();
    }
}

class Ball extends Body {
    constructor(x, y, radius, mass, color = "red") {
        super();
        this.pos = new Vector(x, y);
        this.comp = [new Circle(x, y, radius)];
        this.radius = radius;
        
        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;

        this.color = color;
    }

    update() {
        register_b(this);

        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.pos = this.pos.add(this.vel);

        this.round_vels();
    }

    sync_comps() {
        this.comp[0].pos = this.pos;
    }

    draw() {
        this.comp[0].draw();
    }
}

class Capsule extends Body {
    constructor(x1, y1, x2, y2, radius, mass) {
        super();
        this.comp = [];

        let start = new Vector(x1, y1);
        let end = new Vector(x2, y2);

        let rect = { normal: start.sub(end).normal(), pos: end.add(start).multi_one(0.5) };

        let rect_poly = new Polygon(rect.pos.x, rect.pos.y, [
            rect.normal.multi_one(radius).add(start),
            rect.normal.multi_one(-radius).add(start),
            rect.normal.multi_one(-radius).add(end),
            rect.normal.multi_one(radius).add(end)
        ]);
        this.comp.push(rect_poly);

        this.pos = this.comp[0].pos;

        let circles = [new Circle(x1, y1, radius), new Circle(x2, y2, radius)];
        this.comp = this.comp.concat(circles);
        
        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.inertia = this.mass * (radius ** 2 + (start.sub(end).mag() + 2 * radius) ** 2) / 12;
        this.inv_inertia = this.mass === 0 ? 0 : 1 / this.inertia;

        this.dir = start.sub(end).unit();
        this.ref_dir = this.dir;

        this.length = start.sub(end).mag();
    }

    update() {
        register_c(this);
        
        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.pos = this.pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.angle += this.angular_vel;

        this.round_vels();
    }

    sync_comps() {
        this.comp[0].pos = this.pos;
        this.comp[0].angle = this.angle;
        this.comp[0].verticies = this.comp[0].return_verticies();
        let verts = this.comp[0].verticies;
        this.comp[1].pos = verts[0].add(verts[1]).multi_one(0.5);
        this.comp[2].pos = verts[2].add(verts[3]).multi_one(0.5);
        let rot_mat = rt_matrix(this.comp[0].angle);
        this.dir = rot_mat.multi_vec(this.ref_dir);
    }

    draw() {
        this.comp.map(part => part.draw());
    }
}

class Wall extends Body {
    constructor(x1, y1, x2, y2) {
        super();
        this.pos = new Vector(x1, y1).add(new Vector(x2, y2)).multi_one(0.5);
        this.comp = [new Polygon(this.pos.x, this.pos.y, [new Vector(x1, y1).sub(this.pos), new Vector(x2, y2).sub(this.pos)], false, true)];
    }

    update() {}
    sync_comps() {}

    draw() {
        render.line(this.comp[0]);
    }
}

class Triangle extends Body {
    constructor(x1, y1, x2, y2, x3, y3, mass) {
        super();
        this.pos = new Vector(x1, y1).add(new Vector(x2, y2)).add(new Vector(x3, y3)).multi_one(1 / 3);
        this.comp = [new Polygon(this.pos.x, this.pos.y, [new Vector(x1, y2), new Vector(x2, y2), new Vector(x3, y3)])];
        
        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.inertia = this.comp[0].return_inertia(this.mass) / 100;
        this.inv_inertia = this.inertia == 0 ? 0 : 1 / this.inertia;
    }

    update() {
        register_bx(this);

        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.pos = this.pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.angle += this.angular_vel;

        this.round_vels();
    }

    sync_comps() {
        this.comp[0].pos = this.pos;
        this.comp[0].angle = this.angle;
        this.comp[0].verticies = this.comp[0].return_verticies();
    }

    draw() {
        this.comp[0].draw();
    }
}

class Socket extends Body {
    constructor(pos, mass) {
        super();
        this.pos = pos;
        let res_1 = generate_circle_vertices(100, 0, 16, .6);
        let res_2 = generate_circle_vertices(140, 0, 16, .6);
        this.comp = [new Polygon(this.pos.x, this.pos.y, res_2.concat(res_1))];
        
        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.inertia = this.comp[0].return_inertia(this.mass) / 100;
        this.inv_inertia = this.inertia == 0 ? 0 : 1 / this.inertia;
    }

    update() {
        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.pos = this.pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.angle += this.angular_vel;

        this.round_vels();
    }

    sync_comps() {
        this.comp[0].pos = this.pos;
        this.comp[0].angle = this.angle;
        this.comp[0].verticies = this.comp[0].return_verticies();
    }

    draw() {
        this.comp[0].draw();
    }
}