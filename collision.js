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

function closest_point_bw(b1, w1) {
    let b_to_w_start = w1.start.sub(b1.pos);
    if(Vector.dot(w1.unit(), b_to_w_start) > 0) {
        return w1.start;
    }

    let b_to_w_end = b1.pos.sub(w1.end);
    if(Vector.dot(w1.unit(), b_to_w_end) > 0) {
        return w1.end;
    }

    let closest_dist = Vector.dot(w1.unit(), b_to_w_start);
    let closest_vec = w1.unit().multi_one(closest_dist);
    return w1.start.sub(closest_vec);
}

function detect_collision_bw(b1, w1) {
    let b_to_closest = closest_point_bw(b1, w1).sub(b1.pos);
    if(b_to_closest.mag() <= b1.radius) {
        console.log("Collision!");
        return true;
    }
}

function penetration_collision_bw(b1, w1) {
    let pen_vec = b1.pos.sub(closest_point_bw(b1, w1));
    b1.pos = b1.pos.add(pen_vec.unit().multi_one(b1.radius - pen_vec.mag()));
}

function resolve_collision_bw(b1, w1) {
    let normal = b1.pos.sub(closest_point_bw(b1, w1)).unit();
    let sep_vel = Vector.dot(b1.vel, normal);
    let new_sep_vel = -sep_vel * b1.elasticity;
    let vsep_dif = sep_vel - new_sep_vel;
    b1.vel = b1.vel.add(normal.multi_one(-vsep_dif));
}