import { DeepInfraClient } from '../utils/deepinfra';

export class ArchitectAgent {
  private client: DeepInfraClient;

  constructor(client: DeepInfraClient) {
    this.client = client;
  }

  async execute(input: { projectDescription: string; projectName?: string }): Promise<any> {
    const messages = [
      {
        role: 'system' as const,
        content: `Ты — опытный Software Architect.
Создай техническую спецификацию проекта.

Отвечай ТОЛЬКО в формате JSON:
{
  "name": "project_name",
  "description": "описание",
  "version": "1.0.0",
  "technologies": ["tech1", "tech2"],
  "architecture": "описание архитектуры",
  "files": [
    {"path": "src/index.ts", "language": "typescript", "description": "главный файл"}
  ],
  "dependencies": {"package": "version"},
  "requirements": ["требование 1"]
}`
      },
      {
        role: 'user' as const,
        content: `Создай спецификацию для проекта:
${input.projectName ? `Название: ${input.projectName}` : ''}
Описание: ${input.projectDescription}`
      }
    ];

    const response = await this.client.chat(
      'Qwen/Qwen2.5-72B-Instruct',
      messages,
      0.7,
      4096
    );

    // Извлекаем JSON
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Не удалось распарсить JSON ответ');
    }

    return JSON.parse(jsonMatch[0]);
  }
}
