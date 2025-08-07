// path: controllers/analyzeController.js

const { callOllama } = require("../utils/ollamaClient");
const { PROMPT_TEMPLATE } = require("../constants");

exports.analyzeImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded.' });
    }
    console.log("gii")
    
    const imagePath = req.file.path;
    const dict_of_vars_str = req.body.dict_of_vars || '{}';

    const fullPrompt = PROMPT_TEMPLATE.replace(
      '{dict_of_vars_str}',
      dict_of_vars_str
    );

    const ollamaResponse = await callOllama(fullPrompt, imagePath);
    
    console.log("Ollama Response:", ollamaResponse); // Debugging ke liye

    let result = [];
    try {
      // --- YEH HAI NAYA AUR BEHTAR CODE ---
      // Model se mile response string mein se sabhi JSON objects ko dhoondhein.
      const jsonObjects = ollamaResponse.match(/{[^}]*}/g);

      if (jsonObjects) {
        // Agar objects mile, to unhein parse karke result array mein daalein.
        result = jsonObjects.map(objStr => JSON.parse(objStr));
      } else {
        // Agar koi object nahi mila, to poore response ko parse karne ki koshish karein.
        result = JSON.parse(ollamaResponse);
      }
      // --- NAYA CODE YAHAN KHATM HOTA HAI ---

    } catch (error) {
      console.error('Ollama response ko parse karne mein error:', ollamaResponse);
      return res.status(500).json({ error: 'AI se mila response valid JSON nahi tha.' });
    }

    if (Array.isArray(result)) {
        result.forEach((entry) => {
            entry.assign = !!entry.assign;
        });
    } else {
        // Agar result ek array nahi hai (jo ki ho sakta hai), use ek array mein daal dein.
        result = [result];
    }
    
    console.log("Execution ke baad Parsed Result:", result);
    return res.json(result);

  } catch (error) {
    console.error('Image analyze karte samay error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
