#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Next.js for the fishing application...');

// Update package.json with Next.js scripts and dependencies
const packageJsonPath = path.join(process.cwd(), 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

// Add Next.js scripts
packageJson.scripts = {
  ...packageJson.scripts,
  'next:dev': 'next dev',
  'next:build': 'next build',
  'next:start': 'next start',
  'next:lint': 'next lint',
  'migrate:nextjs': 'node scripts/migrate-to-nextjs.js'
};

// Add Next.js dependencies
const nextDependencies = {
  'next': '^14.0.0',
  'next-auth': '^4.24.0',
  '@next/font': '^14.0.0'
};

packageJson.dependencies = {
  ...packageJson.dependencies,
  ...nextDependencies
};

// Write updated package.json
fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));

console.log('✅ Updated package.json with Next.js scripts and dependencies');
console.log('📦 Installing Next.js dependencies...');

try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Next.js dependencies installed successfully');
} catch (error) {
  console.error('❌ Failed to install dependencies:', error.message);
}

console.log('🎉 Next.js setup complete!');
console.log('Run "npm run next:dev" to start the Next.js development server');