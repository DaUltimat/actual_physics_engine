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