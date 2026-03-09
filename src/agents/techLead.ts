import { DeepInfraClient } from '../utils/deepinfra';

export class TechLeadAgent {
  private client: DeepInfraClient;

  constructor(client: DeepInfraClient) {
    this.client = client;
  }

  async execute(input: { projectSpec: any }): Promise<any> {
    const messages = [
      {
        role: 'system' as const,
        content: `Ты — Senior Tech Lead.
Создай план разработки проекта.

Отвечай ТОЛЬКО в формате JSON:
{
  "phases": [
    {"name": "Фаза 1", "tasks": [], "estimatedTime": "2h"}
  ],
  "risks": [{"description": "риск", "probability": "low"}],
  "estimatedTotalTime": "10h"
}`
      },
      {
        role: 'user' as const,
        content: `Создай план для проекта:
${JSON.stringify(input.projectSpec, null, 2)}`
      }
    ];

    const response = await this.client.chat(
      'Qwen/Qwen2.5-72B-Instruct',
      messages,
      0.5,
      2048
    );

    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Не удалось распарсить JSON ответ');
    }

    return JSON.parse(jsonMatch[0]);
  }
}
