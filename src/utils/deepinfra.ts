import axios, { AxiosInstance } from 'axios';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class DeepInfraClient {
  private client: AxiosInstance;
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.client = axios.create({
      baseURL: 'https://api.deepinfra.com/v1',
      timeout: 60000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  async chat(
    model: string,
    messages: ChatMessage[],
    temperature: number = 0.7,
    maxTokens: number = 4096
  ): Promise<string> {
    try {
      const response = await this.client.post(
        `/inference/${model}`,
        {
          messages,
          temperature,
          max_tokens: maxTokens,
          stream: false
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`
          }
        }
      );

      return response.data.choices?.[0]?.message?.content || '';
    } catch (error: any) {
      console.error('DeepInfra API Error:', error.response?.data || error.message);
      throw new Error(`DeepInfra API: ${error.response?.data?.message || error.message}`);
    }
  }

  async calculateCost(model: string, tokensUsed: number): Promise<number> {
    const priceMap: Record<string, number> = {
      'Qwen/Qwen2.5-72B-Instruct': 0.0009,
      'Qwen/Qwen2.5-Coder-32B-Instruct': 0.0009,
      'deepseek-ai/DeepSeek-V3': 0.0014,
      '01-ai/Yi-34B-Chat': 0.0008
    };

    const price = priceMap[model] || 0.001;
    return (tokensUsed / 1000) * price;
  }
}
