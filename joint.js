class Joint {
    constructor(bodyA, bodyB, worldAnchor) {
        this.bodyA = bodyA;
        this.bodyB = bodyB;
        this.localAnchorA = worldToLocal(bodyA, worldAnchor);
        this.localAnchorB = worldToLocal(bodyB, worldAnchor);
    }
}

let create_joint = ()=>{
    
}

class RevoluteJoint extends Joint {
    constructor(bodyA, bodyB, worldAnchor) {
        super();
    }
}