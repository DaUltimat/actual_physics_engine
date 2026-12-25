class Coll_Data {
    constructor(object1, object2, normal, pen, cp) {
        this.object1 = object1;
        this.object2 = object2;
        this.normal = normal;
        this.pen = pen;
        this.cp = cp;
    }

    pen_res() {
        let penetration_res = this.normal.multi_one(this.pen / (this.object1.inv_mass + this.object2.inv_mass));
        this.object1.pos = this.object1.pos.add(penetration_res.multi_one(this.object1.inv_mass));
        this.object2.pos = this.object2.pos.add(penetration_res.multi_one(-this.object2.inv_mass));
    }

    coll_res() {
        let coll_arm1 = this.cp.sub(this.object1.comp[0].pos);
        let rot_vel1 = new Vector(-this.object1.angular_vel * coll_arm1.y, this.object1.angular_vel * coll_arm1.x);
        let clos_vel1 = this.object1.vel.add(rot_vel1);
        let coll_arm2 = this.cp.sub(this.object2.comp[0].pos);
        let rot_vel2 = new Vector(-this.object2.angular_vel * coll_arm2.y, this.object2.angular_vel * coll_arm2.x);
        let clos_vel2 = this.object2.vel.add(rot_vel2);

        let imp_aug1 = Vector.cross(coll_arm1, this.normal);
        imp_aug1 = imp_aug1 * this.object1.inv_inertia * imp_aug1;
        let imp_aug2 = Vector.cross(coll_arm2, this.normal);
        imp_aug2 = imp_aug2 * this.object2.inv_inertia * imp_aug2;

        let rel_vel = clos_vel1.sub(clos_vel2);
        let sep_vel = Vector.dot(rel_vel, this.normal);
        if (sep_vel >= 0) return;
        let new_sep_vel = -sep_vel * Math.min(this.object1.elasticity, this.object2.elasticity);
        let vsep_dif = new_sep_vel - sep_vel;
        
        let impulse = vsep_dif / (this.object1.inv_mass + this.object2.inv_mass + imp_aug1 + imp_aug2);
        let imp_vec = this.normal.multi_one(impulse);

        this.object1.vel = this.object1.vel.add(imp_vec.multi_one(this.object1.inv_mass)).multi_one(friction);
        this.object2.vel = this.object2.vel.add(imp_vec.multi_one(-this.object2.inv_mass)).multi_one(friction);

        this.object1.angular_vel += this.object1.inv_inertia * Vector.cross(coll_arm1, imp_vec) * rotation_friction;
        this.object2.angular_vel -= this.object2.inv_inertia * Vector.cross(coll_arm2, imp_vec) * rotation_friction;
    }
}