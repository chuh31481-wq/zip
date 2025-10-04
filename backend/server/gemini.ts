// Reference: javascript_gemini integration blueprint
import { GoogleGenAI } from "@google/genai";
import { apiKeyManager } from "./apiKeyRotation";

async function executeWithRetry<T>(
  operation: (client: GoogleGenAI) => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const { client, keyIndex } = apiKeyManager.getClient();
      const result = await operation(client);
      apiKeyManager.handleSuccess(keyIndex);
      return result;
    } catch (error) {
      lastError = error;
      const { keyIndex } = apiKeyManager.getClient();
      apiKeyManager.handleError(keyIndex, error);
      
      if (attempt < maxRetries - 1) {
        console.log(`Attempt ${attempt + 1} failed, retrying with next API key...`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
      }
    }
  }
  
  throw lastError;
}

export interface ExecutionPlan {
  goal: string;
  steps: Array<{
    stepNumber: number;
    description: string;
    estimatedDuration: string;
    dependencies: number[];
    toolsNeeded: string[];
  }>;
  estimatedTotalTime: string;
  complexity: 'low' | 'medium' | 'high';
  reasoning: string;
}

export interface AgentUpdate {
  type: 'thinking' | 'planning' | 'executing' | 'testing' | 'completed' | 'error';
  message: string;
  progress?: number;
  details?: any;
}

/**
 * CEO Agent: Analyzes user prompts and creates detailed execution plans
 */
export async function createExecutionPlan(
  prompt: string,
  availableTools: string[] = [],
  onUpdate?: (update: AgentUpdate) => void
): Promise<ExecutionPlan> {
  onUpdate?.({ type: 'thinking', message: 'Analyzing your automation goal...', progress: 10 });

  const systemInstruction = `You are a CEO AI agent responsible for breaking down business automation tasks into clear, actionable execution plans.

Your job is to:
1. Understand the user's automation goal
2. Break it down into logical, sequential steps
3. Identify dependencies between steps
4. Estimate time and complexity
5. Specify which tools/APIs are needed for each step

Available tools: ${availableTools.join(', ') || 'None specified yet'}

Be specific and actionable. Each step should be clear enough for another AI agent to execute.`;

  try {
    onUpdate?.({ type: 'planning', message: 'Creating detailed execution plan...', progress: 40 });

    const response = await executeWithRetry(async (client) => 
      await client.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              goal: { type: "string" },
              steps: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    stepNumber: { type: "number" },
                    description: { type: "string" },
                    estimatedDuration: { type: "string" },
                    dependencies: { type: "array", items: { type: "number" } },
                    toolsNeeded: { type: "array", items: { type: "string" } }
                  },
                  required: ["stepNumber", "description", "estimatedDuration", "dependencies", "toolsNeeded"]
                }
              },
              estimatedTotalTime: { type: "string" },
              complexity: { type: "string", enum: ["low", "medium", "high"] },
              reasoning: { type: "string" }
            },
            required: ["goal", "steps", "estimatedTotalTime", "complexity", "reasoning"]
          }
        },
        contents: `User's automation goal: ${prompt}`
      })
    );

    onUpdate?.({ type: 'planning', message: 'Validating execution plan...', progress: 70 });

    // Extract text from response (SDK returns a property, not a method)
    let jsonText: string;
    if (typeof response.text === 'string') {
      jsonText = response.text;
    } else {
      // Fallback: try to extract from candidates
      const candidate = response.candidates?.[0];
      if (!candidate?.content?.parts?.[0]?.text) {
        throw new Error('No text content in Gemini response');
      }
      jsonText = candidate.content.parts[0].text;
    }

    if (!jsonText) {
      throw new Error('Empty response from Gemini');
    }

    const plan: ExecutionPlan = JSON.parse(jsonText);

    onUpdate?.({ 
      type: 'completed', 
      message: `Execution plan created with ${plan.steps.length} steps`, 
      progress: 100,
      details: plan 
    });

    return plan;
  } catch (error) {
    onUpdate?.({ 
      type: 'error', 
      message: `Failed to create execution plan: ${error instanceof Error ? error.message : 'Unknown error'}`, 
      progress: 0 
    });
    throw error;
  }
}

