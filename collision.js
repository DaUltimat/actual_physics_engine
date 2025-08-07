function detect_collision_bb(b1, b2) {
    let dist = b1.pos.sub(b2.pos).mag();
    let radius_sum = b1.radius + b2.radius;

    if (dist <= radius_sum) {
        return true;
    } else {
        return false
    };
}

function penetration_collision_bb(b1, b2) {
    let dist_vec = b1.pos.sub(b2.pos);
    let dist = dist_vec.mag();
    let radius_sum = b1.radius + b2.radius;

    let depth = radius_sum - dist;

    let resolution = dist_vec.unit().multi_one(depth / 2);
    b1.pos = b1.pos.add(resolution);
    b2.pos = b2.pos.add(resolution.multi_one(-1));
}

function resolve_collision_bb(b1, b2) {
    let normal = b1.pos.sub(b2.pos).unit();
    let rel_vel = b1.vel.sub(b2.vel);
    let sep_vel = Vector.dot(rel_vel, normal);
    let new_sep_vel = -sep_vel * Math.min(b1.elasticity, b2.elasticity);

    let vsep_dif = new_sep_vel - sep_vel;
    let impulse = vsep_dif / (b1.inv_mass + b2.inv_mass);
    let imp_vec = normal.multi_one(impulse);

    b1.vel = b1.vel.add(imp_vec.multi_one(b1.inv_mass));
    b2.vel = b2.vel.add(imp_vec.multi_one(-b2.inv_mass));
}

function closest_point_on_LS(p, w1) {
    let b_to_w_start = w1.verticies[0].sub(p);
    if (Vector.dot(w1.dir, b_to_w_start) > 0) {
        return w1.verticies[0];
    }

    let b_to_w_end = p.sub(w1.verticies[1]);
    if (Vector.dot(w1.dir, b_to_w_end) > 0) {
        return w1.verticies[1];
    }

    let closest_dist = Vector.dot(w1.dir, b_to_w_start);
    let closest_vec = w1.dir.multi_one(closest_dist);
    return w1.verticies[0].sub(closest_vec);
}

function closest_point_btw_LS(c1, c2) {
    let shortest_dist = closest_point_on_LS(c1.verticies[0], c2).sub(c1.verticies[0]).mag();
    let closest_points = [c1.verticies[0], closest_point_on_LS(c1.verticies[0], c2)];

    if (closest_point_on_LS(c1.verticies[1], c2).sub(c1.verticies[1]).mag() < shortest_dist) {
        shortest_dist = closest_point_on_LS(c1.verticies[1], c2).sub(c1.verticies[1]).mag();
        closest_points = [c1.verticies[1], closest_point_on_LS(c1.verticies[1], c2)];
    }

    if (closest_point_on_LS(c2.verticies[0], c1).sub(c2.verticies[0]).mag() < shortest_dist) {
        shortest_dist = closest_point_on_LS(c2.verticies[0], c1).sub(c2.verticies[0]).mag();
        closest_points = [closest_point_on_LS(c2.verticies[0], c1), c2.verticies[0]];
    }

    if (closest_point_on_LS(c2.verticies[1], c1).sub(c2.verticies[1]).mag() < shortest_dist) {
        shortest_dist = closest_point_on_LS(c2.verticies[1], c1).sub(c2.verticies[1]).mag();
        closest_points = [closest_point_on_LS(c2.verticies[1], c1), c2.verticies[1]];
    }

    // c.strokeStyle = "red";
    // c.beginPath();
    // c.moveTo(closest_points[0].x, closest_points[0].y);
    // c.lineTo(closest_points[1].x, closest_points[1].y);
    // c.closePath();
    // c.stroke();
    // c.beginPath();
    // c.arc(closest_points[0].x, closest_points[0].y, c1.radius, 0, 2*Math.PI);
    // c.stroke();
    // c.beginPath();
    // c.arc(closest_points[1].x, closest_points[1].y, c2.radius, 0, 2*Math.PI);
    // c.stroke();
    return closest_points;
}

function detect_collision_bw(b1, w1) {
    let b_to_closest = closest_point_on_LS(b1.pos, w1).sub(b1.pos);
    if (b_to_closest.mag() <= b1.radius) {
        return true;
    }
}

function penetration_collision_bw(b1, w1) {
    let pen_vec = b1.pos.sub(closest_point_on_LS(b1.pos, w1));
    b1.pos = b1.pos.add(pen_vec.unit().multi_one(b1.radius - pen_vec.mag()));
}

