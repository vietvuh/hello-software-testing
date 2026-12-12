import { start } from '@/app/bootstrap';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element #root not found');
}
void start(container);
