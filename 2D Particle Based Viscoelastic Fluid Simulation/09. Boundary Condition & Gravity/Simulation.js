class Simulation{
	constructor(){
		this.particles = [];
		

		this.AMOUNT_PARTICLES = 2000;
		this.VELOCITY_DAMPING = 1;
		this.VISCOSITY_LINEAR = 0.01;
		this.VISCOSITY_QUAD = 0.01;
		this.RESTDENSITY = 60;
		this.K_NEAR = 0.1;
		this.K = 0.02;
		this.INTERACTION_RADIUS = 25;
		this.INTERACTION_RADIUS_SQUARED = this.INTERACTION_RADIUS * this.INTERACTION_RADIUS;
		this.GRAVITY = new Vector2(0,2);

		this.fluidHashGrid = new FluidHashGrid(this.INTERACTION_RADIUS);	
		this.instantiateParticles();
		this.fluidHashGrid.initialize(this.particles);
	}
	
	// creating a rectangular grid of particles
	instantiateParticles(){
		let offsetBetweenParticles = 10;
		let offsetAllParticles = new Vector2(0,0);
		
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

	// Algorithm 1 
	update(dt){


		// line 1 - 3
        this.applyGravity(dt);
		// line 6 - 10
		this.predictPositions(dt);

		// do neighbour search and reseting
		this.neighbourSearch();

		// line 16
		this.doubleDensityRelaxation(dt);

		// make sure particles stay in the world
		this.worldBoundary();

		// line 18 - 20
		this.computeNextVelocity(dt);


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

	predictPositions(dt){
		for(let i = 0; i < this.particles.length;i++){
			this.particles[i].prevPosition = this.particles[i].position.Cpy();
			this.particles[i].position = Add(this.particles[i].position, Scale(this.particles[i].velocity,dt * this.VELOCITY_DAMPING));
		}		
	}

	computeNextVelocity(dt){
		for(let i = 0; i < this.particles.length;i++){
			this.particles[i].velocity = Scale(Sub(this.particles[i].position,this.particles[i].prevPosition),1/dt);
		}		
	}

	applyGravity(dt){
		for(let i = 0; i < this.particles.length;i++){
			this.particles[i].velocity = Add(this.particles[i].velocity,Scale(this.GRAVITY,dt));
		}
	}
	
	doubleDensityRelaxation(dt){
		for(let i = 0; i < this.particles.length;i++){		
			let p = 0;
			let p_near = 0;
			let neighbours = this.fluidHashGrid.getNeighbourOfParticleIdx(i);
			let particleA = this.particles[i];

			for(let j = 0; j < neighbours.length;j++){
				let particleB = neighbours[j];
				if(particleA == particleB) continue;
				
				
				let rij = Sub(particleB.position,particleA.position);
				let q = rij.Length2() / this.INTERACTION_RADIUS_SQUARED;
				
				if(q < 1){
					let oneMinusQ = (1-q);
					p += oneMinusQ*oneMinusQ;
					p_near += p * oneMinusQ;					
				}
			}	
				
			
			let P = this.K * (p - this.RESTDENSITY);
			let P_near = this.K_NEAR * p_near;
			let disp = new Vector2(0,0);
			
			for(let j = 0; j < neighbours.length;j++){						
				let particleB = neighbours[j];
				if(particleA == particleB) continue;
				
				let rij = Sub(particleB.position,particleA.position);
				let squaredLength = rij.Length2();
				if(squaredLength < 0.001) continue;

				let q = squaredLength / this.INTERACTION_RADIUS_SQUARED;
				
				if(q < 1){
					rij.Normalize();
					let oneMinusQ = (1-q);
					let D_term = dt * dt * (P * oneMinusQ + P_near * oneMinusQ * oneMinusQ);
					let D = Scale(rij,D_term);
					particleB.position = Add(particleB.position,Scale(D,0.5));
					disp = Sub(disp,Scale(D,0.5));
				}
			}	
			
			particleA.position = Add(particleA.position,disp);
		}
	}
	
	draw(){
		for(let i = 0; i < this.particles.length;i++){
			let pos = this.particles[i].position;
			DrawUtils.drawPoint(pos,5,this.particles[i].color);
		}	
	}	
}