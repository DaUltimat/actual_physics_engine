class Circle {
    constructor(x, y, radius, offset = new Vector(0, 0), color = "red") {
        this.verticies = [];
        this.pos = new Vector(x, y);
        this.radius = radius;
        this.offset = offset;
        this.color = color;
    }

    sync(bodyPos, bodyAngle) {
        const rot_mat = rt_matrix(bodyAngle);
        const rotatedOffset = rot_mat.multi_vec(this.offset);
        this.pos = bodyPos.add(rotatedOffset);
    }

    draw() {
        render.circle(this.pos, this.radius, this.color);
    }
}

class Polygon {
    constructor(x, y, verticies, dont_align = false, offset = new Vector(0, 0)) {
        this.verticies = verticies;
        this.ref_verticies = verticies;
        this.pos = new Vector(x, y);
        this.angle = 0;
        this.winding = this.get_winding();
        this.offset = offset;
        // if(check_concavity) this.ref_verticies = this.fix_concavity();
        this.dont_align = dont_align;
        this.#setup();
    }

    sync(bodyPos, bodyAngle) {
        const rot_mat = rt_matrix(bodyAngle);
        const rotatedOffset = rot_mat.multi_vec(this.offset);
        this.pos = bodyPos.add(rotatedOffset);
        this.angle = bodyAngle;
        this.verticies = this.return_verticies();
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

    return_lines() {
        let lines = [];

        for (var i = 0; i < this.verticies.length; i += 1) {
            let ending = false;
            let vert = this.verticies[i];
            let next_vert = this.verticies[i + 1];
            if (i + 2 > this.verticies.length) {
                if (!this.planar) {
                    next_vert = this.verticies[0];
                } else ending = true;
            }

            if (!ending) lines.push(new Line(vert.x, vert.y, next_vert.x, next_vert.y));
        }

        return lines;
    }

    get_winding() {
        let area = 0;

        for (let i = 0; i < this.verticies.length; i++) {
            let a = this.verticies[i];
            let b = this.verticies[(i + 1) % this.verticies.length];

            area += Vector.cross(a, b);
        }

        return area > 0 ? 1 : -1;
    }

    return_inertia(mass) {
        let area = 0;
        let inertia = 0;

        this.return_lines().map((line) => {
            const cross = Vector.cross(line.verticies[0], line.verticies[1]);

            const dot = (
                line.verticies[0].x * line.verticies[0].x + line.verticies[0].x * line.verticies[1].x + line.verticies[1].x * line.verticies[1].x +
                line.verticies[0].y * line.verticies[0].y + line.verticies[0].y * line.verticies[1].y + line.verticies[1].y * line.verticies[1].y
            );

            area += cross;
            inertia += cross * dot;
        });

        area = area / 2;
        console.log(area);
        if(area == 0) return 1000;
        const density = mass / area;
        inertia = inertia * (density / 12); // It was /6 but that was 2 times larger than the desired outcome so I changed it to /12

        return inertia;
    }

    return_offset() {
        let offset = new Vector(0, 0);
        let area = 0;

        this.return_lines().map((line) => {
            const cross = Vector.cross(line.verticies[0], line.verticies[1]);
            let addative = line.verticies[0].add(line.verticies[1]).multi_one(cross);
            offset = offset.add(addative);
            area += cross;
        });

        area *= 0.5;
        if(area == 0) return new Vector(0, 0);

        offset = offset.multi_one(-(1 / (6 * area)));
        return offset;
    }

    align_to_com() {
        let offset = this.return_offset();
        this.ref_verticies.map((vert, i) => { this.ref_verticies[i] = vert.add(offset) });
    }

    draw() {
        render.polygon(this);
    }

    fix_concavity() {
        const verts = this.ref_verticies.map(v => [v.x, v.y]);
        console.log(verts);
        
        if (!decomp.isSimple(verts)) {
            console.warn("Polygon is not simple.");
            // return [];
        }
        
        const parts = decomp.quickDecomp(verts);
        console.log(parts);
        return parts.map(part => part.map(([x, y]) => new Vector(x, y)));
    }

    #setup() {
        if(!this.dont_align) this.align_to_com();
        this.verticies = this.return_verticies();
    }
}

class Line {
    constructor(x1, y1, x2, y2) {
        this.verticies = [new Vector(x1, y1), new Vector(x2, y2)];
        this.dir = this.verticies[1].sub(this.verticies[0]).unit();
        this.length = this.verticies[1].sub(this.verticies[0]).mag();
        this.pos = this.verticies[0].add(this.verticies[1]).multi_one(0.5);
    }

    draw() {
        render.line(this);
    }
}