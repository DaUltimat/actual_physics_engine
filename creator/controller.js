let VIEW_WINDOW = {
    un_coords: new Vector(0, 0),
    coords: new Vector(0, 0),
    click_pos: new Vector(0, 0),
    click_offset: new Vector(0, 0),
    real_pos: new Vector(0, 0),
    handle_click: (e)=>{
        if(e.button != 2) return;
        
        VIEW_WINDOW.click_pos.x = e.offsetX;
        VIEW_WINDOW.click_pos.y = e.offsetY;
        VIEW_WINDOW.mouse_down = true;
    },
    handle_move: (e)=>{
        VIEW_WINDOW.real_pos.x = e.offsetX;
        VIEW_WINDOW.real_pos.y = e.offsetY;
        if(VIEW_WINDOW.mouse_down == true) {
            VIEW_WINDOW.click_offset = VIEW_WINDOW.real_pos.sub(VIEW_WINDOW.click_pos);
        }
        VIEW_WINDOW.coords = VIEW_WINDOW.un_coords.add(VIEW_WINDOW.click_offset);
        if(VIEW_WINDOW.mouse_down == true) console.log(VIEW_WINDOW.coords);
    },
    handle_unclick: (e)=>{
        if(e.button != 2) return;

        VIEW_WINDOW.mouse_down = false;
        VIEW_WINDOW.un_coords = VIEW_WINDOW.un_coords.add(VIEW_WINDOW.click_offset);
        VIEW_WINDOW.click_offset.x = 0;
        VIEW_WINDOW.click_offset.y = 0;
        console.log(VIEW_WINDOW.coords);
    },
    mouse_down: false
};

canvas.addEventListener("contextmenu", (e)=>{e.preventDefault()});

canvas.addEventListener("mousedown", (e)=>{VIEW_WINDOW.handle_click(e)  });
canvas.addEventListener("mousemove", (e)=>{VIEW_WINDOW.handle_move(e)   });
canvas.addEventListener("mouseup",   (e)=>{VIEW_WINDOW.handle_unclick(e)});