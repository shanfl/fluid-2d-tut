
class MathHelper{
    static rotateAroundPoint(toRotateVertice, point, radians){
        let rotated = new Vector2(0,0);

        // Direction
        let dir = Sub(toRotateVertice, point);
        
        rotated.x = dir.x * Math.cos(radians) - dir.y * Math.sin(radians);
        rotated.y = dir.x * Math.sin(radians) + dir.y * Math.cos(radians);

        rotated.Add(point);
        return rotated;		
    }


    static calcNormals(vertices){
        let normals = [];
        for(let i=0;i<vertices.length;i++){
            let direction = Sub(vertices[this.Index(i+1,vertices.length)], vertices[i]);
            direction.Normalize();
            normals.push(direction.GetNormal());
        }
        return normals;
    }

    static Index(idx, arraySize){
		return (idx+arraySize) % arraySize;
	}
}