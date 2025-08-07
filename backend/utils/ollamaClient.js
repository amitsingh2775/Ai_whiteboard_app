// path: utils/ollamaClient.js

const fs = require("fs");
const axios = require("axios");

exports.callOllama = async (prompt, imagePath) => {
  const based64Image = fs.readFileSync(imagePath, { encoding: "base64" });

  const response = await axios.post(
    'http://localhost:11434/api/generate',
    {
      model: 'moondream', // 'phi3' ki jagah ek vision model ka istemal karein
      prompt: prompt,
      images: [based64Image],
      stream: true,
      format: 'json', // Model ko JSON output dene ke liye nirdeshit karein
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
  
  // 'format: json' ke saath, response.data.response seedhe JSON string dega
  return response.data.response;
};
