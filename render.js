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

render.line = (line) => {
    c.beginPath();
    c.lineWidth = 2;
    c.moveTo(line.verticies[0].x, line.verticies[0].y);
    c.lineTo(line.verticies[1].x, line.verticies[1].y);
    c.strokeStyle = line.color ? line.color : "rgb(117, 66, 0)";
    c.stroke();
}

render.capsule = (capsule) => {
    c.beginPath();
    c.arc(capsule.start.x, capsule.start.y, capsule.radius, capsule.ref_angle + capsule.angle + Math.PI / 2, capsule.ref_angle + capsule.angle + 3 * Math.PI / 2);
    c.arc(capsule.end.x, capsule.end.y, capsule.radius, capsule.ref_angle + capsule.angle - Math.PI / 2, capsule.ref_angle + capsule.angle + Math.PI / 2);
    c.closePath();
    c.strokeStyle = "rgb(117, 66, 0)";
    c.stroke();
    // c.fillStyle = "green";
    // c.fill();
}

render.polygon = (polygon) => {
    c.beginPath();
    c.moveTo(polygon.verticies[0].x, polygon.verticies[0].y);
    for(var i = 1; i < polygon.verticies.length; i += 1) {
        let vertex = polygon.verticies[i];
        c.lineTo(vertex.x, vertex.y);
    }
    c.closePath();
    c.strokeStyle = "rgb(117, 66, 0)";
    c.stroke();
    // c.fillStyle = "red";
    // c.fill();
}