import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment variables.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 0;
      const isRetryable = status === 429 || (status >= 500 && status < 600);
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  if (typeof err === 'object' && err !== null) {
    const anyErr = err as { status?: number; message?: string };
    const status = typeof anyErr.status === 'number' ? anyErr.status : 500;
    const rawMsg = anyErr.message || 'Unknown Gemini API error';

    if (status === 403 || rawMsg.includes('PERMISSION_DENIED') || rawMsg.includes('API_KEY_INVALID')) {
      return {
        status: 403,
        message: 'API key permission denied or invalid. Please check your GEMINI_API_KEY in Settings > Secrets.',
      };
    }
    if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
      return {
        status: 429,
        message: 'Analysis quota exceeded (429). Please wait briefly or verify your API billing tier in Settings > Secrets.',
      };
    }
    return { status, message: rawMsg };
  }
  return { status: 500, message: 'Unexpected server error while analyzing specimen.' };
}

const DIAGNOSIS_SCHEMA = {
  type: 'object',
  properties: {
    isPlantSpecimen: {
      type: 'boolean',
      description: 'True if the image clearly contains a plant, leaf, stem, root, fruit, or crop tissue; false otherwise.',
    },
    rejectionReason: {
      type: 'string',
      description: 'If isPlantSpecimen is false, explain what appears in the image and ask for a clear botanical photo. Empty string if true.',
    },
    identifiedPlant: {
      type: 'string',
      description: 'Identified plant or crop common and botanical name, e.g., Tomato (Solanum lycopersicum).',
    },
    healthStatus: {
      type: 'string',
      enum: ['Healthy', 'Mild', 'Moderate', 'Severe', 'Unknown'],
      description: 'Overall clinical severity rating of the specimen.',
    },
    diseaseName: {
      type: 'string',
      description: 'Primary diagnosed disease, disorder, or Healthy Tissue if no pathology is present.',
    },
    scientificName: {
      type: 'string',
      description: 'Causal pathogen Latin binomial (e.g., Alternaria solani) or N/A if healthy or abiotic.',
    },
    pathogenType: {
      type: 'string',
      enum: ['Fungal', 'Bacterial', 'Viral', 'Oomycete', 'Pest', 'Abiotic', 'Healthy', 'Indeterminate'],
      description: 'Classification of causal agent.',
    },
    confidencePercent: {
      type: 'number',
      description: 'Diagnostic confidence from 0 to 100.',
    },
    affectedAreaPercent: {
      type: 'number',
      description: 'Estimated percentage of visible foliar surface showing lesions, chlorosis, or mycelium (0 to 100).',
    },
    summary: {
      type: 'string',
      description: 'Concise 2-3 sentence clinical pathology summary describing key findings.',
    },
    observedSymptoms: {
      type: 'array',
      items: { type: 'string' },
      description: 'Specific morphological markers observed on the specimen.',
    },
    affectedRegions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string', description: 'Short descriptor of the region (e.g., Concentric necrotic lesion).' },
          xPercent: { type: 'number', description: 'Horizontal center coordinate from 0 to 100.' },
          yPercent: { type: 'number', description: 'Vertical center coordinate from 0 to 100.' },
          radiusPercent: { type: 'number', description: 'Approximate marker radius from 4 to 25.' },
          severity: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['label', 'xPercent', 'yPercent', 'radiusPercent', 'severity'],
      },
      description: 'Up to 5 localized coordinates on the leaf showing primary symptoms. Empty array if healthy.',
    },
    differentialDiagnoses: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          scientificName: { type: 'string' },
          likelihoodPercent: { type: 'number' },
          distinguishingNote: { type: 'string' },
        },
        required: ['name', 'scientificName', 'likelihoodPercent', 'distinguishingNote'],
      },
      description: '2-3 alternative possibilities or confirmatory notes.',
    },
    immediateActions: {
      type: 'array',
      items: { type: 'string' },
      description: 'Immediate triage steps to contain spread.',
    },
    organicTreatments: {
      type: 'array',
      items: { type: 'string' },
      description: 'Biological or OMRI-compatible cultural and topical controls.',
    },
    chemicalControls: {
      type: 'array',
      items: { type: 'string' },
      description: 'Targeted fungicide/bactericide active ingredients and FRAC/mode guidance when justified.',
    },
    preventionMeasures: {
      type: 'array',
      items: { type: 'string' },
      description: 'Long-term agronomic and sanitation protocols.',
    },
    optimalSpreadConditions: {
      type: 'object',
      properties: {
        tempRangeC: { type: 'string', description: 'e.g., 24-29 C or N/A' },
        humidityPercent: { type: 'string', description: 'e.g., >85% RH or N/A' },
        vector: { type: 'string', description: 'Primary transmission pathway, e.g., Rain splash & windborne conidia' },
      },
      required: ['tempRangeC', 'humidityPercent', 'vector'],
    },
  },
  required: [
    'isPlantSpecimen',
    'rejectionReason',
    'identifiedPlant',
    'healthStatus',
    'diseaseName',
    'scientificName',
    'pathogenType',
    'confidencePercent',
    'affectedAreaPercent',
    'summary',
    'observedSymptoms',
    'affectedRegions',
    'differentialDiagnoses',
    'immediateActions',
    'organicTreatments',
    'chemicalControls',
    'preventionMeasures',
    'optimalSpreadConditions',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '18mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/diagnose', async (req, res) => {
    try {
      const { imageBase64, mimeType, cropHint, environment, growthStage } = req.body ?? {};

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'Missing specimen image data.' });
        return;
      }

      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
      const resolvedMime = allowedMimeTypes.includes(mimeType) ? mimeType : 'image/jpeg';
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

      if (cleanBase64.length < 100) {
        res.status(400).json({ error: 'Image payload appears empty or corrupted.' });
        return;
      }

      const contextLines: string[] = [];
      if (cropHint && typeof cropHint === 'string' && cropHint.trim()) {
        contextLines.push(`Grower-reported host crop: ${cropHint.trim()}`);
      }
      if (growthStage && typeof growthStage === 'string' && growthStage.trim()) {
        contextLines.push(`Plant growth stage: ${growthStage.trim()}`);
      }
      if (environment && typeof environment === 'string' && environment.trim()) {
        contextLines.push(`Growing environment: ${environment.trim()}`);
      }

      const promptText = [
        'Examine this uploaded image carefully as a clinical plant pathologist.',
        contextLines.length > 0 ? `Field context:\n${contextLines.join('\n')}` : 'No additional field metadata provided.',
        'First verify whether the image shows a real plant, leaf, stem, crop, or botanical tissue. If it does not, set isPlantSpecimen to false and explain clearly.',
        'If it is a plant specimen, identify the host species, inspect for lesions, chlorosis, necrosis, mycelium, rust pustules, mosaic mottling, or pest damage, localize up to 5 key affectedRegions using accurate 0-100 percentage coordinates relative to the image frame, and provide evidence-based treatment and prevention guidance.',
      ].join('\n\n');

      const ai = getGeminiClient();
      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          system_instruction:
            'You are a senior agricultural plant pathologist and botanical diagnostician. Provide accurate, conservative, scientifically grounded assessments based strictly on visible morphological symptoms and supplied field context. Never fabricate symptoms on healthy tissue.',
          input: [
            {
              type: 'image',
              mime_type: resolvedMime,
              data: cleanBase64,
            },
            {
              type: 'text',
              text: promptText,
            },
          ],
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: DIAGNOSIS_SCHEMA,
          },
          store: false,
        })
      );

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: 'Vision model returned an empty diagnostic payload.' });
        return;
      }

      const parsed = JSON.parse(rawOutput);
      res.json({ diagnosis: parsed });
    } catch (err: unknown) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/diagnose/followup', async (req, res) => {
    try {
      const { question, diagnosisContext, imageBase64, mimeType } = req.body ?? {};
      if (!question || typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Please enter a diagnostic question.' });
        return;
      }

      const ai = getGeminiClient();
      const contentBlocks: Array<
        | { type: 'image'; mime_type: string; data: string }
        | { type: 'text'; text: string }
      > = [];

      if (imageBase64 && typeof imageBase64 === 'string') {
        const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
        const resolvedMime = allowedMimeTypes.includes(mimeType) ? mimeType : 'image/jpeg';
        const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
        contentBlocks.push({
          type: 'image',
          mime_type: resolvedMime,
          data: cleanBase64,
        });
      }

      contentBlocks.push({
        type: 'text',
        text: `Prior specimen diagnostic report:\n${JSON.stringify(diagnosisContext ?? {}, null, 2)}\n\nGrower question: ${question.trim()}`,
      });

      const interaction = await withRetry(() =>
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          system_instruction:
            'You are an agronomist and extension plant pathologist. Answer the grower’s follow-up question concisely in plain, practical, scientifically accurate prose (3-5 sentences or clear short bullet points). Always remind users to follow local agricultural label instructions for any chemical controls.',
          input: contentBlocks,
          store: false,
        })
      );

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'Unable to generate follow-up response.' });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PhytoLab server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PhytoLab server:', err);
  process.exit(1);
});
