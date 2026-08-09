let BODIES = [];
let COLLISIONS = [];
const MAX_PASSES = 5;

surround_walls();

const friction = .97;
const rotation_friction = .9;

function update_all_collision() {
    frame += 1;
    COLLISIONS.length = 0;
    BODIES.forEach((body1, i) => {
        for(var j = i + 1; j < BODIES.length; j += 1) {
            let body2 = BODIES[j];
            let best_sat = {
                pen: null,
                axis: null,
                vertex: null
            }

            // console.log(body1, body2);

            for(var k = 0; k < BODIES[i].comp.length; k += 1) {
                let comp1 = body1.comp[k];
                for(var l = 0; l < BODIES[j].comp.length; l += 1) {
                    let comp2 = body2.comp[l];
                    let collision = detect_collision_pp_sat(comp1, comp2);
                    if(collision.pen > best_sat.pen) {
                        best_sat = collision;
                    }
                }
            }

            if(best_sat.axis != null) {
                // best_sat.axis.draw(best_sat.vertex.x, best_sat.vertex.y, best_sat.pen, "red");

                COLLISIONS.push(new Coll_Data(body1, body2, best_sat.axis, best_sat.pen, best_sat.vertex));
            }
        }
    });

    if (COLLISIONS.length === 0) return;

    COLLISIONS.forEach((collision, i) => {
        collision.pen_res();
        collision.coll_res();
    });

    BODIES.forEach((body, i) => {
        body.sync_comps();
    });
}

function loop() {
    requestAnimationFrame(loop);
    c.clearRect(0, 0, canvas.width, canvas.height);

    BODIES.forEach((body, i) => {
        body.update();
        body.sync_comps();
    });

    for (let pass = 0; pass < MAX_PASSES; pass += 1) {
        update_all_collision();
        if (COLLISIONS.length === 0) break;
    }

    BODIES.forEach((body, i) => {
        body.draw();
        body.display();
    });
}

default_spawn();
BODIES.unshift(new Capsule(300, 400, 600, 450, 37.5, 1));
BODIES.unshift(new Box(150, 100, 200, 300, 1));
// BODIES.unshift(new Berb(150, 100, 200, 300, 1));
BODIES.push(new Triangle(300, 600, 600, 650, 500, 800, 1));
listen(BODIES[1]);

loop();