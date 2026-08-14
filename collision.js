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
    
    if (object1 instanceof Circle) {
        axes.push(closest_vertex_to_point(object2, object1.pos).sub(object1.pos).unit());
        if (object2 instanceof Polygon) {
            object2.return_lines().forEach(line => {
                let normal = line.verticies[1].sub(line.verticies[0]).normal();
                axes.push(normal);
            });
        }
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

function broad_way_circle_collision(b1, b2) {
    let dist = b1.pos.sub(b2.pos).mag();
    let radius_sum = b1.radius + b2.radius;

    if (dist <= radius_sum) {
        return true;
    } else {
        return false;
    }
}

function get_body_aabb(body, nocheck = false) {
    if (!nocheck && !body.mass && (body.vel.x == 0 && body.vel.y == 0 && body.angular_vel == 0)) return;

    body.bounds[0] = Infinity, body.bounds[1] = -Infinity;
    body.bounds[2] = Infinity, body.bounds[3] = -Infinity;
    
    if (body.comp && Array.isArray(body.comp)) {
        body.comp.forEach(component => {
            // Handle Circle components
            if (component instanceof Circle) {
                const cx = component.pos.x || 0;
                const cy = component.pos.y || 0;
                const r = component.radius;
                body.bounds[0] = Math.min(body.bounds[0], cx - r);
                body.bounds[1] = Math.max(body.bounds[1], cx + r);
                body.bounds[2] = Math.min(body.bounds[2], cy - r);
                body.bounds[3] = Math.max(body.bounds[3], cy + r);
            }
            // Handle Polygon components
            else if (component.verticies && Array.isArray(component.verticies)) {
                component.verticies.forEach(vertex => {
                    body.bounds[0] = Math.min(body.bounds[0], vertex.x);
                    body.bounds[1] = Math.max(body.bounds[1], vertex.x);
                    body.bounds[2] = Math.min(body.bounds[2], vertex.y);
                    body.bounds[3] = Math.max(body.bounds[3], vertex.y);
                });
            }
        });
    }

    if (body.radius !== undefined) {
        const cx = body.pos.x || 0;
        const cy = body.pos.y || 0;
        const r = body.radius;
        body.bounds[0] = Math.min(body.bounds[0], cx - r);
        body.bounds[1] = Math.max(body.bounds[1], cx + r);
        body.bounds[2] = Math.min(body.bounds[2], cy - r);
        body.bounds[3] = Math.max(body.bounds[3], cy + r);
    }
}

function broad_way_vertexed_collision(body1, body2) {
    return !(body1.bounds[1] < body2.bounds[0] || 
             body1.bounds[0] > body2.bounds[1] || 
             body1.bounds[3] < body2.bounds[2] || 
             body1.bounds[2] > body2.bounds[3]);
}

function get_collision_broadway(body1, body2) {
    if (body1.radius && body2.radius) {
        return broad_way_circle_collision(body1, body2);
    } else {
        return broad_way_vertexed_collision(body1, body2);
    }
}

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