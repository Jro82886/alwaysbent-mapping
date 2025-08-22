import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { ThemeProvider } from './components/theme-provider'
import { GlobalErrorBoundary } from './components/GlobalErrorBoundary'
import { AuthProvider } from './contexts/AuthContext'
import MyStatsig from './components/MyStatsig'

createRoot(document.getElementById("root")!).render(
  <GlobalErrorBoundary>
    <MyStatsig>
      <ThemeProvider defaultTheme="dark" storageKey="fishing-app-theme">
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </MyStatsig>
  </GlobalErrorBoundary>
);
