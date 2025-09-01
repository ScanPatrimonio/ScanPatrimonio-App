
'use server';
/**
 * @fileOverview Um fluxo de IA isolado para testar a remoção de fundo de imagens.
 *
 * - removeBackground - Uma função que pega uma imagem e retorna uma nova com fundo transparente.
 * - TestImageInput - O tipo de entrada para a função.
 * - TestImageOutput - O tipo de saída para a função.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TestImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of an asset, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type TestImageInput = z.infer<typeof TestImageInputSchema>;

const TestImageOutputSchema = z.object({
  photoDataUri: z
    .string()
    .describe('The edited photo as a data URI in PNG format.'),
});
export type TestImageOutput = z.infer<typeof TestImageOutputSchema>;

export async function removeBackground(
  input: TestImageInput
): Promise<TestImageOutput> {
  // This uses an image generation model to "re-draw" the subject on a transparent background.
  const { media } = await ai.generate({
    model: 'googleai/gemini-2.0-flash-preview-image-generation',
    prompt: [
      { media: { url: input.photoDataUri } },
      // Use "segment" for a more precise instruction to the model.
      { text: 'segment the main subject from the background' },
    ],
    config: {
      responseModalities: ['TEXT', 'IMAGE'], // Correct: Must include both TEXT and IMAGE
    },
  });

  if (!media || !media.url) {
    throw new Error('AI failed to generate an edited image.');
  }

  // The output from the model is already a data URI
  return { photoDataUri: media.url };
}
