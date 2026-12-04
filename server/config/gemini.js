let geminiClientPromise = null;

const getGeminiClient = async () => {
    if (!process.env.GEMINI_API_KEY) {
        const error = new Error('Gemini API key is not configured.');
        error.statusCode = 503;
        throw error;
    }

    if (!geminiClientPromise) {
        geminiClientPromise = import('@google/genai')
            .then(({ GoogleGenAI }) => {
                return new GoogleGenAI({
                    apiKey: process.env.GEMINI_API_KEY
                });
            })
            .catch((error) => {
                geminiClientPromise = null;
                throw error;
            });
    }

    return geminiClientPromise;
};

module.exports = getGeminiClient;