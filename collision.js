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
    let b_to_w_start = w1.start.sub(p);
    if (Vector.dot(w1.dir, b_to_w_start) > 0) {
        return w1.start;
    }

    let b_to_w_end = p.sub(w1.end);
    if (Vector.dot(w1.dir, b_to_w_end) > 0) {
        return w1.end;
    }

    let closest_dist = Vector.dot(w1.dir, b_to_w_start);
    let closest_vec = w1.dir.multi_one(closest_dist);
    return w1.start.sub(closest_vec);
}

function closest_point_btw_LS(c1, c2) {
    let shortest_dist = closest_point_on_LS(c1.start, c2).sub(c1.start).mag();
    let closest_points = [c1.start, closest_point_on_LS(c1.start, c2)];

    if (closest_point_on_LS(c1.end, c2).sub(c1.end).mag() < shortest_dist) {
        shortest_dist = closest_point_on_LS(c1.end, c2).sub(c1.end).mag();
        closest_points = [c1.end, closest_point_on_LS(c1.end, c2)];
    }

    if (closest_point_on_LS(c2.start, c1).sub(c2.start).mag() < shortest_dist) {
        shortest_dist = closest_point_on_LS(c2.start, c1).sub(c2.start).mag();
        closest_points = [closest_point_on_LS(c2.start, c1), c2.start];
    }

    if (closest_point_on_LS(c2.end, c1).sub(c2.end).mag() < shortest_dist) {
        shortest_dist = closest_point_on_LS(c2.end, c1).sub(c2.end).mag();
        closest_points = [closest_point_on_LS(c2.end, c1), c2.end];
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

function get_axes_sat(poly) {
    let axes = [];
    poly.return_walls().forEach(wall => {
        let normal = wall.end.sub(wall.start).normal();
        axes.push(normal);
    });
    return axes;
}

function project_poly_onto_axis(axis, poly) {
    let min = Vector.dot(axis, poly.verticies[0]);
    let max = min;
    let collision_vert = poly.verticies[0];
    for (let i = 1; i < poly.verticies.length; i += 1) {
        let vert = poly.verticies[i];
        let projection = Vector.dot(axis, vert);

        if (projection < min) {
            min = projection;
            collision_vert = poly.verticies[i];
        };
        if (projection > max) max = projection;
    }
    return { min, max, collision_vert };
}

function detect_collision_pp_sat(poly1, poly2) {
    let smallest_overlap = { length: Infinity, dir: new Vector(0, 0) };
    let vertex_object;

    let poly1_axes = get_axes_sat(poly1);
    let poly2_axes = get_axes_sat(poly2);

    for (var i = 0; i < poly1_axes.length; i += 1) {
        let projection1 = project_poly_onto_axis(poly1_axes[i], poly1);
        let projection2 = project_poly_onto_axis(poly1_axes[i], poly2);
        let overlap = Math.min(projection1.max, projection2.max) - Math.max(projection1.min, projection2.min);
        if (overlap < 0) return false;
        if ((projection1.max > projection2.max && projection1.min < projection2.min) ||
            (projection1.max < projection2.max && projection1.min > projection2.min)) {
            let mins = Math.abs(projection1.min - projection2.min), maxs = Math.abs(projection1.max - projection2.max);
            if (mins < maxs) {
                overlap += mins;
            } else {
                overlap += maxs;
                poly1_axes[i] = poly1_axes[i].multi_one(-1);
            }
        }
        if (overlap < smallest_overlap.length) {
            smallest_overlap.length = overlap;
            vertex_object = poly2;
            smallest_overlap.dir = projection1.max > projection2.max ? poly1_axes[i].multi_one(-1) : poly1_axes[i];
        }
    }

    for (var j = 0; j < poly2_axes.length; j += 1) {
        let projection1 = project_poly_onto_axis(poly2_axes[j], poly1);
        let projection2 = project_poly_onto_axis(poly2_axes[j], poly2);
        let overlap = Math.min(projection1.max, projection2.max) - Math.max(projection1.min, projection2.min);
        if (overlap < 0) return false;
        if ((projection1.max > projection2.max && projection1.min < projection2.min) ||
            (projection1.max < projection2.max && projection1.min > projection2.min)) {
            let mins = Math.abs(projection1.min - projection2.min), maxs = Math.abs(projection1.max - projection2.max);
            if (mins < maxs) {
                overlap += mins;
            } else {
                overlap += maxs;
                poly2_axes[j] = poly2_axes[j].multi_one(-1);
            }
        }
        if (overlap < smallest_overlap.length) {
            smallest_overlap.length = overlap;
            smallest_overlap.dir = projection1.max < projection2.max ? poly2_axes[j].multi_one(-1) : poly2_axes[j];
            vertex_object = poly1;
        }
    }

    let contact_vertex = project_poly_onto_axis(smallest_overlap.dir, vertex_object).collision_vert;
    // smallest_overlap.dir.draw(contact_vertex.x, contact_vertex.y, smallest_overlap.length, "red");

    let offset_poly1 = smallest_overlap.dir.unit().multi_one(smallest_overlap.length / 2);
    offset_poly1 = vertex_object === poly1 ? offset_poly1 : offset_poly1.multi_one(-1);

    poly1.pos = poly1.pos.add(offset_poly1);
    poly2.pos = poly2.pos.add(offset_poly1.multi_one(-1));

    let inverted_vertex_object = vertex_object == poly1 ? poly2 : poly1;
    
    let normal = smallest_overlap.dir.unit();

    let coll_arm1 = contact_vertex.sub(vertex_object.pos);
    coll_arm1.draw(vertex_object.pos.x, vertex_object.pos.y, 1, "red");
    let rot_vel1 = new Vector(-vertex_object.angular_vel * coll_arm1.y, vertex_object.angular_vel * coll_arm1.x);
    let clos_vel1 = vertex_object.vel.add(rot_vel1);
    let coll_arm2 = contact_vertex.sub(inverted_vertex_object.pos);
    coll_arm2.draw(inverted_vertex_object.pos.x, inverted_vertex_object.pos.y, 1, "red");
    let rot_vel2 = new Vector(-inverted_vertex_object.angular_vel * coll_arm2.y, inverted_vertex_object.angular_vel * coll_arm2.x);
    let clos_vel2 = inverted_vertex_object.vel.add(rot_vel2);

    let imp_aug1 = Vector.cross(coll_arm1, normal);
    imp_aug1 = imp_aug1 * vertex_object.inv_inertia * imp_aug1;
    let imp_aug2 = Vector.cross(coll_arm2, normal);
    imp_aug2 = imp_aug2 * inverted_vertex_object.inv_inertia * imp_aug2;

    let rel_vel = clos_vel1.sub(clos_vel2);
    let sep_vel = Vector.dot(rel_vel, normal);
    let new_sep_vel = -sep_vel * Math.min(vertex_object.elasticity, inverted_vertex_object.elasticity);
    let vsep_dif = new_sep_vel - sep_vel;

    let impulse = vsep_dif / (vertex_object.inv_mass + inverted_vertex_object.inv_mass + imp_aug1 + imp_aug2);
    let imp_vec = normal.multi_one(impulse);

    vertex_object.vel = vertex_object.vel.add(imp_vec.multi_one(vertex_object.inv_mass));
    inverted_vertex_object.vel = inverted_vertex_object.vel.add(imp_vec.multi_one(-inverted_vertex_object.inv_mass));

    vertex_object.angular_vel += vertex_object.inv_inertia * Vector.cross(coll_arm1, imp_vec);
    inverted_vertex_object.angular_vel -= inverted_vertex_object.inv_inertia * Vector.cross(coll_arm2, imp_vec);



    return { contact_vertex, smallest_overlap };
}