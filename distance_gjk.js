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

    return {
        point: p1.sub(p2),
        pointA: p1,
        pointB: p2
    };
}

function nearest_point_on_line(a, b) {
    let ab = b.sub(a);
    let lenSq = Vector.dot(ab, ab);
    if (lenSq < GJK_EPSILON_SQ) return a;
    let t = Vector.dot(ab.multi_one(-1), a) / lenSq;
    if(t < 0) return a;
    if(t > 1) return b;
    return a.add(ab.multi_one(t));
}

function closest_point_on_polygon(vertices) {
    if (vertices.length < 2) throw new Error("Polygon needs at least 2 vertices");
    let best = null;
    for (let i = 0; i < vertices.length; i += 1) {
        let a = vertices[i];
        let b = vertices[(i + 1) % vertices.length];

        let point = nearest_point_on_line(a.point, b.point);
        let distSq = Vector.dot(point, point);

        if (best === null || distSq < best.distanceSq) {
            let closestVertices = [a, b];

            if (point.is(a.point)) {
                closestVertices = [a];
            } else if (point.is(b.point)) {
                closestVertices = [b];
            }

            best = {
                point,
                vertices: closestVertices,
                edge: [a, b],
                distanceSq: distSq,
                vert_index: i
            };
        }
    }
    return best;
}

function is_origin_inside_triangle(a, b, c) {
    a = a.point;
    b = b.point;
    c = c.point;
    let cross = (u, v) => u.x * v.y - u.y * v.x;
    let ab = b.sub(a);
    let ac = c.sub(a);
    let bc = c.sub(b);
    let ca = a.sub(c);
    let area = cross(ab, ac);
    let areaScale = Math.abs(ab.x * ac.y) + Math.abs(ab.y * ac.x);
    if (Math.abs(area) <= Number.EPSILON * 16 * areaScale) return false;
    let ao = a.multi_one(-1);
    let bo = b.multi_one(-1);
    let co = c.multi_one(-1);
    let d1 = cross(ab, ao);
    let d2 = cross(bc, bo);
    let d3 = cross(ca, co);
    let tol1 = Number.EPSILON * 16 * (Math.abs(ab.x * ao.y) + Math.abs(ab.y * ao.x));
    let tol2 = Number.EPSILON * 16 * (Math.abs(bc.x * bo.y) + Math.abs(bc.y * bo.x));
    let tol3 = Number.EPSILON * 16 * (Math.abs(ca.x * co.y) + Math.abs(ca.y * co.x));
    let hasNegative = d1 < -tol1 || d2 < -tol2 || d3 < -tol3;
    let hasPositive = d1 > tol1 || d2 > tol2 || d3 > tol3;
    return !(hasNegative && hasPositive);
}

function get_distance_result(simplex, closest) {
    let a = simplex[0];
    let b = simplex.length > 1 ? simplex[1] : null;
    let t = 0;
    if (b) {
        let ab = b.point.sub(a.point);
        let lenSq = Vector.dot(ab, ab);
        if (lenSq > GJK_EPSILON_SQ) {
            t = Math.max(0, Math.min(1, Vector.dot(closest.sub(a.point), ab) / lenSq));
        }
    }
    let closestA = a.pointA.add((b ? b.pointA.sub(a.pointA) : new Vector(0, 0)).multi_one(t));
    let closestB = a.pointB.add((b ? b.pointB.sub(a.pointB) : new Vector(0, 0)).multi_one(t));
    return {
        collision: false,
        distance: Math.sqrt(Vector.dot(closest, closest)),
        closestA,
        closestB
    };
}