function resolve_collision_bw(b1, w1) {
    let normal = b1.pos.sub(closest_point_on_LS(b1.pos, w1)).unit();
    let sep_vel = Vector.dot(b1.vel, normal);
    let new_sep_vel = -sep_vel * b1.elasticity;
    let vsep_dif = sep_vel - new_sep_vel;
    b1.vel = b1.vel.add(normal.multi_one(-vsep_dif));
}

function detect_collision_cc(c1, c2) {
    let balls = closest_point_btw_LS(c1, c2);
    let dist = balls[0].sub(balls[1]).mag();
    let radius_sum = c1.radius + c2.radius;

    if (dist <= radius_sum) {
        console.log("COLLISION");
        return true;
    } else return false;
}

function penetration_collision_cc(c1, c2) {
    let closest_points = closest_point_btw_LS(c1, c2);
    let dist_vec = closest_points[0].sub(closest_points[1]);
    let dist = dist_vec.mag();
    let radius_sum = c1.radius + c2.radius;

    let depth = radius_sum - dist;

    let resolution = dist_vec.unit().multi_one(depth / 2);
    c1.pos = c1.pos.add(resolution);
    c2.pos = c2.pos.add(resolution.multi_one(-1));
}

function resolve_collision_cc(c1, c2) {
    let closest_points = closest_point_btw_LS(c1, c2);
    let normal = closest_points[0].sub(closest_points[1]).unit();

    let coll_arm1 = closest_points[0].sub(c1.pos).add(normal.multi_one(c1.radius));
    let rot_vel1 = new Vector(-c1.angular_vel * coll_arm1.y, c1.angular_vel * coll_arm1.x);
    let clos_vel1 = c1.vel.add(rot_vel1);
    let coll_arm2 = closest_points[1].sub(c2.pos).add(normal.multi_one(c2.radius));
    let rot_vel2 = new Vector(-c2.angular_vel * coll_arm2.y, c2.angular_vel * coll_arm2.x);
    let clos_vel2 = c2.vel.add(rot_vel2);

    let imp_aug1 = Vector.cross(coll_arm1, normal);
    imp_aug1 = imp_aug1 * c1.inv_inertia * imp_aug1;
    let imp_aug2 = Vector.cross(coll_arm2, normal);
    imp_aug2 = imp_aug2 * c2.inv_inertia * imp_aug2;

    let rel_vel = clos_vel1.sub(clos_vel2);
    let sep_vel = Vector.dot(rel_vel, normal);
    let new_sep_vel = -sep_vel * Math.min(c1.elasticity, c2.elasticity);
    let vsep_dif = new_sep_vel - sep_vel;

    let impulse = vsep_dif / (c1.inv_mass + c2.inv_mass + imp_aug1 + imp_aug2);
    let imp_vec = normal.multi_one(impulse);

    c1.vel = c1.vel.add(imp_vec.multi_one(c1.inv_mass));
    c2.vel = c2.vel.add(imp_vec.multi_one(-c2.inv_mass));

    c1.angular_vel += c1.inv_inertia * Vector.cross(coll_arm1, imp_vec);
    c2.angular_vel -= c2.inv_inertia * Vector.cross(coll_arm2, imp_vec);
}

function get_axes_sat(object) {
    let axes = [];
    object.return_lines().forEach(line => {
        let normal = line.verticies[1].sub(line.verticies[0]).normal();
        axes.push(normal);
    });
    return axes;
}

function get_all_axes_sat(object1, object2) {
    let axes = [];
    if (object1 instanceof Polygon && object2 instanceof Polygon) {
        (object1.return_lines().concat(object2.return_lines())).forEach(line => {
            let normal = line.verticies[1].sub(line.verticies[0]).normal();
            axes.push(normal);
        });
        return axes;
    }
    if(object1 instanceof Circle && object2 instanceof Circle){
        axes.push(object2.pos.sub(object1.pos).unit());
        return axes;
    }
    if(object1 instanceof Box && object2 instanceof Box) {
        let rot_mat1 = rt_matrix(object1.angle);
        let dir1 = rot_mat1.multi_vec(new Vector(0, 1));
        let rot_mat2 = rt_matrix(object1.angle);
        let dir2 = rot_mat2.multi_vec(new Vector(0, 1));
        axes.push(dir1);
        axes.push(dir1.normal());
        axes.push(dir2);
        axes.push(dir2.normal());
        return axes;
    }
    
    if (object1 instanceof Circle) {
        axes.push(closest_vertex_to_point(object2, object1.pos).sub(object1.pos).unit());
        if (object2 instanceof Polygon) {
            object2.return_lines().forEach(line => {
                let normal = line.verticies[1].sub(line.verticies[0]).normal();
                axes.push(normal);
            });
        }
    }
    if(object1 instanceof Box) {
        let rot_mat = rt_matrix(object1.angle);
        let dir = rot_mat.multi_vec(new Vector(0, 1));
        axes.push(dir);
        axes.push(dir.normal());
    }

    if (object2 instanceof Circle) {
        if (object1 instanceof Polygon) {
            object1.return_lines().forEach(line => {
                let normal = line.verticies[1].sub(line.verticies[0]).normal();
                axes.push(normal);
            });
        }
        axes.push(closest_vertex_to_point(object1, object2.pos).sub(object2.pos).unit());
    }
    if(object2 instanceof Box) {
        let rot_mat = rt_matrix(object2.angle);
        let dir = rot_mat.multi_vec(new Vector(0, 1));
        axes.push(dir);
        axes.push(dir.normal());
    }
    return axes;
}

