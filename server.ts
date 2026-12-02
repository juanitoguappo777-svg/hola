import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = process.env.PORT || 3000;

  // API endpoint for AI Horror Whispers / Haunted Diary Analysis
  app.post('/api/ai-horror/whisper', async (req, res) => {
    try {
      const { roomName, sanity, playerAction, inventory } = req.body;
      
      const prompt = `Estás diseñando una experiencia de terror psicológico extrema +18 llamada 'NEXUS: El Manicomio de las Almas Perdidas'.
El jugador se encuentra actualmente en la habitación: "${roomName}".
Su nivel de cordura actual es del ${sanity}% (donde 0% es locura absoluta y muerte segura).
Su última acción o estado: "${playerAction}".
Su inventario contiene: ${JSON.stringify(inventory || [])}.

Genera una respuesta en JSON estricto con los siguientes campos:
1. "whisperText": Un texto sumamente perturbador, siniestro, visceral y en primera persona que una entidad paranormal o la propia mente fracturada del protagonista le susurra (en español), haciendo referencia exacta a su cordura baja o alta y a lo que está haciendo. Máximo 40 palabras.
2. "eventTrigger": Opcional ("jumpscare", "sanity_drop", "item_found", "none").
3. "scareIntensity": Número del 1 al 10 indicando qué tan aterrador es.
4. "audioCue": Sugerencia de sonido ("heartbeat", "whisper", "screech", "laughter", "metal_scratch").

Responde ÚNICAMENTE en JSON válido sin markdown adicional.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          systemInstruction: 'Eres una entidad demoníaca y sádica atrapada en un manicomio abandonado. Tu objetivo es aterrorizar psicológicamente al jugador y llevarlo a la locura.'
        }
      });

      const textResult = response.text || '{}';
      let parsed;
      try {
        parsed = JSON.parse(textResult);
      } catch {
        parsed = {
          whisperText: "Te observo desde la oscuridad de tu propia sombra... No hay escapatoria.",
          eventTrigger: "none",
          scareIntensity: 7,
          audioCue: "whisper"
        };
      }

      res.json(parsed);
    } catch (error: any) {
      console.error("Gemini Horror API Error:", error);
      res.status(500).json({
        whisperText: "Las voces del manicomio resuenan en tu cabeza... (Error de conexión con el abismo)",
        eventTrigger: "none",
        scareIntensity: 5,
        audioCue: "heartbeat"
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
