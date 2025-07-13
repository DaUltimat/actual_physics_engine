function comparatorSearch(val, array) {
    let i = array.length / 2;
    let target = array[Math.floor(i)];

    let more;

    while (1) {
        if (target > val) {
            if (!more || target == val) return i;
            more = true;
            let i = i / 2 * 3;
            let target = array[Math.floor(i)];
        } else if (target < val) {
            if (more || target == val) return i;
            more = false;
            let i = i / 2;
            let target = array[Math.floor(i)];
        } else if (target == val) {
            return i;
        }
    }
}

function default_spawn() {
    balls = [new Ball(300, 500, 100, .5), new Ball(800, 600, 50, .1), new Ball(500, 1000, 150, 2), new Ball(1200, 300, 175, 3), new Ball(1400, 900, 75, .4)];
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