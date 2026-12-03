const { pipeline } = require('@xenova/transformers');
const logger = require('../utils/logger');

let extractorPromise;

async function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = pipeline(
      'feature-extraction',
      'Xenova/all-MiniLM-L6-v2'
    );
  }
  return extractorPromise;
}

async function getEmbedding(text) {
  if (!text || !text.trim()) {
    throw new Error('Text is required to generate an embedding');
  }

  const cleaned = text.replace(/\s+/g, ' ').trim().slice(0, 4000);

  try {
    const extractor = await getExtractor();
    const output = await extractor(cleaned, {
      pooling: 'mean',
      normalize: true,
    });

    return Array.from(output.data);
  } catch (err) {
    logger.error('Local embedding error:', err.message);
    throw new Error('Failed to generate embedding. Please try again shortly.');
  }
}

module.exports = { getEmbedding };
