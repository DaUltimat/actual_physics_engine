function generate_circle_vertices(radius, rotation, amount, completion, clockwise = true) {
    const vertices = [];
    const startAngle = rotation * Math.PI / 180;
    const direction = clockwise ? 1 : -1;
    const arc = Math.PI * 2 * completion;
    const fullCircle = completion === 1;

    for (let i = 0; i < amount; i++) {
        const angle = startAngle + direction * arc * (
            fullCircle ? i / amount : i / (amount - 1)
        );

        let x = Math.cos(angle) * radius;
        let y = Math.sin(angle) * radius;

        if (Math.abs(x) < 1e-10) x = 0;
        if (Math.abs(y) < 1e-10) y = 0;

        vertices.push(new Vector(x, y));
    }

    return vertices;
}