function get_distance_gjk(shape1, shape2) {
    let dir = shape1.pos.sub(shape2.pos);
    if (is_near_zero(dir)) dir = new Vector(0, 1);
    let simplex = [get_minkowski_point(shape1, shape2, dir)];
    let closest = simplex[0].point;

    for (let i = 0; i < MAXIUMUM_GJK_CYCLES; i += 1) {
        let distanceSq = Vector.dot(closest, closest);
        if (distanceSq < GJK_EPSILON_SQ) {
            const directions = [
                new Vector(1, 0),
                new Vector(-1, 0),
                new Vector(0, 1),
                new Vector(0, -1)
            ];
            if (simplex.length === 2) {
                const edge = simplex[1].point.sub(simplex[0].point);
                if (!is_near_zero(edge)) {
                    const perpendicular = edge.normal();
                    directions.push(perpendicular, perpendicular.multi_one(-1));
                }
            }
            const hull = convex_hull([
                ...simplex,
                ...directions.map(direction =>
                    get_minkowski_point(shape1, shape2, direction)
                )
            ]);
            if (hull.length >= 3 && origin_is_inside_hull(hull)) return epa(shape1, shape2, hull);
            return { collision: false, distance: 0, closestA: null, closestB: null };
        }

        dir = closest.multi_one(-1);
        let point = get_minkowski_point(shape1, shape2, dir);

        let gap = distanceSq - Vector.dot(closest, point.point);
        if (gap <= GJK_EPSILON * distanceSq) return get_distance_result(simplex, closest);
        if (simplex.some(v => v.point.is(point.point))) return get_distance_result(simplex, closest);

        simplex.push(point);

        let result = handle_simplex(simplex, dir);
        // if (result.collision) return { collision: true, distance: 0, closestA: null, closestB: null, simplex: result.simplex };
        if (result.collision) return epa(shape1, shape2, simplex);
        simplex = result[0];
        closest = result[1].multi_one(-1);
    }
    return get_distance_result(simplex, closest);
}

function handle_simplex(simplex, dir) {
    if(simplex.length == 2) return simplex_linecase(simplex, dir);
    return simplex_tricase(simplex, dir);
}

function simplex_linecase(simplex) {
    let [bVertex, aVertex] = simplex;
    let a = aVertex.point;
    let b = bVertex.point;
    let nearest = nearest_point_on_line(a, b);
    if (nearest.is(a)) return [[aVertex], a.multi_one(-1)];
    if (nearest.is(b)) return [[bVertex], b.multi_one(-1)];
    return [[bVertex, aVertex], nearest.multi_one(-1)];
}

function simplex_tricase(simplex) {
    let [cVertex, bVertex, aVertex] = simplex;
    if (is_origin_inside_triangle(aVertex, bVertex, cVertex)) return { collision: true, simplex };
    let p = closest_point_on_polygon(simplex);
    return [[...p.vertices], p.point.multi_one(-1)];
}

function epa(shape1, shape2, simplex) {
    let polygon = simplex.slice();
    let area = 0;

    for (let i = 0; i < polygon.length; i += 1) {
        area += Vector.cross(
            polygon[i].point,
            polygon[(i + 1) % polygon.length].point
        );
    }

    if (area < 0) polygon.reverse();
    for(var i = 0; i < MAX_EPA_ITERATIONS; i += 1) {
        let best = closest_point_on_polygon(polygon);
        let a = best.edge[0];
        let b = best.edge[1];
        let edge = b.point.sub(a.point);
        let normal = edge.c_normal();
        let distance = Math.max(0, Vector.dot(normal, a.point));
        let newPoint = get_minkowski_point(shape1, shape2, normal);
        let gap = Vector.dot(normal, newPoint.point) - distance;
        if (gap <= GJK_EPSILON) return get_epa_result(a, b, normal, distance);
        polygon.splice(best.vert_index + 1, 0, newPoint);
    }
    return null;
}

function get_epa_result(a, b, normal, depth) {
    let ab = b.point.sub(a.point);
    let lenSq = Vector.dot(ab, ab);
    let t = 0;
    if (lenSq > GJK_EPSILON_SQ) {
        let closest = nearest_point_on_line(a.point, b.point);
        t = Vector.dot(closest.sub(a.point), ab) / lenSq;
        t = Math.max(0, Math.min(1, t));
    }
    let closestA = a.pointA.add(b.pointA.sub(a.pointA).multi_one(t));
    let closestB = a.pointB.add(b.pointB.sub(a.pointB).multi_one(t));
    let vertex = closestA.add(closestB).multi_one(0.5);
    return {
        collision: true,
        pen: depth,
        axis: normal.multi_one(-1),
        vertex: vertex,
        closestA: closestA,
        closestB: closestB
    };
}