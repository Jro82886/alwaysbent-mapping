#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔄 Migrating Vite React app to Next.js structure...');

// Create Next.js app directory structure
const dirs = [
  'app',
  'app/api',
  'app/components',
  'app/lib',
  'app/globals.css'
];

dirs.forEach(dir => {
  const dirPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(dirPath) && !dir.includes('.css')) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

// Create app/layout.tsx
const layoutContent = `import './globals.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Fishing Intelligence App',
  description: 'Professional fishing intelligence and analytics platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}`;

fs.writeFileSync(path.join(process.cwd(), 'app/layout.tsx'), layoutContent);

// Create app/page.tsx
const pageContent = `import { CompleteFishingApp } from '../src/components/CompleteFishingApp'

export default function Home() {
  return <CompleteFishingApp />
}`;

fs.writeFileSync(path.join(process.cwd(), 'app/page.tsx'), pageContent);

// Copy globals.css
const srcCss = path.join(process.cwd(), 'src/index.css');
const appCss = path.join(process.cwd(), 'app/globals.css');

if (fs.existsSync(srcCss)) {
  fs.copyFileSync(srcCss, appCss);
  console.log('✅ Copied CSS to app/globals.css');
}

console.log('🎉 Migration to Next.js structure complete!');
console.log('You can now run "npm run next:dev" to start with Next.js');