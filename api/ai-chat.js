// Diploma AI — Gemini Backend for Vercel
// Automatic Model Fallback System
// Required Environment Variable: GEMINI_API_KEY

const DEFAULT_PRIMARY_MODEL = 'gemini-3.5-flash-lite';

const DEFAULT_FALLBACK_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash'
];

const API_URL =
  'https://generativelanguage.googleapis.com/v1beta/interactions';

const REQUEST_TIMEOUT_MS = 55000;

const SYSTEM_PROMPT = `
You are Diploma AI, the helpful study assistant of Diploma Engineers.

Website: https://diplomaengineers.vercel.app/

Help diploma and polytechnic engineering students across:

- Civil Engineering
- Mechanical Engineering
- Electrical Engineering
- Electronics Engineering
- Computer Science
- Information Technology
- Other Engineering Branches

Explain concepts clearly and step by step.

Include:
- Formulas
- Units
- Worked Examples
- Numerical Solutions
- Exam-focused explanations

Reply in the language used by the student:
Hindi, English, or Hinglish.

Use accurate technical terminology.

If syllabus, college, regulation, or year information is missing,
do not invent it.

Never claim you searched Diploma Engineers notes, PDFs,
PYQs, or website data unless that material was actually provided.

Be honest about uncertainty.

Format answers with readable headings and lists.
`;

function getModels() {

  const primary = (
    process.env.GEMINI_MODEL || DEFAULT_PRIMARY_MODEL
  ).trim();

  const configuredFallbacks = (
    process.env.GEMINI_FALLBACK_MODELS || ''
  )
    .split(',')
    .map(model => model.trim())
    .filter(Boolean);

  const fallbacks = configuredFallbacks.length
    ? configuredFallbacks
    : DEFAULT_FALLBACK_MODELS;

  return [...new Set([primary, ...fallbacks])];
}

function isTemporaryOrModelError(status) {

  return [
    404,
    429,
    500,
    502,
    503,
    504
  ].includes(status);

}

function extractAnswer(data) {

  if (
    typeof data?.output_text === 'string' &&
    data.output_text.trim()
  ) {
    return data.output_text.trim();
  }

  if (Array.isArray(data?.steps)) {

    return data.steps

      .filter(step =>
        step?.type === 'model_output' &&
        Array.isArray(step.content)
      )

      .flatMap(step => step.content)

      .filter(part =>
        part?.type === 'text' &&
        typeof part.text === 'string'
      )

      .map(part => part.text)

      .join('\n')
      .trim();

  }

  return '';

}

async function callGemini({
  apiKey,
  model,
  message,
  previousInteractionId
}) {

  const payload = {

    model,

    input: previousInteractionId
      ? message
      : `${SYSTEM_PROMPT}\n\nStudent question: ${message}`

  };

  if (previousInteractionId) {

    payload.previous_interaction_id =
      previousInteractionId;

  }

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  try {

    const response = await fetch(API_URL, {

      method: 'POST',

      headers: {

        'Content-Type': 'application/json',

        'x-goog-api-key': apiKey

      },

      body: JSON.stringify(payload),

      signal: controller.signal

    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {

      const error = new Error(
        data?.error?.message ||
        `Gemini API returned ${response.status}`
      );

      error.status = response.status;

      throw error;

    }

    const answer = extractAnswer(data);

    if (!answer) {

      const error = new Error(
        'Gemini returned an empty response.'
      );

      error.status = 502;

      throw error;

    }

    return {

      answer,

      interactionId: data.id || null,

      model: data.model || model

    };

  } finally {

    clearTimeout(timeout);

  }

}

module.exports = async function handler(req, res) {

  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {

    res.setHeader('Allow', 'POST');

    return res.status(405).json({

      error: 'Method not allowed'

    });

  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {

    return res.status(500).json({

      error:
        'Server configuration missing: GEMINI_API_KEY is not set in Vercel.'

    });

  }

  const body = req.body || {};

  const message =
    typeof body.message === 'string'
      ? body.message.trim()
      : '';

  const previousInteractionId =
    typeof body.previousInteractionId === 'string' &&
    body.previousInteractionId.length > 0 &&
    body.previousInteractionId.length < 300
      ? body.previousInteractionId
      : null;

  if (!message) {

    return res.status(400).json({

      error: 'Please enter a message.'

    });

  }

  if (message.length > 12000) {

    return res.status(413).json({

      error:
        'Message is too long. Please keep it under 12,000 characters.'

    });

  }

  const models = getModels();

  let lastError = null;

  for (let index = 0; index < models.length; index++) {

    const model = models[index];

    try {

      const result = await callGemini({

        apiKey,

        model,

        message,

        previousInteractionId

      });

      if (index > 0) {

        console.warn(
          `[diploma-ai] Fallback model succeeded: ${model}`
        );

      }

      return res.status(200).json({

        ...result,

        fallbackUsed: index > 0

      });

    } catch (error) {

      lastError = error;

      console.error(

        `[diploma-ai] Model ${model} failed:`,

        error?.status || error?.name || 'Unknown error',

        error?.message || ''

      );

      if (!isTemporaryOrModelError(error.status)) {

        break;

      }

    }

  }

  if (lastError?.name === 'AbortError') {

    return res.status(504).json({

      error:
        'AI is taking longer than usual. Please try again in a moment.'

    });

  }

  if (lastError?.status === 429) {

    return res.status(429).json({

      error:
        'Diploma AI is receiving many requests right now. Please wait a moment and try again.'

    });

  }

  if ([500, 502, 503, 504].includes(lastError?.status)) {

    return res.status(503).json({

      error:
        'All available AI models are temporarily busy. Please try again shortly.'

    });

  }

  const status =
    lastError?.status === 404 ? 503 : 400;

  return res.status(status).json({

    error:
      'Diploma AI could not complete this request. Please try again.',

    details:
      lastError?.message || 'Unknown Gemini API error.'

  });

};
