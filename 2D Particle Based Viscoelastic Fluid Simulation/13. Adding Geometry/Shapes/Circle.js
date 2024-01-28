class Circle extends Shape{
	
	constructor(position, radius){
		super([])
		this.position = position;
		this.radius = radius;
	}
	
	getRadius(){
		return this.radius;
	}
	
	isPointInside(pos){
		let distance = Sub(pos, this.position).Length();
		return distance < this.radius;
	}

	moveTo(delta){
		this.position.Add(delta);
	}

	draw(){
        console.log("draw");
		DrawUtils.strokePoint(this.position, this.radius, this.color);
	}
}