function closest_vertex_to_point(object, point) {
    let closest = { length: Infinity, vertex: 0 };
    object.verticies.forEach((vertex, i) => {
        let dist = vertex.sub(point).mag();
        if (dist < closest.length) {
            closest.length = dist;
            closest.vertex = vertex;
        }
    });
    return closest.vertex;
}

function first_shape_axes(object1, object2) {
    if (object1 instanceof Circle) {
        return 1;
    } else if (object1 instanceof Polygon) {
        let length = !object1.planar ? object1.verticies.length : object1.verticies.length - 1;
        if(object2 instanceof Circle) length += 1;
        return length;
    };
    if(object1 instanceof Box) {
        let length = object1.verticies.length;
        return length;
    }
}

function set_circle_verticies_along_axis(object, axis) {
    if (object instanceof Circle) {
        object.verticies = [
            object.pos.add(axis.unit().multi_one(-object.radius)),
            object.pos.add(axis.unit().multi_one(object.radius))
        ];
    }
}

function project_object_onto_axis(axis, object) {
    set_circle_verticies_along_axis(object, axis);
    let min = Vector.dot(axis, object.verticies[0]);
    let max = min;
    let collision_vert = object.verticies[0];
    for (let i = 1; i < object.verticies.length; i += 1) {
        let vert = object.verticies[i];
        let projection = Vector.dot(axis, vert);

        if (projection < min) {
            min = projection;
            collision_vert = object.verticies[i];
        };
        if (projection > max) max = projection;
    }
    return { min, max, collision_vert };
}

function detect_collision_pp_sat(object1, object2) {
    let smallest_overlap = { length: Infinity, dir: new Vector(0, 0) };
    let vertex_object;

    let axes = get_all_axes_sat(object1, object2);

    for (var i = 0; i < axes.length; i += 1) {
        let projection1 = project_object_onto_axis(axes[i], object1);
        let projection2 = project_object_onto_axis(axes[i], object2);
        let overlap = Math.min(projection1.max, projection2.max) - Math.max(projection1.min, projection2.min);
        if (overlap < 0) return false;
        if ((projection1.max > projection2.max && projection1.min < projection2.min) ||
            (projection1.max < projection2.max && projection1.min > projection2.min)) {
            let mins = Math.abs(projection1.min - projection2.min), maxs = Math.abs(projection1.max - projection2.max);
            if (mins < maxs) {
                overlap += mins;
            } else {
                overlap += maxs;
                axes[i] = axes[i].multi_one(-1);
            }
        }
        if (overlap < smallest_overlap.length) {
            smallest_overlap.length = overlap;
            if (i < first_shape_axes(object1, object2)) {
                vertex_object = object2;
                smallest_overlap.dir = projection1.max > projection2.max ? axes[i].multi_one(-1) : axes[i];
            } else {
                vertex_object = object1;
                smallest_overlap.dir = projection1.max < projection2.max ? axes[i].multi_one(-1) : axes[i];
            }
        }
    }

    let contact_vertex = project_object_onto_axis(smallest_overlap.dir, vertex_object).collision_vert;
    // smallest_overlap.dir.draw(contact_vertex.x, contact_vertex.y, smallest_overlap.length, "red");

    if(vertex_object === object2) {
        smallest_overlap.dir = smallest_overlap.dir.multi_one(-1);
    }

    return { pen: smallest_overlap.length, axis: smallest_overlap.dir, vertex: contact_vertex};
}