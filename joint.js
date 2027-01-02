class Joint {
    constructor(body1, body2, world_anchor, motor = null) {
        this.body1 = body1;
        this.body2 = body2;
        this.local_anchor_a = body1.world_to_local(world_anchor);
        this.local_anchor_b = body2.world_to_local(world_anchor);
        this.motor = motor;
    }
}

class RevoluteJoint extends Joint {
    constructor(body1, body2, world_anchor, motor = null) {
        super(body1, body2, world_anchor, motor);
    }

    update(beta, slop, dt) {
        if(this.motor) this.solve_motor(dt);
        this.solve_position(beta, slop);
    }

    solve_position(beta = 0.8, slop = 0.01) {
        const a = this.body1;
        const b = this.body2;

        const rA = rt_matrix(a.angle).multi_vec(this.local_anchor_a);
        const rB = rt_matrix(b.angle).multi_vec(this.local_anchor_b);

        const anchorA = a.pos.add(rA);
        const anchorB = b.pos.add(rB);
        const error = anchorB.sub(anchorA);
        const distance = error.mag();

        if (distance <= slop) return;

        const C = error.multi_one((distance - slop) / distance);

        const invMass = a.inv_mass + b.inv_mass;
        const invIA = a.inv_inertia;
        const invIB = b.inv_inertia;

        const k11 = invMass + invIA * rA.y * rA.y + invIB * rB.y * rB.y;
        const k12 = -invIA * rA.x * rA.y - invIB * rB.x * rB.y;
        const k22 = invMass + invIA * rA.x * rA.x + invIB * rB.x * rB.x;

        const determinant = k11 * k22 - k12 * k12;
        if (Math.abs(determinant) < 1e-10) return;

        const jx = -beta * (k22 * C.x - k12 * C.y) / determinant;
        const jy = -beta * (-k12 * C.x + k11 * C.y) / determinant;
        const j = new Vector(jx, jy);

        a.pos = a.pos.sub(j.multi_one(a.inv_mass));
        a.angle -= invIA * Vector.cross(rA, j);

        b.pos = b.pos.add(j.multi_one(b.inv_mass));
        b.angle += invIB * Vector.cross(rB, j);
    }

    solve_motor(dt = 1000/120) {
        if(!this.motor) return;
        const a = this.body1;
        const b = this.body2;
        const inverse_inertia = a.inv_inertia + b.inv_inertia;

        if (inverse_inertia === 0) return;

        const relative_speed = b.angular_vel - a.angular_vel;
        const impulse = Math.max(
            -this.motor.max_torque * dt,
            Math.min(
                this.motor.max_torque * dt,
                (this.motor.speed - relative_speed) / inverse_inertia
            )
        );

        this.motor.applied_torque = impulse / dt;

        a.angular_vel -= a.inv_inertia * impulse;
        b.angular_vel += b.inv_inertia * impulse;
    }
}

class Motor {
    constructor(speed, max_torque) {
        this.speed = speed;
        this.max_torque = max_torque;
        this.applied_torque = 0;
    }
}