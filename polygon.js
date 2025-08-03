class Polygon {
    constructor(x, y, verticies, mass, planar = false) {
        this.verticies = verticies;
        this.ref_verticies = verticies;

        this.acceleration = .1;
        this.pos = new Vector(x, y);
        this.acc = new Vector(0, 0);
        this.vel = new Vector(0, 0);

        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.elasticity = 1;
        this.planar = planar;

        this.angle = 0
        this.angular_vel = 0;

        this.keys = { w: false, a: false, s: false, d: false };

        this.#setup();
    }

    return_verticies() {
        let rot_mat = rt_matrix(this.angle);

        let verts = [];
        this.ref_verticies.forEach((vert) => {
            let vertex = rot_mat.multi_vec(vert);
            vertex = vertex.add(this.pos);
            verts.push(vertex);
        });
        return verts;
    }

    return_walls() {
        let walls = [];

        for (var i = 0; i < this.verticies.length; i += 1) {
            let ending = false;
            let vert = this.verticies[i];
            let next_vert = this.verticies[i + 1];
            if (i + 2 > this.verticies.length) {
                if (!this.planar) {
                    next_vert = this.verticies[0];
                } else ending = true;
            }

            if (!ending) walls.push(new Wall(vert.x, vert.y, next_vert.x, next_vert.y));
        }

        return walls;
    }

    return_inertia() {
        let area = 0;
        let inertia = 0;

        this.return_walls().map((wall) => {
            const cross = Vector.cross(wall.start, wall.end);

            const dot = (
                wall.start.x * wall.start.x + wall.start.x * wall.end.x + wall.end.x * wall.end.x +
                wall.start.y * wall.start.y + wall.start.y * wall.end.y + wall.end.y * wall.end.y
            );

            area += cross;
            inertia += cross * dot;
        });

        area = area / 2;
        const density = this.mass / area;
        inertia = inertia * (density / 12); // It was /6 but that was 2 times larger than the desired outcome so I changed it to /12

        return inertia;
    }

    return_offset() {
        let offset = new Vector(0, 0);
        let area = 0;

        this.return_walls().map((wall) => {
            const cross = Vector.cross(wall.start, wall.end);
            let addative = wall.start.add(wall.end).multi_one(cross);
            offset = offset.add(addative);
            area += cross;
        });

        area *= 0.5;
        offset = offset.multi_one(-(1 / (6 * area)));
        return offset;
    }

    align_to_com() {
        let offset = this.return_offset();
        this.ref_verticies.map((vert, i) => { this.ref_verticies[i] = vert.add(offset) });
    }

    update() {
        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.pos = this.pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.angle += this.angular_vel;

        this.verticies = this.return_verticies();
    }

    draw() {
        render.polygon(this);
    }

    #setup() {
        this.align_to_com();
        this.inertia = this.return_inertia();
        this.inv_inertia = this.mass === 0 ? 0 : 1 / this.inertia * 10;
        this.verticies = this.return_verticies();
    }
}