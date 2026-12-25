const GJK_EPSILON = 1e-8;
const GJK_EPSILON_SQ = GJK_EPSILON * GJK_EPSILON;

function is_near_zero(v) {
    return v.x * v.x + v.y * v.y < GJK_EPSILON_SQ;
}

function support(shape, dir) {
    if(shape instanceof Polygon || shape instanceof Line) {
        let maximum_similarity = -Infinity;
        let chosen_vertex = new Vector(0, 0);
        for(var i = 0; i < shape.verticies.length; i += 1) {
            let vert = shape.verticies[i];
            let similarity = Vector.dot(vert, dir);
            if(similarity > maximum_similarity) {
                maximum_similarity = similarity;
                chosen_vertex = vert;
            }
        }
        return chosen_vertex;
    } else if(shape instanceof Circle) {
        return dir.unit().multi_one(shape.radius).add(shape.pos);
    } else {
        throw new Error("This type of shape is not supported by the current actual_physics_engine framework");
    }
}

function get_minkowski_point(shape1, shape2, dir) {
    let p1 = support(shape1, dir);
    let p2 = support(shape2, dir.multi_one(-1));
    return p1.sub(p2);
}

function get_collision_gjk(shape1, shape2) {
    let dir = shape1.pos.sub(shape2.pos);
    if (is_near_zero(dir)) dir = new Vector(0, 1);
    let simplex = [get_minkowski_point(shape1, shape2, dir)];
    dir = simplex[0].multi_one(-1);
    for(var i = 0; i < MAXIUMUM_GJK_CYCLES; i += 1) {
        let point = get_minkowski_point(shape1, shape2, dir);
        if(Vector.dot(point, dir) < 0) return false;
        simplex.push(point);
        let simplex_update = handle_simplex(simplex, dir);
        if(simplex_update === true) { return true; } else {
            simplex = simplex_update[0];
            dir = simplex_update[1];
            if (is_near_zero(dir)) return true;
        }
    }
    return false;
}

function handle_simplex(simplex, dir) {
    if(simplex.length == 2) return simplex_linecase(simplex, dir);
    return simplex_tricase(simplex, dir);
}

function simplex_linecase(simplex, dir) {
    let [ b, a ] = simplex;
    let ab = b.sub(a);
    let ao = a.multi_one(-1);
    if (Vector.dot(ab, ao) > 0) {
        let ab_perp = Vector.triple(ab, ao, ab);
        if (is_near_zero(ab_perp)) return true;
        return [[b, a], ab_perp];
    }
    return [[a], ao];
}

function simplex_tricase(simplex, dir) {
    let [ c, b, a ] = simplex;
    let ab = b.sub(a), ac = c.sub(a), ao = a.multi_one(-1);
    let ab_perp = Vector.triple(ac, ab, ab);
    let ac_perp = Vector.triple(ab, ac, ac);
    if(Vector.dot(ab_perp, ao) > 0) {
        return [[b, a], ab_perp];
    } else if(Vector.dot(ac_perp, ao) > 0) {
        return [[c, a], ab_perp];
    }
    return true;
}