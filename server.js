import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const app = express();
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '127.0.0.1';
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const distDirectory = path.join(currentDirectory, 'dist');
const indexPath = path.join(distDirectory, 'index.html');

app.get('/', (_request, response) => {
  response.redirect('/streamflex/');
});

app.use('/streamflex', express.static(distDirectory));

app.use('/streamflex', (_request, response, next) => {
  if (!fs.existsSync(indexPath)) {
    next(new Error('A versão de produção não foi construída. Execute npm run build.'));
    return;
  }
  response.sendFile(indexPath);
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).send(error instanceof Error ? error.message : 'Erro interno');
});

app.listen(PORT, HOST, () => {
  console.log(`Local StreamFlow: http://${HOST}:${PORT}/streamflex/`);
});
