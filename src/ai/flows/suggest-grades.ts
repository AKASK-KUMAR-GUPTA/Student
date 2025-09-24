// src/ai/flows/suggest-grades.ts
'use server';
/**
 * @fileOverview AI-powered grade suggestion flow.
 *
 * This file defines a Genkit flow that suggests initial grades for students based on their names and class information.
 * It includes:
 * - `suggestGrades`: The main function to trigger the grade suggestion flow.
 * - `SuggestGradesInput`: The input type for the suggestGrades function, including student name and class information.
 * - `SuggestGradesOutput`: The output type for the suggestGrades function, providing a suggested grade.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the suggestGrades function
const SuggestGradesInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  classInfo: z.string().describe('Information about the class, such as subject and level.'),
});
export type SuggestGradesInput = z.infer<typeof SuggestGradesInputSchema>;

// Define the output schema for the suggestGrades function
const SuggestGradesOutputSchema = z.object({
  suggestedGrade: z.string().describe('The suggested grade for the student.'),
});
export type SuggestGradesOutput = z.infer<typeof SuggestGradesOutputSchema>;

// Exported function to trigger the suggestGrades flow
export async function suggestGrades(input: SuggestGradesInput): Promise<SuggestGradesOutput> {
  return suggestGradesFlow(input);
}

// Define the prompt for suggesting grades
const suggestGradesPrompt = ai.definePrompt({
  name: 'suggestGradesPrompt',
  input: {schema: SuggestGradesInputSchema},
  output: {schema: SuggestGradesOutputSchema},
  prompt: `You are an AI assistant helping teachers by suggesting initial grades for students.

  Based on the student's name: {{{studentName}}}, and the class information: {{{classInfo}}},
  suggest a reasonable grade.
  Be brief.
  Return the grade directly without extra words.`,
});

// Define the Genkit flow for suggesting grades
const suggestGradesFlow = ai.defineFlow(
  {
    name: 'suggestGradesFlow',
    inputSchema: SuggestGradesInputSchema,
    outputSchema: SuggestGradesOutputSchema,
  },
  async input => {
    const {output} = await suggestGradesPrompt(input);
    return output!;
  }
);
