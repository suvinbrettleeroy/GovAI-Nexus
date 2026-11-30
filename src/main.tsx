import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ThemeProvider } from './components/ui/theme-provider';
import { CustomCursor } from './components/ui/cursor';
import { TooltipProvider } from './components/ui/misc';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <TooltipProvider delayDuration={200}>
      <CustomCursor />
      <App />
    </TooltipProvider>
  </ThemeProvider>
);
