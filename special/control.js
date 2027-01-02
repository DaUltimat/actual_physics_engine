function register_b(ball) {
    if(ball.keys.w) {
        ball.acc.y = -ball.acceleration;
    }
    if(ball.keys.s) {
        ball.acc.y = ball.acceleration;
    }
    if(ball.keys.a) {
        ball.acc.x = -ball.acceleration;
    }
    if(ball.keys.d) {
        ball.acc.x = ball.acceleration;
    }

    if(!ball.keys.a && !ball.keys.d) {
        ball.acc.x = 0;
    }
    if(!ball.keys.w && !ball.keys.s) {
        ball.acc.y = 0;
    }
}

function register_c(capsule) {
    if(capsule.keys.w) {
        capsule.acc = capsule.dir.multi_one(-capsule.acceleration);
    }
    if(capsule.keys.s) {
        capsule.acc = capsule.dir.multi_one(capsule.acceleration);
    }

    if(!capsule.keys.w && !capsule.keys.s) {
        capsule.acc = new Vector(0, 0);
    }

    if(capsule.keys.a) {
        capsule.angular_vel = -0.03;
    }
    if(capsule.keys.d) {
        capsule.angular_vel = 0.03;
    }
}

function register_bx(box) {
    let rot_mat = rt_matrix(box.comp[0].angle);
    let dir = rot_mat.multi_vec(new Vector(0, 1));
    if(box.keys.w) {
        box.acc = dir.multi_one(-box.acceleration);
    }
    if(box.keys.s) {
        box.acc = dir.multi_one(box.acceleration);
    }

    if(!box.keys.w && !box.keys.s) {
        box.acc = new Vector(0, 0);
    }

    if(box.keys.a) {
        box.angular_vel = -0.03;
    }
    if(box.keys.d) {
        box.angular_vel = 0.03;
    }
}

function register_berb(berb) {
    let rot_mat = rt_matrix(berb.comp[2].angle);
    let dir = rot_mat.multi_vec(new Vector(0, 1));
    if(berb.keys.w) {
        berb.acc = dir.multi_one(-berb.acceleration);
    }
    if(berb.keys.s) {
        berb.acc = dir.multi_one(berb.acceleration);
    }

    if(!berb.keys.w && !berb.keys.s) {
        berb.acc = new Vector(0, 0);
    }

    if(berb.keys.a) {
        berb.angular_vel = -0.06;
    }
    if(berb.keys.d) {
        berb.angular_vel = 0.06;
    }
}

function listen(object) {
    addEventListener("keydown", (e)=>{
        if(object.keys[e.key] == false) {
            object.keys[e.key] = true;
        }
    });

    addEventListener("keyup", (e)=>{
        if(object.keys[e.key] == true) {
            object.keys[e.key] = false;
        }
    });
}