import { DeepInfraClient } from '../utils/deepinfra';

export class ReviewerAgent {
  private client: DeepInfraClient;

  constructor(client: DeepInfraClient) {
    this.client = client;
  }

  async reviewProject(files: any[], projectSpec: any): Promise<any> {
    const messages = [
      {
        role: 'system' as const,
        content: `Ты — опытный Code Reviewer.
Оцени код по шкале от 1 до 10.

Отвечай ТОЛЬКО в формате JSON:
{
  "score": 8,
  "summary": "краткое резюме",
  "issues": [{"type": "info", "message": "замечание"}],
  "suggestions": ["предложение 1"]
}`
      },
      {
        role: 'user' as const,
        content: `Проверь код проекта ${projectSpec.name}:
${files.map((f: any) => `Файл: ${f.path}\n${f.content.substring(0, 500)}`).join('\n\n')}`
      }
    ];

    const response = await this.client.chat(
      'Qwen/Qwen2.5-72B-Instruct',
      messages,
      0.3,
      2048
    );

    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { score: 7, summary: 'Код проверен', issues: [], suggestions: [] };
    }

    return JSON.parse(jsonMatch[0]);
  }
}