/**
 * Executor Agent: Executes individual steps from the plan
 */
export async function executeStep(
  step: ExecutionPlan['steps'][0],
  context: {
    clientId: string;
    taskId: string;
    availableApiKeys: Record<string, string>;
  },
  onUpdate?: (update: AgentUpdate) => void
): Promise<{ success: boolean; output: string; code?: string; error?: string }> {
  onUpdate?.({ 
    type: 'executing', 
    message: `Executing step ${step.stepNumber}: ${step.description}`, 
    progress: 0 
  });

  const systemInstruction = `You are an executor AI agent responsible for implementing automation steps.

Your job is to:
1. Write the actual code/configuration needed for this step
2. Test the code
3. Return the result

Current step: ${step.description}
Tools needed: ${step.toolsNeeded.join(', ')}
Available API keys: ${Object.keys(context.availableApiKeys).join(', ')}`;

  try {
    const response = await executeWithRetry(async (client) =>
      await client.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              output: { type: "string" },
              code: { type: "string" },
              error: { type: "string" }
            },
            required: ["success", "output"]
          }
        },
        contents: `Execute this step now. Context: Client ${context.clientId}, Task ${context.taskId}`
      })
    );

    // Extract text from response
    let jsonText: string;
    if (typeof response.text === 'string') {
      jsonText = response.text;
    } else {
      const candidate = response.candidates?.[0];
      if (!candidate?.content?.parts?.[0]?.text) {
        throw new Error('No text content in Gemini response');
      }
      jsonText = candidate.content.parts[0].text;
    }

    if (!jsonText) {
      throw new Error('Empty response from Gemini');
    }

    const result_data = JSON.parse(jsonText);

    onUpdate?.({ 
      type: result_data.success ? 'completed' : 'error', 
      message: result_data.output, 
      progress: 100 
    });

    return result_data;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    onUpdate?.({ type: 'error', message: `Step execution failed: ${errorMsg}`, progress: 0 });
    return {
      success: false,
      output: '',
      error: errorMsg
    };
  }
}

/**
 * Code Generator Agent: Generates code based on specifications
 */
export async function generateCode(
  specification: string,
  language: string,
  context: {
    frameworks?: string[];
    apiKeys?: string[];
  },
  onUpdate?: (update: AgentUpdate) => void
): Promise<{ code: string; explanation: string; dependencies: string[] }> {
  onUpdate?.({ type: 'executing', message: 'Generating code...', progress: 30 });

  const systemInstruction = `You are a code generation AI agent.

Generate production-ready code in ${language} based on the specification.
Use these frameworks if specified: ${context.frameworks?.join(', ') || 'choose appropriate ones'}
Available API keys: ${context.apiKeys?.join(', ') || 'none'}

Make the code:
- Production-ready with error handling
- Well-commented
- Following best practices
- Secure (don't hardcode secrets)`;

  try {
    const response = await executeWithRetry(async (client) =>
      await client.models.generateContent({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              code: { type: "string" },
              explanation: { type: "string" },
              dependencies: { type: "array", items: { type: "string" } }
            },
            required: ["code", "explanation", "dependencies"]
          }
        },
        contents: `Specification: ${specification}`
      })
    );

    // Extract text from response
    let jsonText: string;
    if (typeof response.text === 'string') {
      jsonText = response.text;
    } else {
      const candidate = response.candidates?.[0];
      if (!candidate?.content?.parts?.[0]?.text) {
        throw new Error('No text content in Gemini response');
      }
      jsonText = candidate.content.parts[0].text;
    }

    if (!jsonText) {
      throw new Error('Empty response from Gemini');
    }

    const codeResult = JSON.parse(jsonText);

    onUpdate?.({ 
      type: 'completed', 
      message: 'Code generated successfully', 
      progress: 100,
      details: { linesOfCode: codeResult.code.split('\n').length }
    });

    return codeResult;
  } catch (error) {
    onUpdate?.({ 
      type: 'error', 
      message: `Code generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 
      progress: 0 
    });
    throw error;
  }
}
