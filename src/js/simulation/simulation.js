import * as THREE from 'three';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { generateStemGeometry } from "./geometryGenerator.js";

import { random } from '../random.js'
import { Vector2D } from '../vector.js'

export default class Simulation {
	#App;
	renderer;
	size = new Vector2D(100, 100); // world size
	map = [];

	#bladeCount = 1000;

	constructor(_app) {
		this.#App = _app;
	}

	async setup() {
		this.renderer = new THREE.WebGLRenderer({antialias: true});
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = THREE.PCFShadowMap;  // Better filtering

		this.renderer.setSize(window.innerWidth, window.innerHeight, false);
		this.renderer.setClearColor('#000000');


		this.camera = new THREE.PerspectiveCamera(
			75,
			window.innerWidth / window.innerHeight,
			0.1,
			3000
		);

		this.camera.position.x = 20;
		this.camera.position.y = 10;
		this.camera.position.z = 0;
		this.camera.lookAt(0, 0, 0);

		this.controls = new OrbitControls(this.camera, this.renderer.domElement);
		this.#defineComposer();
		this.#setUpScene();



		document.body.appendChild(this.renderer.domElement);
		window.addEventListener('resize', () => this.resize());
		this.resize();

		this.update();
	}

	#setUpScene() {
		this.scene = new THREE.Scene();
		this.scene.background = new THREE.Color(0xffffff);





		let mesh = this.#generateReedMesh();
		this.scene.add(mesh);


		this.#defineLighting();
	}

	#generateReedMesh() { // https://www.mysimulator.uk/content/tutorials/instancedmesh-guide.html
		let geometry = generateStemGeometry(p => 1, p => [0, 0], 10);
		



        let heights = new Float32Array(this.#bladeCount);
        for (let i = 0; i < this.#bladeCount; i++) 
        {
        	heights[i] = Math.random(); 
        }
        geometry.setAttribute('aTemperature', new THREE.InstancedBufferAttribute(heights, 1));


		
		const material = new THREE.ShaderMaterial({
		  uniforms: {
		    uTime: { value: 0 },
		  },

		  vertexShader: `
		    uniform float uTime;

		    attribute float aTemperature;

		    varying vec2 vUv;

		    void main() {
		      vec3 p = position;

		      // Assumes blade base is y=0. Bending grows toward the tip.

		      p.y *= aTemperature;

		      vec4 worldPosition = modelMatrix * instanceMatrix * vec4(p, 1.0);
		      gl_Position = projectionMatrix * viewMatrix * worldPosition;

		      vUv = uv;
		    }
		  `,

		  fragmentShader: `
		    varying vec2 vUv;

		    void main() {
		      gl_FragColor = vec4(vec3(0.24, 0.48, 0.08), 1.0);
		    }
		  `
		});
		material.side = THREE.DoubleSide;






		let mesh = new THREE.InstancedMesh(geometry, material, this.#bladeCount);
		// mesh.castShadow = true;
		// mesh.receiveShadow = true;

		const matrix = new THREE.Matrix4();

        for (let i = 0; i < this.#bladeCount; i++) { 
        	matrix.setPosition((Math.random() - 0.5) * 100, 0, (Math.random() - 0.5) * 100);
        	mesh.setMatrixAt(i, matrix); 
    	}

        mesh.instanceMatrix.needsUpdate = true;









		return mesh;
	}




	#defineLighting() {
		let spotLight = new THREE.SpotLight( 0xffffff, 10000 );
		spotLight.position.set( 50, 50, 50);
		// spotLight.castShadow = true;
		spotLight.lookAt(0, 0, 0);
		this.scene.add(spotLight);

		let light = new THREE.Light(0xffffff, 100000);
		light.position.set( 0, 50, 0);
		this.scene.add(light);

	}


	#defineComposer() {
		const target = new THREE.WebGLRenderTarget(
		  window.innerWidth,
		  window.innerHeight
		);

		target.depthTexture = new THREE.DepthTexture(
		  window.innerWidth,
		  window.innerHeight,
		  THREE.UnsignedIntType
		);
		this.composer = new EffectComposer(this.renderer, target);

		// this.cloudPostProcessor = new CloudPostProcessor({renderer, composer: this.composer, simulation: this});


		// const renderPass = new RenderPass(this.scene, this.camera.camera);
		// this.composer.addPass(renderPass);
		// this.cloudPostProcessor.addToComposer(this.composer);

	

		// this.composer.addPass(new OutputPass());
	}


	resize() {
		this.renderer.setSize(this.renderer.domElement.offsetWidth, this.renderer.domElement.offsetHeight, false); 
	}



	#updateCount = 0;
	#prevTime = new Date();
	update() {
		this.#updateCount++;

		// this.composer.render();
		this.controls.update();
		this.renderer.render(this.scene, this.camera);

		requestAnimationFrame(() => this.update());
	}
}






window.THREE = THREE;