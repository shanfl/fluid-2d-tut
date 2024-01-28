class Playground{
    constructor(){
        this.simulation = new Simulation();
        this.mousePos = Vector2.Zero();
        this.lastMousePos = Vector2.Zero();
        this.selectedShape = null;

        this.simulation.createCircleShape(new Vector2(1920/2.0 - 300,600),100);
        //this.simulation.createRectangle(new Vector2(400,600), 500, 100);

    }


    update(dt){
        this.simulation.update(0.25);
    }

    draw(){
        this.simulation.draw();
    }



    onMouseMove(position){
        this.lastMousePos = this.mousePos.Cpy();
        this.mousePos = position.Cpy();

        if(this.selectedShape){
            this.selectedShape.moveTo(Sub(this.mousePos, this.lastMousePos));
        }

        

    }

    onMouseDown(button){
        if(button === 0){
            this.selectedShape = this.simulation.getShapeAt(this.mousePos);
        }
    }

    onMouseUp(button){
        if(button === 0){
            this.selectedShape = null;
        }
    }

    onKeyDown(key){
        if(key === 32){
            this.simulation.createCircleShape(this.mousePos);
        }
    }

}