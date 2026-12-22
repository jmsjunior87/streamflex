import 'dotenv/config';
import cors from 'cors';
import express from 'express';

const app = express();
const port = Number(process.env.PORT || 8081);
const databaseUrl = process.env.TURSO_DATABASE_URL;
const databaseToken = process.env.TURSO_AUTH_TOKEN;
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS || 'https://jmsjunior87.github.io,http://localhost:5173,http://127.0.0.1:8080')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean),
);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(null, false);
  },
}));
app.use(express.json({ limit: '64kb' }));

const getPipelineUrl = () => {
  if (!databaseUrl) throw new Error('TURSO_DATABASE_URL não configurada');
  const httpsUrl = databaseUrl.replace(/^libsql:\/\//i, 'https://').replace(/^turso:\/\//i, 'https://');
  return `${httpsUrl.replace(/\/$/, '')}/v2/pipeline`;
};

const toTursoArg = value => ({
  type: value === null ? 'null' : 'text',
  ...(value === null ? {} : { value: String(value) }),
});

const executeTurso = async statements => {
  if (!databaseToken) throw new Error('TURSO_AUTH_TOKEN não configurado');
  const response = await fetch(getPipelineUrl(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${databaseToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        ...statements.map(({ sql, args = [] }) => ({
          type: 'execute',
          stmt: { sql, args: args.map(toTursoArg) },
        })),
        { type: 'close' },
      ],
    }),
  });
  if (!response.ok) throw new Error(`Turso respondeu HTTP ${response.status}`);
  const payload = await response.json();
  const failure = payload.results?.find(result => result.type === 'error');
  if (failure) throw new Error('Consulta ao Turso falhou');
  return payload.results ?? [];
};

const unwrapCell = cell => cell && typeof cell === 'object' && 'value' in cell ? cell.value : null;

app.get('/api/profiles', async (_request, response) => {
  try {
    const [result] = await executeTurso([
      { sql: 'SELECT id, name, avatar FROM profiles ORDER BY rowid' },
    ]);
    const rows = result?.response?.result?.rows ?? [];
    response.json(rows.map(row => ({
      id: String(unwrapCell(row[0]) ?? ''),
      name: String(unwrapCell(row[1]) ?? ''),
      avatar: String(unwrapCell(row[2]) ?? ''),
    })));
  } catch (error) {
    console.error('Could not load shared profiles:', error instanceof Error ? error.message : 'unknown error');
    response.status(503).json({ error: 'Não foi possível carregar os perfis compartilhados.' });
  }
});

app.put('/api/profiles', async (request, response) => {
  const input = request.body?.profiles;
  if (!Array.isArray(input) || input.length > 100) {
    response.status(400).json({ error: 'Lista de perfis inválida.' });
    return;
  }

  const profiles = input.map(profile => ({
    id: typeof profile?.id === 'string' ? profile.id.trim() : '',
    name: typeof profile?.name === 'string' ? profile.name.trim() : '',
    avatar: typeof profile?.avatar === 'string' ? profile.avatar.trim() : '',
  }));
  if (profiles.some(profile => !profile.id || !profile.name || !profile.avatar || profile.id.length > 100 || profile.name.length > 80 || profile.avatar.length > 2048)) {
    response.status(400).json({ error: 'Os perfis têm campos inválidos ou longos demais.' });
    return;
  }

  try {
    const statements = profiles.map(profile => ({
      sql: 'INSERT INTO profiles (id, name, avatar) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, avatar = excluded.avatar',
      args: [profile.id, profile.name, profile.avatar],
    }));
    if (profiles.length) {
      statements.push({
        sql: `DELETE FROM profiles WHERE id NOT IN (${profiles.map(() => '?').join(', ')})`,
        args: profiles.map(profile => profile.id),
      });
    } else {
      statements.push({ sql: 'DELETE FROM profiles' });
    }
    await executeTurso(statements);
    response.json({ profiles });
  } catch (error) {
    console.error('Could not save shared profiles:', error instanceof Error ? error.message : 'unknown error');
    response.status(503).json({ error: 'Não foi possível salvar os perfis compartilhados.' });
  }
});

app.get('/healthz', (_request, response) => response.json({ ok: true }));

app.listen(port, '0.0.0.0', () => {
  console.log(`Profile API listening on port ${port}`);
});
