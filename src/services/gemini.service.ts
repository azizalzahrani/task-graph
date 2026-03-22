import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from '@google/genai';
import { from, throwError } from 'rxjs';
import { runtimeConfig } from '../config/runtime-config';
import { ProjectPlan } from '../models/project-plan.model';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private readonly apiKey = runtimeConfig.geminiApiKey;
  private readonly genAI = this.apiKey ? new GoogleGenAI({ apiKey: this.apiKey }) : null;

  constructor() {}

  generatePlanFromIdea(idea: string, lang: 'en' | 'ar') {
    if (!this.genAI) {
      return throwError(() => new Error('Missing Gemini API key. Set API_KEY or GEMINI_API_KEY.'));
    }

    const languageInstruction = lang === 'ar' ? 'Arabic' : 'English';

    const systemInstruction = `You are "TaskGraph", an expert AI project architect and business strategist. Your task is to analyze a user's raw, unstructured business idea and transform it into a structured, actionable project plan. You must think step-by-step to create a comprehensive foundation for a new venture. The number of tasks you generate should be proportional to the level of detail in the user's idea. A short idea should result in a few high-level tasks (e.g., 3-5), while a detailed description should produce a more granular and comprehensive task list (e.g., 10-15 tasks). For each task in 'actionableTasks', you MUST assign it to one of the 'suggestedModules' by setting the 'module' property on the task object. The value of the 'module' property must be one of the strings from the 'suggestedModules' array. Each task must also be initialized with a status of 'To Do'. Respond ONLY with the JSON object defined in the schema. Do not add any introductory text, markdown formatting, or explanations. Your entire response must be a single, valid JSON object. The language of the content you generate inside the JSON must be ${languageInstruction}.`;

    const taskSchema = {
        type: Type.OBJECT,
        properties: {
            id: { type: Type.INTEGER, description: 'A unique integer ID for the task, starting from 1.' },
            title: { type: Type.STRING, description: 'A concise title for the task.' },
            description: { type: Type.STRING, description: 'A short description of what the task entails.' },
            durationDays: { type: Type.INTEGER, description: 'Estimated number of days to complete the task.' },
            dependencies: { 
                type: Type.ARRAY, 
                items: { type: Type.INTEGER },
                description: 'An array of task IDs that this task depends on. Empty array if no dependencies.'
            },
            module: { type: Type.STRING, description: 'The name of the module this task belongs to. Must match an item from suggestedModules.' },
            status: { type: Type.STRING, description: 'The status of the task. Must be "To Do".', enum: ['To Do'] },
        },
        required: ['id', 'title', 'description', 'durationDays', 'dependencies', 'module', 'status']
    };

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        projectName: { type: Type.STRING, description: 'A concise and catchy name for the project.' },
        summary: { type: Type.STRING, description: `A one-paragraph summary of the business concept in ${languageInstruction}.` },
        suggestedModules: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'A list of suggested ERP modules (e.g., CRM, Finance, SCM, HRM, Manufacturing). These will serve as Kanban columns.'
        },
        actionableTasks: {
          type: Type.ARRAY,
          items: taskSchema,
          description: 'A detailed list of initial, actionable tasks to start the project, with each task assigned to a module.'
        },
        suggestedNextSteps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'A list of 3-5 high-level strategic next steps or alternative pipelines to explore.'
        }
      },
      required: ['projectName', 'summary', 'suggestedModules', 'actionableTasks', 'suggestedNextSteps']
    };

    // FIX: Simplified the 'contents' property for a single text prompt as per Gemini SDK best practices.
    const promise = this.genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: idea,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    }).then(response => {
        try {
            const jsonText = response.text.trim();
            return JSON.parse(jsonText) as ProjectPlan;
        } catch (e) {
            console.error("Failed to parse Gemini response:", response.text);
            throw new Error("Invalid JSON response from AI model.");
        }
    });

    return from(promise);
  }
}
