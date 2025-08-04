function default_spawn() {
    balls = [new Ball(300, 500, 100, 1), new Ball(800, 600, 50, .1), new Ball(500, 1000, 150, 2), new Ball(1200, 300, 175, 3), new Ball(1400, 900, 75, .4), new Ball(1850, 1300, 200, 2), new Ball(2000, 500, 25, .05), new Ball(1050, 1225, 50, .5), new Ball(2250, 1000, 100, 1.5), new Ball(1650, 600, 75, .4), new Ball(2500, 125, 400, 10)];
}

function random_spawn(amount) {
    while (balls.length < amount) {
        let radius = Math.floor(Math.random() * 7 + 1) * 25;
        let position = new Vector(Math.floor(Math.random() * (canvas.width - 2 * radius)) + radius, Math.floor(Math.random() * (canvas.height - 2 * radius)) + radius);
        let mass = Math.random() * 5;
        let elasticity = Math.random() * 1;

        balls.push(new Ball(position.x, position.y, radius, mass));
        balls[balls.length - 1].elasticity = Math.floor(elasticity * 100) / 100;
    }
}

function surround_walls() {
    walls.push(new Wall(0, 0, 0, canvas.height));
    walls.push(new Wall(0, canvas.height, canvas.width, canvas.height));
    walls.push(new Wall(canvas.width, canvas.height, canvas.width, 0));
    walls.push(new Wall(canvas.width, 0, 0, 0));
}