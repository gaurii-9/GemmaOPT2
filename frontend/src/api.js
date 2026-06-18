export async function optimizePrompt({ modelArch, hardwareTarget, batchSize, precisionMode }) {
  try {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const response = await fetch(`${backendUrl}/api/optimize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model_name: modelArch,
        batch_size: parseInt(batchSize, 10),
        precision: precisionMode,
        gpu_name: hardwareTarget
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Optimization API failed:", error);
    throw error;
  }
}

export async function analyzeVision(imageFile) {
  try {
    const formData = new FormData();
    formData.append('file', imageFile);

    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const response = await fetch(`${backendUrl}/api/vision`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Vision API failed:", error);
    throw error;
  }
}
