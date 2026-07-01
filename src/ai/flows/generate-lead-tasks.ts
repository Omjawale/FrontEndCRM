'use server';

/**
 * @fileOverview A flow for generating tasks for leads based on their current status and engagement level.
 *
 * - generateLeadTasks - A function that generates tasks for leads.
 * - GenerateLeadTasksInput - The input type for the generateLeadTasks function.
 * - GenerateLeadTasksOutput - The return type for the generateLeadTasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLeadTasksInputSchema = z.object({
  leadStatus: z
    .string()
    .describe('The current status of the lead (e.g., New, Contacted, Interested, Closed, Rejected).'),
  engagementLevel: z
    .string()
    .describe('The engagement level of the lead (e.g., High, Medium, Low).'),
  leadData: z.string().describe('Additional data about the lead, such as industry, company size, and past interactions.'),
});
export type GenerateLeadTasksInput = z.infer<typeof GenerateLeadTasksInputSchema>;

const GenerateLeadTasksOutputSchema = z.object({
  tasks: z.array(z.string()).describe('A list of tasks to perform for the lead.'),
});
export type GenerateLeadTasksOutput = z.infer<typeof GenerateLeadTasksOutputSchema>;

export async function generateLeadTasks(input: GenerateLeadTasksInput): Promise<GenerateLeadTasksOutput> {
  return generateLeadTasksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLeadTasksPrompt',
  input: {schema: GenerateLeadTasksInputSchema},
  output: {schema: GenerateLeadTasksOutputSchema},
  prompt: `You are an AI assistant helping sales managers generate tasks for leads.

  Based on the lead's status, engagement level, and other available data, generate a list of specific and actionable tasks that a sales representative can perform to move the lead forward in the sales process.

  Lead Status: {{{leadStatus}}}
  Engagement Level: {{{engagementLevel}}}
  Lead Data: {{{leadData}}}

  Tasks:
  `,
});

const generateLeadTasksFlow = ai.defineFlow(
  {
    name: 'generateLeadTasksFlow',
    inputSchema: GenerateLeadTasksInputSchema,
    outputSchema: GenerateLeadTasksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
