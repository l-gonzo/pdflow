import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import PDFMerger from './components/PDFMerger/PDFMerger';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <PDFMerger />
  </React.StrictMode>
);

