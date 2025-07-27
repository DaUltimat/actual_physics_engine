const render = {};

render.circle = (position, radius, color = "red") => {
    c.beginPath();
    c.arc(position.x, position.y, radius, 0, 2 * Math.PI);
    c.fillStyle = color;
    // c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "rgb(117, 66, 0)";
    c.stroke();
}

render.wall = (wall) => {
    c.beginPath();
    c.lineWidth = 2;
    c.moveTo(wall.start.x, wall.start.y);
    c.lineTo(wall.end.x, wall.end.y);
    c.strokeStyle = wall.color ? wall.color : "black";
    c.stroke();
}

render.capsule = (capsule) => {
    c.beginPath();
    c.arc(capsule.start.x, capsule.start.y, capsule.radius, capsule.ref_angle + capsule.angle + Math.PI / 2, capsule.ref_angle + capsule.angle + 3 * Math.PI / 2);
    c.arc(capsule.end.x, capsule.end.y, capsule.radius, capsule.ref_angle + capsule.angle - Math.PI / 2, capsule.ref_angle + capsule.angle + Math.PI / 2);
    c.closePath();
    c.strokeStyle = "black";
    c.stroke();
    // c.fillStyle = "green";
    // c.fill();
}