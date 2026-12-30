import Simulation from './simulation/simulation.js'

const App = new class {

	constructor() {
		this.simulation = new Simulation(this);
	}

	async setup() {
		this.simulation.setup();
		document.body.classList.remove('loading');
	}
}


window.App = App;
App.setup();


export default App;