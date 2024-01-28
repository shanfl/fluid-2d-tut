class Simulation{
	constructor(){
		this.particles = [];
		this.shapes = [];
		this.springs = new Map();
		this.SPRING_STIFFNESS = 1.0;
		this.PLASTICITY = 1;
		this.GAMMA = 0.2;

		this.AMOUNT_PARTICLES = 3000; 
		this.VELOCITY_DAMPING = 1;
		this.VISCOSITY_LINEAR = 8;
		this.VISCOSITY_QUAD = 0.05;
		this.RESTDENSITY = 70;
		this.K_NEAR = 0.1;
		this.K = 0.03;
		this.INTERACTION_RADIUS = 25.0;
		this.INTERACTION_RADIUS_SQUARED = this.INTERACTION_RADIUS * this.INTERACTION_RADIUS;
		this.GRAVITY = new Vector2(0,0.9);

		this.fluidHashGrid = new FluidHashGrid(this.INTERACTION_RADIUS);	
		this.instantiateParticles();
		this.fluidHashGrid.initialize(this.particles);

		let newSpring = new Spring(0,1,this.INTERACTION_RADIUS);
		this.springs.set(0,newSpring);

		this.timeIntervall = 0.7;
		this.currentTime = 0;
		
	}
	
	// creating a rectangular grid of particles
	instantiateParticles(){
		let offsetBetweenParticles = 10;
		let offsetAllParticles = new Vector2(10,120);
		
		let xparticles = Math.sqrt(this.AMOUNT_PARTICLES);
		let yparticles = xparticles;

		for(let x=0; x<xparticles; x++){
			for(let y=0; y<yparticles; y++){
				let position = new Vector2(x*offsetBetweenParticles + offsetAllParticles.x,
					y*offsetBetweenParticles + offsetAllParticles.y);
				this.particles.push(new Particle(position));
				
				//this.particles[this.particles.length-1].velocity = Scale(new Vector2(-0.5 + Math.random(),-0.5 + Math.random()),200);
			}
		}		
	}

	spawnParticle(position, velocity = Vector2.Zero()){
		let particle = new Particle(position);
		particle.velocity = velocity;
		this.particles.push(particle);
		return particle;
	}
	
	// Algorithm 1 
	update(dt){
		//console.time("update");
/*
		if(this.currentTime > this.timeIntervall){
			this.currentTime = 0;
			let offset = new Vector2(1920/2.0 - 14,200);
			for(let x=0; x<7; x++){
				this.spawnParticle(new Vector2(x*5 + offset.x,  offset.y), new Vector2(0,10));
			}

		}else{
			this.currentTime += dt;
		}*/


		// do neighbour search and reseting	
		this.neighbourSearch();
		
		// line 1 - 3
        this.applyGravity(dt);

		// algo 5
		//this.viscosity(dt);
		

		// line 6 - 10
		this.predictPositions(dt);


		//this.adjustSprings(dt);
		//this.springDisplacement(dt);
			

		// line 16
		this.doubleDensityRelaxation(dt);
		
		// make sure particles stay in the world
		this.worldBoundary();
		this.handleOneWayCoupling();

		// line 18 - 20
		this.computeNextVelocity(dt);
		//console.timeEnd("update");
		
	}



	createCircleShape(position, radius = 50){
		let circle = new Circle(position,radius);
		this.shapes.push(circle);
		return circle;
	}


	createRectangle(position, width, height) {
		let halfWidth = width / 2;
		let halfHeight = height / 2;
		let vertices = [
			new Vector2(position.x - halfWidth,position.y - halfHeight),
			new Vector2(position.x + halfWidth,position.y - halfHeight),
			new Vector2(position.x + halfWidth,position.y + halfHeight),
			new Vector2(position.x - halfWidth,position.y + halfHeight)
		];
		let rectangle = new Polygon(vertices);
		this.shapes.push(rectangle);
		return rectangle;
	}

	createPolygon(vertices){
		let polygon = new Polygon(vertices);
		this.shapes.push(polygon);
		return polygon;
	}

	getShapeAt(pos){
		for(let i = 0; i < this.shapes.length;i++){
			if(this.shapes[i].isPointInside(pos)){
				return this.shapes[i];
			}
		}
		return null;
	}

	handleOneWayCoupling(){
		for(let i = 0; i < this.particles.length;i++){
			let particle = this.particles[i];
			for(let j=0; j<this.shapes.length;j++){
				let dir = this.shapes[j].getDirectionOut(particle.position);
				if(dir != null){
					particle.position.Add(dir);
				}
			}
		}
	}

	neighbourSearch(){
		this.fluidHashGrid.clearGrid();
		this.fluidHashGrid.mapParticlesToCell();
	}

	worldBoundary(){
		for(let i = 0; i < this.particles.length;i++){
			let pos 	= this.particles[i].position;
			let prevPos = this.particles[i].prevPosition;
			
			if(pos.x < 0){
				this.particles[i].position.x = 0;
				this.particles[i].prevPosition.x = 0;
			}
			
			if(pos.y < 0){
				this.particles[i].position.y = 0;
				this.particles[i].prevPosition.y = 0;
			}
			
			if(pos.x > canvas.width-1){
				this.particles[i].position.x = canvas.width-1;
				this.particles[i].prevPosition.x = canvas.width-1;
			}
			
			if(pos.y > canvas.height-1){
				this.particles[i].position.y = canvas.height-1;
				this.particles[i].prevPosition.y = canvas.height-1;
			}
		}		
	}

	viscosity(dt){
		for(let i = 0; i < this.particles.length;i++){		
			let neighbours = this.fluidHashGrid.getNeighbourOfParticleIdx(i);
			let particleA = this.particles[i];		
			
			for(let j = 0; j < neighbours.length;j++){
				if(i == neighbours[j]) continue;
				let particleB = this.particles[neighbours[j]];
				
				let dir = Sub(particleB.position,particleA.position);
				let vel_i = particleA.velocity;
				let vel_j = particleB.velocity;
				
				let q = dir.Length2() / this.INTERACTION_RADIUS_SQUARED;
				
				if(q < 1){
					if(dir.Length() < 0.001) continue;
					
					dir.Normalize();
					let u = Sub(vel_i,vel_j).Dot(dir);
					
					if(u > 0){
						let impulse_term = dt * (1 - q) * (this.VISCOSITY_LINEAR * u + this.VISCOSITY_QUAD * u * u);
						let impulse = Scale(dir,impulse_term);
						particleA.velocity = Sub(particleA.velocity ,Scale(impulse, 0.5));
						particleB.velocity = Add(particleB.velocity ,Scale(impulse, 0.5));
					}
				}						
			}
		}
	}


	predictPositions(dt){
		for(let i = 0; i < this.particles.length;i++){
			this.particles[i].prevPosition = this.particles[i].position.Cpy();
			this.particles[i].position = Add(this.particles[i].position, Scale(this.particles[i].velocity,dt * this.VELOCITY_DAMPING));
		}		
	}

	computeNextVelocity(dt){
		for(let i = 0; i < this.particles.length;i++){
			this.particles[i].velocity = Scale(Sub(this.particles[i].position,this.particles[i].prevPosition),1/dt * 0.999);
		}		
	}

	applyGravity(dt){
		for(let i = 0; i < this.particles.length;i++){
			this.particles[i].velocity = Add(this.particles[i].velocity,Scale(this.GRAVITY,dt));
		}
	}
	
	doubleDensityRelaxation(dt){
		for(let i = 0; i < this.particles.length; i++){     
			let p = 0;
			let p_near = 0;
			let neighbours = this.fluidHashGrid.getNeighbourOfParticleIdx(i);
			let particleA = this.particles[i];
	
			for(let j = 0; j < neighbours.length; j++){
				let particleB = this.particles[neighbours[j]];
				if(particleA == particleB) continue;
	
				let x_rij = particleB.position.x - particleA.position.x;
				let y_rij = particleB.position.y - particleA.position.y;
				let length2_rij = x_rij * x_rij + y_rij * y_rij;
	
				let q = length2_rij / this.INTERACTION_RADIUS_SQUARED;
				
				if(q < 1){
					let oneMinusQ = (1 - q);
					p += oneMinusQ * oneMinusQ;
					p_near += p * oneMinusQ;                 
				}
			}
	
			let P = this.K * (p - this.RESTDENSITY);
			let P_near = this.K_NEAR * p_near;
			let disp_x = 0;
			let disp_y = 0;
	
			for(let j = 0; j < neighbours.length; j++){                     
				let particleB = this.particles[neighbours[j]];
				if(particleA == particleB) continue;
	
				let x_rij = particleB.position.x - particleA.position.x;
				let y_rij = particleB.position.y - particleA.position.y;
				let length2_rij = x_rij * x_rij + y_rij * y_rij;
	
				if(length2_rij < 0.001) continue;
	
				let q = length2_rij / this.INTERACTION_RADIUS_SQUARED;
	
				if(q < 1){
					let length_rij = Math.sqrt(length2_rij);
					let norm_x_rij = x_rij / length_rij;
					let norm_y_rij = y_rij / length_rij;
	
					let oneMinusQ = (1 - q);
					let D_term = dt * dt * (P * oneMinusQ + P_near * oneMinusQ * oneMinusQ);
					let D_x = norm_x_rij * D_term;
					let D_y = norm_y_rij * D_term;
	
					particleB.position.x += D_x * 0.5;
					particleB.position.y += D_y * 0.5;
					disp_x -= D_x * 0.5;
					disp_y -= D_y * 0.5;
				}
			}
	
			particleA.position.x += disp_x;
			particleA.position.y += disp_y;
		}
	}
	
	adjustSprings(dt){
		for(let i = 0; i < this.particles.length;i++){		
			let neighbours = this.fluidHashGrid.getNeighbourOfParticleIdx(i);
			let particleA = this.particles[i];		
			
			for(let j = 0; j < neighbours.length;j++){
				if(i == neighbours[j]) continue;
				let particleB = this.particles[neighbours[j]];

				let springId = i + neighbours[j] * this.particles.length;
				
				if(this.springs.has(springId)){
					continue;
				}
				
				let dir = Sub(particleB.position,particleA.position);
				let q = dir.Length2() / this.INTERACTION_RADIUS_SQUARED;
				
				if(q < 1){									
					let newSpring = new Spring(i,neighbours[j],this.INTERACTION_RADIUS);
					this.springs.set(springId,newSpring);
				}
				 
			}		
		}
		
		for (let [key, spring] of this.springs) {
			let pi = this.particles[spring.particleAIdx];
			let pj = this.particles[spring.particleBIdx];

			
			let distance = Sub(pi.position,pj.position).Length();
			let d = this.GAMMA * spring.length;
			let Lij = spring.length;
			
			if(distance > Lij + d){
				spring.length += dt * this.PLASTICITY * (distance - Lij - d);
				
			}else if(distance < Lij - d){
				spring.length -= dt * this.PLASTICITY * (Lij - d - distance);
			}
			
			if(spring.length > (this.INTERACTION_RADIUS)){
				this.springs.delete(key);
			}
		}		
	}

	springDisplacement(dt){
		
		let dtSquared = dt * dt;

		for (let [key, spring] of this.springs) {
			
			let particleA = this.particles[spring.particleAIdx];
			let particleB = this.particles[spring.particleBIdx];
			
			let dir = Sub(particleA.position,particleB.position);
			let distance = dir.Length();
			
			if(distance < 0.001) continue;
			
			dir.Normalize();
			let displacementTerm = dtSquared * this.SPRING_STIFFNESS * (1 - spring.length / this.INTERACTION_RADIUS) * (spring.length - distance);
			dir.Scale(displacementTerm);
			dir.Scale(0.5);
			let displacement = dir;
			particleA.position = Add(particleA.position,displacement);
			particleB.position = Sub(particleB.position,displacement);
		}
		
	}
	draw(){

		for(let i = 0; i < this.particles.length;i++){
			let pos = this.particles[i].position;
			DrawUtils.drawPoint(pos,5,this.particles[i].color);
		}	

		for(let i = 0; i < this.shapes.length;i++){
			this.shapes[i].draw();
		}
	}	
}