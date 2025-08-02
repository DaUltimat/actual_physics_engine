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
        capsule.angular_vel = -0.025;
    }
    if(capsule.keys.d) {
        capsule.angular_vel = 0.025;
    }
}

function register_p(polygon) {
    let rot_mat = rt_matrix(polygon.angle);
    let dir = rot_mat.multi_vec(new Vector(0, 1));
    if(polygon.keys.w) {
        polygon.acc = dir.multi_one(-polygon.acceleration);
    }
    if(polygon.keys.s) {
        polygon.acc = dir.multi_one(polygon.acceleration);
    }

    if(!polygon.keys.w && !polygon.keys.s) {
        polygon.acc = new Vector(0, 0);
    }

    if(polygon.keys.a) {
        polygon.angular_vel = -0.025;
    }
    if(polygon.keys.d) {
        polygon.angular_vel = 0.025;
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