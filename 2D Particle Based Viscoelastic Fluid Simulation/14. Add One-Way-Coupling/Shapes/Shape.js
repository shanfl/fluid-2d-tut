class Shape{
	constructor(vertices){
		this.vertices = vertices;
		this.color = "#FFA500";
		
		// Abstract class - avoids creation of a Shape object
		if(new.target === Shape){ 
			throw new TypeError("Cannot construct Abstract instances directly of class 'Shape'");
		}	
	}
	
	setColor(color){
		this.color = color;
	}

	isPointInside(pos){
		let isInside = false;
		for(let i=0; i < this.vertices.length; i++){
			let vertex = this.vertices[i];
			let normal = this.normals[i];
			
			let vertToPoint = Sub(pos, vertex);
			let dot = vertToPoint.Dot(normal);
			if(dot > 0) return false;
			else isInside = true;
		}
		return isInside;
	}

	getDirectionOut(pos){
		let bestNormal = null;
		let smallest = -Number.MAX_VALUE;

		for(let i=0; i < this.vertices.length; i++){
			let vertex = this.vertices[i];
			let normal = this.normals[i];
			
			let vertToPoint = Sub(pos, vertex);
			let dot = vertToPoint.Dot(normal);
			if(dot > 0){
				return null;
			}else if(dot > smallest){
				smallest = dot;
				bestNormal = normal.Cpy();
			}
		}
		return Scale(bestNormal, -smallest);
		
	}
	
	moveTo(delta){
		for(let i=0; i<this.vertices.length;i++){
			this.vertices[i].Add(delta);
		}
	}

	draw(){
		// drawing all edges
		for(let i=1;i<this.vertices.length;i++){
			DrawUtils.drawLine(this.vertices[i-1],this.vertices[i],this.color);
		}
		DrawUtils.drawLine(this.vertices[this.vertices.length-1],this.vertices[0],this.color);
	}
}

