import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import { DocsPage } from './DocsPage';

const root = document.getElementById('root');

if (root) {
  createRoot(root).render(<DocsPage />);
}
