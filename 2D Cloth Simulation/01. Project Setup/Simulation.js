class Simulation{
	constructor(){
		
	}
	
	update(dt){
        console.log("Simulation update");
	}
	
	
	draw(){
		// Check if drawing is still working as intended		
		ctx.beginPath();
		ctx.rect(20, 40, 50, 50);
		ctx.fillStyle = "#FF0000";
		ctx.fill();
		ctx.closePath();	
	}	
}