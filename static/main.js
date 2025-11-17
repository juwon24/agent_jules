document.addEventListener('DOMContentLoaded', () => {
    const porositySlider = document.getElementById('porosity-slider');
    const porosityValue = document.getElementById('porosity-value');
    const canvas = document.getElementById('rock-canvas');
    const ctx = canvas.getContext('2d');
    const actualPorosityEl = document.getElementById('actual-porosity');
    const permeabilityEl = document.getElementById('permeability');

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    function drawModel(model) {
        const modelHeight = model.length;
        const modelWidth = model[0].length;
        const cellWidth = canvasWidth / modelWidth;
        const cellHeight = canvasHeight / modelHeight;

        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        for (let r = 0; r < modelHeight; r++) {
            for (let c = 0; c < modelWidth; c++) {
                ctx.fillStyle = model[r][c] === 1 ? 'lightblue' : 'gray';
                ctx.fillRect(c * cellWidth, r * cellHeight, cellWidth, cellHeight);
            }
        }
    }

    async function generateAndDisplayModel() {
        const porosity = parseFloat(porositySlider.value);
        porosityValue.textContent = porosity.toFixed(2);

        try {
            const response = await fetch('/generate_model', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    porosity: porosity,
                    width: 100, // Model dimensions
                    height: 100
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            drawModel(data.model);
            actualPorosityEl.textContent = data.actual_porosity.toFixed(4);
            permeabilityEl.textContent = data.permeability.toExponential(3);

        } catch (error) {
            console.error("Error fetching model:", error);
            actualPorosityEl.textContent = 'Error';
            permeabilityEl.textContent = 'Error';
        }
    }

    porositySlider.addEventListener('input', () => {
        porosityValue.textContent = parseFloat(porositySlider.value).toFixed(2);
    });

    porositySlider.addEventListener('change', generateAndDisplayModel);

    // Initial model generation
    generateAndDisplayModel();
});
