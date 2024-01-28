class Polygon extends Shape{
	constructor(vertices){
		super(vertices);
		this.normals = MathHelper.calcNormals(vertices);
	}
	
	
	draw(ctx){
		super.draw(ctx);
		
		// drawing normals
		for(let i=0;i<this.vertices.length;i++){
			let direction = Sub(this.vertices[MathHelper.Index(i+1,this.vertices.length)], this.vertices[i]);
			let center = Add(this.vertices[i],Scale(direction, 0.5));
			DrawUtils.drawLine(center,Add(center, Scale(this.normals[i],15)),"green");
		}
	}
}