import { DeepInfraClient } from '../utils/deepinfra';

export class CoderAgent {
  private client: DeepInfraClient;

  constructor(client: DeepInfraClient) {
    this.client = client;
  }

  async execute(input: { projectSpec: any }): Promise<any[]> {
    const files: any[] = [];

    // Генерируем каждый файл
    for (const file of input.projectSpec.files.slice(0, 5)) { // Ограничение на 5 файлов
      const content = await this.generateFile(file, input.projectSpec);
      files.push({
        path: file.path,
        language: file.language,
        content
      });
    }

    return files;
  }

  private async generateFile(file: any, spec: any): Promise<string> {
    const messages = [
      {
        role: 'system' as const,
        content: `Ты — Senior Developer.
Пиши чистый, рабочий код.
Отвечай ТОЛЬКО кодом, без объяснений.`
      },
      {
        role: 'user' as const,
        content: `Создай файл ${file.path} для проекта ${spec.name}.
${file.description}

Технологии: ${spec.technologies.join(', ')}`
      }
    ];

    const response = await this.client.chat(
      'Qwen/Qwen2.5-Coder-32B-Instruct',
      messages,
      0.3,
      4096
    );

    // Очищаем от markdown
    return response.replace(/```[\s\S]*?\n/g, '').replace(/```/g, '').trim();
  }
}
