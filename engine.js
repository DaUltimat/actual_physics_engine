let BODIES = [];
let JOINTS = [];
let COLLISIONS = [];
const MAX_PASSES = 6;
const MAXIUMUM_GJK_CYCLES = 40;
const MAX_EPA_ITERATIONS = 64;
const gravity = new Vector(0, 0.25);
let gravity_switch = false;

let screenspace = [0, window.innerWidth, 0, window.innerHeight];

let lastTime = performance.now();
let fps = 0;
const fpsSamples = [];
let FPS_SAMPLE_COUNT = 40;
const MAX_WORKER_COUNT = navigator.hardwareConcurrency - 1;

const friction = .97;
const rotation_friction = .9;

default_spawn();
BODIES.unshift(new Capsule(300, 400, 600, 450, 37.5, 1));
BODIES.unshift(new Box(150, 1300, 200, 300, 1));
BODIES.unshift(new Capsule(510, 35, 610, 35, 25, 0.25));
BODIES.unshift(new Capsule(-210, 35, -310, 35, 25, 0.25));
BODIES.unshift(new Berb(150, 100, 3, 2));
BODIES.unshift(new Capsule(300, 35, 450, 35, 25, 0.25));
BODIES.unshift(new Capsule(0, 35, -150, 35, 25, 0.25));
BODIES.push(new Triangle(300, 1200, 600, 650, 500, 800, 1));
listen(BODIES[2]);
// surround_walls();

BODIES.forEach((body, i) => { get_body_aabb(body, false) });

function update_all_collision() {
    COLLISIONS.length = 0;

    BODIES.forEach((body, i) => { get_body_aabb(body) });

    BODIES.forEach((body1, i) => {
        for(var j = i + 1; j < BODIES.length; j += 1) {
            let body2 = BODIES[j];

            if(!get_collision_broadway(body1, body2)) continue;

            let best_collision = {
                collision: true,
                pen: -Infinity,
                axis: null,
                vertex: null,
                closestA: null,
                closestB: null
            };

            for(var k = 0; k < BODIES[i].comp.length; k += 1) {
                let comp1 = body1.comp[k];
                for(var l = 0; l < BODIES[j].comp.length; l += 1) {
                    let comp2 = body2.comp[l];
                    let collision = get_distance_gjk(comp1, comp2);
                    if(collision && collision.collision && collision.pen > best_collision.pen) {
                        best_collision = collision;
                    }
                }
            }

            if(best_collision.axis != null) {
                // best_collision.axis.draw(best_collision.vertex.x, best_collision.vertex.y, best_collision.pen, "red");
                COLLISIONS.push(new Coll_Data(body1, body2, best_collision.axis, best_collision.pen, best_collision.vertex));
            }
        }
    });

    if (COLLISIONS.length === 0) {
        JOINTS.forEach((joint) => {
            joint.update(1, 0.001, 1000/fps);
        });

        BODIES.forEach((body) => {
            body.sync_comps();
        });
        return;
    }

    COLLISIONS.forEach((collision, i) => {
        collision.pen_res();
        collision.coll_res();
    });

    JOINTS.forEach((joint) => {
        joint.update(1, 0.001, 1000/fps);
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
        if(body.inv_mass && gravity_switch) body.vel = body.vel.add(gravity);
        body.update();
        body.sync_comps();
    });

    for (let pass = 0; pass < MAX_PASSES; pass += 1) {
        update_all_collision();
    }

    BODIES.forEach((body, i) => {
        // if(!(body.bounds[1] < screenspace[0] || 
        //      body.bounds[0] > screenspace[1] || 
        //      body.bounds[3] < screenspace[2] || 
        //      body.bounds[2] > screenspace[3])) body.draw();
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

BODIES[0].pos.x -= 2.5;
BODIES[1].pos.x += 2.5;
JOINTS.push(new RevoluteJoint(BODIES[1], BODIES[2], new Vector(270, 35),  new Motor(0, 0.5)));
JOINTS.push(new RevoluteJoint(BODIES[0], BODIES[2], new Vector(30, 35),   new Motor(0, 0.5)));
JOINTS.push(new RevoluteJoint(BODIES[0], BODIES[3], new Vector(-185, 35), new Motor(0, 0.5)));
JOINTS.push(new RevoluteJoint(BODIES[1], BODIES[4], new Vector(485, 35),  new Motor(0, 0.5)));