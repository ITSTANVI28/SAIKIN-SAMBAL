import { createApp } from './app.js';

const port = Number.parseInt(process.env.PORT ?? '8787', 10) || 8787;
const app = createApp();

app.listen(port, () => {
  console.log(`Sainik Sambal API server listening on http://localhost:${port}`);
});
