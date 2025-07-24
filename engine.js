let balls = [];
default_spawn();
balls[0].color = "blue";

let walls = [new Wall(500, 300, 700, 600)];
// surround_walls();

let capsules = [new Capsule(500, 200, 300, 600, 100), new Capsule(2300, 100, 2400, 1000, 50)];

const friction = .99;
const rotation_friction = .96;

function loop() {
    requestAnimationFrame(loop);
    c.clearRect(0, 0, canvas.width, canvas.height);

    // console.log(walls[0].keys);
    register_w(walls[0]);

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

        for (var k = 0; k < walls.length; k++) {
            if (detect_collision_bw(ball, walls[k])) {
                penetration_collision_bw(ball, walls[k]);
                resolve_collision_bw(ball, walls[k]);
            }
        }
    }

    for (var i = 0; i < walls.length; i++) {
        walls[i].update();
        walls[i].draw();
    }

    balls.forEach(ball => ball.draw());

    for (var i = 0; i < capsules.length; i++) {
        let capsule = capsules[i];

        capsule.update();
        capsule.draw();
    }

    // closest_point_btw_LS(capsules[1], capsules[0]);
    penetration_collision_cc(capsules[1], capsules[0]);
}

loop();

listen(capsules[0]);
listen(balls[0]);
// listen(walls[0]);



// AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHHHHHHHHHHHHHHHHHHHHHHH
// AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH
// AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH
// When you get back home, I SWEAR ON GOD, inside the wall.js document
// ON LINE    23    PLEASE add a line:
// this.dir = new_direction;