import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// import RAGChatbot from './RAGChatbot.jsx';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
