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

	getDirectionOut(pos){
		let direction = Sub(pos, this.position);
		if(direction.Length2() < this.radius * this.radius){
			let pen = this.radius - direction.Length();
			direction.Normalize();
			direction.Scale(pen);
			return direction;
		}else{
			return null;
		}
	}

	moveTo(delta){
		this.position.Add(delta);
	}

	draw(){
		DrawUtils.strokePoint(this.position, this.radius, this.color,10);
	}
}