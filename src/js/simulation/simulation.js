import * as THREE from 'three';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';

import { random } from '../random.js'
import { Vector2D } from '../vector.js'

export default class Simulation {
	#App;
	renderer;
	size = new Vector2D(100, 100); // world size
	map = [];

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

		this.camera.position.x = 70;
		this.camera.position.y = 0;
		this.camera.position.z = 0;
		this.camera.lookAt(0, 0, 0);

		// this.controls = new OrbitControls(this.camera, renderer.domElement);
		// this.controls.enablePan = false;
		// this.controls.enableDamping = true;
		// this.controls.dampingFactor = 0.05;
		// this.controls.autoRotate = true;
		// this.controls.autoRotateSpeed = 0.2;
		// this.controls.minZoom = 5;
		this.#defineComposer();
		this.#setUpScene();



		document.body.appendChild(this.renderer.domElement);
		window.addEventListener('resize', () => this.resize());
		this.resize();

		this.update();
	}

	#setUpScene() {
		this.scene = new THREE.Scene();
		this.scene.background = new THREE.Color(0x101010);

		this.#defineLighting();
	}

	#defineLighting() {
		let spotLight = new THREE.SpotLight( 0xffffff, 2000 );
		spotLight.position.set( 50, 50, 50);
		spotLight.castShadow = true;
		spotLight.lookAt(0, 0, 0);
		this.scene.add(spotLight);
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
		this.renderer.render(this.scene, this.camera);

		requestAnimationFrame(() => this.update());
	}
}






window.THREE = THREE;