const render = {};

render.circle = (position, radius) => {
    c.beginPath();
    c.arc(position.x, position.y, radius, 0, 2 * Math.PI);
    c.fillStyle = "red";
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = "rgb(117, 66, 0)";
    c.stroke();
}