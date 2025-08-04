let balls = [];
default_spawn();
balls[0].color = "blue";

let walls = [new Wall(500, 300, 700, 600)];
surround_walls();

let capsules = [new Capsule(500, 200, 300, 600, 100, 5), new Capsule(2300, 500, 2400, 1400, 50, 2)];

let polygons = [
    new Polygon(500, 300, [new Vector(-100, -100), new Vector(-100, 100), new Vector(450, 100), new Vector(450, -100)], 5),
    new Polygon(900, 1200, [new Vector(-120, -70), new Vector(-135, 100), new Vector(100, 110), new Vector(190, -160)], 3)
];

const friction = .99;
const rotation_friction = .96;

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

        for (var k = 0; k < walls.length; k++) {
            if (detect_collision_bw(ball, walls[k])) {
                penetration_collision_bw(ball, walls[k]);
                resolve_collision_bw(ball, walls[k]);
            }
        }
    }

    for (var i = 0; i < walls.length; i++) {
        walls[i].draw();
    }

    balls.forEach(ball => ball.draw());

    for (var i = 0; i < capsules.length; i++) {
        let capsule = capsules[i];
        capsule.update();

        for (var j = 0; j < capsules.length; j++) {
            if (j != i) {
                let next = capsules[j];
                if (detect_collision_cc(capsule, next)) {
                    penetration_collision_cc(capsule, next);
                    resolve_collision_cc(capsule, next);
                };
            }
        }
    }

    for (var i = 0; i < polygons.length; i += 1) {
        let polygon = polygons[i];
        register_p(polygon);
        polygon.update();
        polygon.draw();

        for (var j = 0; j < polygons.length; j++) {
            if (j != i) {
                let next = polygons[j];
                if (detect_collision_pp_sat(polygon, next)) {

                };
            }
        }
    }

    console.log(detect_collision_pp_sat(polygons[1], balls[0]));

    capsules.forEach(capsule => { capsule.draw() });
}

loop();

listen(capsules[0]);
listen(balls[0]);
listen(polygons[1]);