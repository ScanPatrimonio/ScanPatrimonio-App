'use server';
/**
 * @fileOverview An AI flow for editing images, specifically for background removal.
 *
 * - editImage - A function that takes an image and returns a version with the background removed.
 * - EditImageInput - The input type for the editImage function.
 * - EditImageOutput - The return type for the editImage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const EditImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of an asset, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EditImageInput = z.infer<typeof EditImageInputSchema>;

const EditImageOutputSchema = z.object({
  photoDataUri: z
    .string()
    .describe('The edited photo as a data URI in PNG format.'),
});
export type EditImageOutput = z.infer<typeof EditImageOutputSchema>;

export async function editImage(
  input: EditImageInput
): Promise<EditImageOutput> {
  return editImageFlow(input);
}

const editImageFlow = ai.defineFlow(
  {
    name: 'editImageFlow',
    inputSchema: EditImageInputSchema,
    outputSchema: EditImageOutputSchema,
  },
  async (input) => {
    // This uses an image generation model to "re-draw" the subject on a transparent background.
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: [
        { media: { url: input.photoDataUri } },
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
);
