function register(ball) {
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

function listen(ball) {
    addEventListener("keydown", (e)=>{
        if(ball.keys[e.key] == false) {
            ball.keys[e.key] = true;
        }
    });

    addEventListener("keyup", (e)=>{
        if(ball.keys[e.key] == true) {
            ball.keys[e.key] = false;
        }
    });
}