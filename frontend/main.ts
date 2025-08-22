// Main entry point for ABFI frontend
import './app';

// Set up global error handling
window.onerror = (message, source, lineno, colno, error) => {
  console.error('Global error:', { message, source, lineno, colno, error });
  return false;
};

// Ensure ArcGIS CSS is loaded
const arcgisCSS = document.createElement('link');
arcgisCSS.rel = 'stylesheet';
arcgisCSS.href = 'https://js.arcgis.com/4.28/esri/themes/light/main.css';
document.head.appendChild(arcgisCSS);

console.log('ABFI frontend starting...');