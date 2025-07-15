let balls = [];
default_spawn();
balls[0].color = "blue";

let walls = [new Wall(500, 300, 700, 600)];
surround_walls();

const friction = .99;

function loop() {
    requestAnimationFrame(loop);
    c.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = 0; i < balls.length; i++) {
        let ball = balls[i];
        ball.update();

        for (var j = 0; j < balls.length; j++) {
            if (j != i) {
                let next = balls[j];
                collision_bb(ball, next);
            }
        }

        for (var k = 0; k < walls.length; k++) {
            collision_bw(balls[i], walls[k]);
        }
    }

    for (var i = 0; i < walls.length; i++) {
        walls[i].draw();
    }

    balls.forEach(ball => ball.draw());
}

loop();

listen(balls[0]);