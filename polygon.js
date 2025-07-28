class Polygon {
    constructor(x, y, verticies, mass, planar = false) {
        this.verticies = verticies;

        this.acceleration = .1;
        this.pos = new Vector(x, y);
        this.acc = new Vector(0, 0);
        this.vel = new Vector(0, 0);

        this.mass = mass;
        this.inv_mass = this.mass == 0 ? 0 : 1 / this.mass;
        this.elasticity = 1;
        this.planar = planar;

        this.angle = 0;
        this.angular_vel = 0;

        this.keys = { w: false, a: false, s: false, d: false };
    }

    return_verticies() {
        let rot_mat = rt_matrix(this.angle);

        let verts = [];
        this.verticies.forEach((vert) => {
            let vertex = rot_mat.multi_vec(vert);
            vertex = vertex.add(this.pos);
            verts.push(vertex);
        });
        return verts;
    }

    return_walls() {
        let walls = [];
        let verticies = this.return_verticies();

        for (var i = 0; i < verticies.length; i += 1) {
            let ending = false;
            let vert = verticies[i];
            let next = verticies[i + 1];
            if (i + 2 > verticies.length) {
                if (!this.planar) {
                    next = verticies[0];
                } else ending = true;
            }

            if (!ending) {
                walls.push(new Wall(vert.x, vert.y, next.x, next.y));
            }
        }

        return walls;
    }

    update() {
        this.acc = this.acc.unit().multi_one(this.acceleration);
        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.multi_one(friction);
        this.pos = this.pos.add(this.vel);

        this.angular_vel *= rotation_friction;
        this.angle += this.angular_vel;
    }
}