let BODIES = [];
let COLLISIONS = [];
const MAX_PASSES = 5;
const MAXIUMUM_GJK_CYCLES = 30;

let lastTime = performance.now();
let fps = 0;
const fpsSamples = [];
let FPS_SAMPLE_COUNT = 240;
const MAX_WORKER_COUNT = navigator.hardwareConcurrency - 1;

const friction = .97;
const rotation_friction = .9;

default_spawn();
BODIES.unshift(new Capsule(300, 400, 600, 450, 37.5, 1));
BODIES.unshift(new Box(150, 100, 200, 300, 1));
BODIES.unshift(new Berb(150, 100, 1));
BODIES.push(new Triangle(300, 600, 600, 650, 500, 800, 1));
listen(BODIES[1]);
surround_walls();

BODIES.forEach((body, i) => { get_body_aabb(body, false) });

function update_all_collision() {
    COLLISIONS.length = 0;

    BODIES.forEach((body, i) => { get_body_aabb(body) });

    BODIES.forEach((body1, i) => {
        for(var j = i + 1; j < BODIES.length; j += 1) {
            let body2 = BODIES[j];

            if(!get_collision_broadway(body1, body2)) continue;

            let best_sat = {
                pen: null,
                axis: null,
                vertex: null
            }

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

    // TEST

    // let BIG_COLLISION = get_distance_gjk(BODIES[1].comp[0], BODIES[4].comp[0]);
    // console.log(BIG_COLLISION);
    // if(BIG_COLLISION.collision == false) {
    //     if(BIG_COLLISION.distance > 0) {
    //         let COOL_LINE = new Line(BIG_COLLISION.closestA.x, BIG_COLLISION.closestA.y, BIG_COLLISION.closestB.x, BIG_COLLISION.closestB.y);
    //         COOL_LINE.draw();
    //     }
    // } else {
    //     let COOL_LINE = new Line(BIG_COLLISION.closestA.x, BIG_COLLISION.closestA.y, BIG_COLLISION.closestB.x, BIG_COLLISION.closestB.y);
    //     COOL_LINE.draw();
    // }

    // TEST

    if (COLLISIONS.length === 0) return;

    COLLISIONS.forEach((collision, i) => {
        collision.pen_res();
        collision.coll_res();
    });

    BODIES.forEach((body, i) => {
        body.sync_comps();
    });
}

function loop(time) {
    // requestAnimationFrame(() => {loop(performance.now())});

    if (!time) time = performance.now();
    const delta = time - lastTime;
    lastTime = time;
    const currentFps = delta > 0 ? 1000 / delta : fps;

    fpsSamples.push(currentFps);
    if (fpsSamples.length > FPS_SAMPLE_COUNT) fpsSamples.shift();
    fps = fpsSamples.reduce((sum, value) => sum + value, 0) / fpsSamples.length;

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

    c.save();
    c.fillStyle = "rgba(0, 0, 0, 0.5)";
    c.fillRect(canvas.width - 90, 10, 80, 20);

    c.fillStyle = "#fff";
    c.font = "16px monospace";
    c.textAlign = "right";
    c.textBaseline = "top";
    c.fillText(`${fps.toFixed(0)} FPS`, canvas.width - 12, 12);
    c.restore();
}

setInterval(() => {loop(performance.now())}, 1000/120);

loop();