let balls = [];
// default_spawn();
random_spawn(50);
balls[0].elasticity = .1;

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
                if (detect_collision_bb(ball, next)) {
                    penetration_collision_bb(ball, next);
                    resolve_collision_bb(ball, next);
                };
            }
        }
    }
}

loop();

listen(balls[0]);