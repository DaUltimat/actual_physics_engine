function convex_hull(vertices) {
    const sorted = vertices.slice().sort((a, b) =>
        a.point.x === b.point.x ? a.point.y - b.point.y : a.point.x - b.point.x
    );
    const unique = sorted.filter((v, i) =>
        i === 0 || !v.point.is(sorted[i - 1].point)
    );
    const cross = (o, a, b) =>
        Vector.cross(a.point.sub(o.point), b.point.sub(o.point));
    function build_half(points) {
        const half = [];
        for (const vertex of points) {
            while (
                half.length >= 2 &&
                cross(half[half.length - 2], half[half.length - 1], vertex) <= 0
            ) {
                half.pop();
            }
            half.push(vertex);
        }
        return half;
    }
    const lower = build_half(unique);
    const upper = build_half(unique.slice().reverse());
    lower.pop();
    upper.pop();
    return lower.concat(upper);
}

function origin_is_inside_hull(hull) {
    let sign = 0;
    for (let i = 0; i < hull.length; i += 1) {
        const a = hull[i].point;
        const b = hull[(i + 1) % hull.length].point;
        const edge = b.sub(a);
        const side = Vector.cross(edge, a.multi_one(-1));
        const tolerance = Number.EPSILON * 16 * (Math.abs(edge.x * a.y) + Math.abs(edge.y * a.x));
        if (Math.abs(side) <= tolerance) continue;
        const currentSign = Math.sign(side);
        if (sign !== 0 && currentSign !== sign) return false;
        sign = currentSign;
    }
    return sign !== 0;
}