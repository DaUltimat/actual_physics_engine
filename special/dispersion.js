function default_spawn() {
    BODIES = BODIES.concat([new Ball(150, 250, 50, 1), new Ball(400, 300, 25, .1), new Ball(250, 500, 75, 2), new Ball(600, 150, 85, 3), new Ball(1400, 900, 37.5, .4), new Ball(925, 650, 100, 2), new Ball(1000, 250, 12.5, .05), new Ball(500, 750, 25, .5), new Ball(1125, 500, 50, 1.5), new Ball(825, 300, 37.5, .4), new Ball(1250, 75, 200, 10)]);
}

function random_spawn(amount) {
    for(var i = 0; i < amount; i += 1) {
        let radius = Math.floor(Math.random() * 7 + 1) * 25;
        let position = new Vector(Math.floor(Math.random() * (canvas.width - 2 * radius)) + radius, Math.floor(Math.random() * (canvas.height - 2 * radius)) + radius);
        let mass = Math.random() * 5;
        let elasticity = Math.random() * 1;

        BODIES.push(new Ball(position.x, position.y, radius, mass));
        BODIES[BODIES.length - 1].elasticity = Math.floor(elasticity * 100) / 100;
    }
}

function surround_walls() {
    let a = canvas.width;
    let b = canvas.height;
    const walls = [
        new Wall(0, 0, 0, b),
        new Wall(0, b, a, b),
        new Wall(a, b, a, 0),
        new Wall(a, 0, 0, 0)
    ];
    BODIES = BODIES.concat(walls);
}