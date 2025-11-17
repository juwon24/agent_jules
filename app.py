from flask import Flask, render_template, request, jsonify
import numpy as np

app = Flask(__name__)

def create_rock_model(width, height, porosity_target):
    """Generates a 2D digital rock model with a target porosity."""
    model = np.zeros((height, width), dtype=int)
    num_pore_voxels = int(width * height * porosity_target)

    # Randomly place pore voxels (value 1)
    pore_indices = np.random.choice(width * height, num_pore_voxels, replace=False)
    row_indices, col_indices = np.unravel_index(pore_indices, (height, width))
    model[row_indices, col_indices] = 1

    return model

def calculate_permeability(model):
    """A simplified placeholder for permeability calculation."""
    # This is a highly simplified placeholder. A real calculation would involve
    # complex methods like Lattice Boltzmann or finite difference solvers.
    # Here, we'll just use a simple correlation with porosity.
    porosity = np.mean(model)
    if porosity < 0.01:
        return 0
    # Kozeny-Carman relation approximation
    permeability = 1e-12 * (porosity**3) / ((1 - porosity)**2)
    return permeability

@app.route('/')
def index():
    """Serves the main HTML page."""
    return render_template('index.html')

@app.route('/generate_model', methods=['POST'])
def generate_model():
    """Generates a rock model based on user input and returns its properties."""
    data = request.get_json()
    porosity = float(data.get('porosity', 0.2))
    width = int(data.get('width', 100))
    height = int(data.get('height', 100))

    model = create_rock_model(width, height, porosity)

    # Calculate properties
    actual_porosity = np.mean(model)
    permeability = calculate_permeability(model)

    return jsonify({
        'model': model.tolist(),
        'actual_porosity': actual_porosity,
        'permeability': permeability
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', debug=True)
