let balls = [new Ball(300, 500, 100), new Ball(800, 600, 50), new Ball(500, 1000, 150), new Ball(1200, 300, 175), new Ball(1400, 900, 75)];

function loop() {
    requestAnimationFrame(loop);
    c.clearRect(0, 0, canvas.width, canvas.height);
    for(var i = 0; i < balls.length; i++) {
        let ball = balls[i];
        ball.update();

        for(var j = 0; j < balls.length; j++) {
            if(j != i) {
                let next = balls[j];
                if(detect_collision_bb(ball, next)) {
                    penetration_collision_bb(ball, next);
                    resolve_collision_bb(ball, next);
                };
            }
        }
    }
}

loop();

listen(balls[0]);