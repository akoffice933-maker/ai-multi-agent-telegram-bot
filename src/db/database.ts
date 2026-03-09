import * as sqlite3 from 'sqlite3';
import * as path from 'path';

export class Database {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor() {
    this.dbPath = path.join(__dirname, '../../db.sqlite');
  }

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          reject(err);
          return;
        }

        // Создаём таблицы
        this.db!.run(`
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY,
            username TEXT,
            api_key TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        this.db!.run(`
          CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name TEXT,
            description TEXT,
            spec TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
          )
        `);

        this.db!.run(`
          CREATE TABLE IF NOT EXISTS api_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            agent TEXT,
            tokens_used INTEGER DEFAULT 0,
            cost REAL DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
          )
        `);

        resolve();
      });
    });
  }

  async initUser(userId: number, username: string): Promise<void> {
    return new Promise((resolve) => {
      this.db!.run(
        'INSERT OR IGNORE INTO users (id, username) VALUES (?, ?)',
        [userId, username],
        resolve
      );
    });
  }

  async setUserApiKey(userId: number, apiKey: string): Promise<void> {
    return new Promise((resolve) => {
      this.db!.run(
        'UPDATE users SET api_key = ? WHERE id = ?',
        [apiKey, userId],
        resolve
      );
    });
  }

  async getUserApiKey(userId: number): Promise<string | null> {
    return new Promise((resolve) => {
      this.db!.get(
        'SELECT api_key FROM users WHERE id = ?',
        [userId],
        (err, row: any) => {
          if (err || !row) {
            resolve(null);
            return;
          }
          resolve(row.api_key || null);
        }
      );
    });
  }

  async getUserStats(userId: number): Promise<any> {
    return new Promise((resolve) => {
      this.db!.get(
        `SELECT 
          COUNT(DISTINCT p.id) as projectsCount,
          COUNT(a.id) as apiRequests,
          COALESCE(SUM(a.tokens_used), 0) as tokensUsed,
          COALESCE(SUM(a.cost), 0) as estimatedCost,
          u.created_at as registeredAt
        FROM users u
        LEFT JOIN projects p ON u.id = p.user_id
        LEFT JOIN api_requests a ON u.id = a.user_id
        WHERE u.id = ?`,
        [userId],
        (err, row: any) => {
          resolve(row || {
            projectsCount: 0,
            apiRequests: 0,
            tokensUsed: 0,
            estimatedCost: 0,
            registeredAt: 'N/A'
          });
        }
      );
    });
  }

  async logApiRequest(userId: number, agent: string, data: any): Promise<void> {
    const tokensUsed = data.tokensUsed || 1000;
    const cost = data.cost || 0.001;

    return new Promise((resolve) => {
      this.db!.run(
        'INSERT INTO api_requests (user_id, agent, tokens_used, cost) VALUES (?, ?, ?, ?)',
        [userId, agent, tokensUsed, cost],
        resolve
      );
    });
  }

  async saveProject(userId: number, spec: any, files: any[]): Promise<void> {
    return new Promise((resolve) => {
      this.db!.run(
        'INSERT INTO projects (user_id, name, description, spec) VALUES (?, ?, ?, ?)',
        [userId, spec.name, spec.description, JSON.stringify(spec)],
        resolve
      );
    });
  }

  async getUserProjects(userId: number): Promise<any[]> {
    return new Promise((resolve) => {
      this.db!.all(
        'SELECT * FROM projects WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
        [userId],
        (err, rows) => {
          resolve(rows || []);
        }
      );
    });
  }

  close(): void {
    if (this.db) {
      this.db.close();
    }
  }
}
