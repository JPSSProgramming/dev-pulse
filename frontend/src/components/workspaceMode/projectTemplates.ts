import type { CodeLanguage } from './types'

export type ProjectFile = {
  path: string
  content: string
}

export function createReactStarterProject(): ProjectFile[] {
  return [
    { path: 'src/app/App.tsx', content: `import { Header } from '../components/Header'\nimport { Sidebar } from '../components/Sidebar'\nimport { Button } from '../components/Button'\nimport './App.css'\n\nexport function App() {\n  return (\n    <div className="app-shell">\n      <Header />\n      <Sidebar />\n      <main className="app-content">\n        <p className="eyebrow">A local-first workspace</p>\n        <h1>Build something thoughtful.</h1>\n        <p>Edit this project in DevPulse Mini IDE. Changes stay in your browser.</p>\n        <Button onClick={() => console.log('Hello from DevPulse!')}>Explore the demo</Button>\n      </main>\n    </div>\n  )\n}\n` },
    { path: 'src/app/App.css', content: `.app-shell { min-height: 100vh; color: #e8eaf0; background: #111318; }\n.app-content { max-width: 760px; margin: 0 auto; padding: 5rem 2rem; }\n.eyebrow { color: #fb923c; font-size: .75rem; letter-spacing: .12em; text-transform: uppercase; }\nh1 { margin: .5rem 0 1rem; font-size: clamp(2rem, 5vw, 4rem); }\n` },
    { path: 'src/components/Header.tsx', content: `export function Header() {\n  return <header className="site-header"><strong>Northstar</strong><span>Project overview</span></header>\n}\n` },
    { path: 'src/components/Sidebar.tsx', content: `const links = ['Overview', 'Activity', 'Settings']\n\nexport function Sidebar() {\n  return <nav aria-label="Main navigation">{links.map((link) => <a href="#" key={link}>{link}</a>)}</nav>\n}\n` },
    { path: 'src/components/Button.tsx', content: `type ButtonProps = {\n  children: React.ReactNode\n  onClick?: () => void\n}\n\nexport function Button({ children, onClick }: ButtonProps) {\n  return <button className="primary-button" onClick={onClick}>{children}</button>\n}\n` },
    { path: 'src/hooks/useTheme.ts', content: `import { useState } from 'react'\n\ntype Theme = 'dark' | 'light'\n\nexport function useTheme() {\n  const [theme, setTheme] = useState<Theme>('dark')\n  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark')\n  return { theme, toggleTheme }\n}\n` },
    { path: 'src/utils/helpers.ts', content: `export function formatDate(date: Date) {\n  return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date)\n}\n\nexport function clamp(value: number, min: number, max: number) {\n  return Math.min(max, Math.max(min, value))\n}\n` },
    { path: 'src/types/index.ts', content: `export type ProjectStatus = 'active' | 'archived'\n\nexport type ProjectSummary = {\n  id: string\n  name: string\n  status: ProjectStatus\n  updatedAt: Date\n}\n` },
    { path: 'src/main.tsx', content: `import { StrictMode } from 'react'\nimport { createRoot } from 'react-dom/client'\nimport { App } from './app/App'\n\ncreateRoot(document.getElementById('root')!).render(\n  <StrictMode><App /></StrictMode>,\n)\n` },
    { path: 'public/logo.svg', content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#f97316"/><path d="M14 24h20M24 14v20" stroke="white" stroke-width="4" stroke-linecap="round"/></svg>\n` },
    { path: 'package.json', content: `${JSON.stringify({ name: 'northstar-demo', private: true, version: '0.1.0', type: 'module', scripts: { dev: 'vite', build: 'tsc -b && vite build' }, dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' }, devDependencies: { typescript: '^5.0.0', vite: '^6.0.0' } }, null, 2)}\n` },
    { path: 'tsconfig.json', content: `${JSON.stringify({ compilerOptions: { target: 'ES2022', useDefineForClassFields: true, module: 'ESNext', strict: true, jsx: 'react-jsx', moduleResolution: 'bundler', noEmit: true }, include: ['src'] }, null, 2)}\n` },
    { path: 'vite.config.ts', content: `import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({ plugins: [react()] })\n` },
    { path: 'index.html', content: `<!doctype html>\n<html lang="en">\n  <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Northstar</title></head>\n  <body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body>\n</html>\n` },
    { path: 'README.md', content: `# Northstar\n\nA small React + TypeScript project for exploring DevPulse Mini IDE.\n\nAll editing and demo operations happen locally in your browser. Run and build actions are simulations; this workspace does not execute project code.\n` },
    { path: '.gitignore', content: `node_modules/\ndist/\n.env\n` },
  ]
}

const sourceFileByLanguage: Record<CodeLanguage, { path: string; content: string }> = {
  javascript: {
    path: 'src/main.js',
    content: `import { greet } from './utils.js'\n\nconsole.log(greet('DevPulse'))\n`,
  },
  typescript: {
    path: 'src/main.ts',
    content: `import { greet } from './utils'\n\nconsole.log(greet('DevPulse'))\n`,
  },
  python: {
    path: 'src/main.py',
    content: `def greet(name: str) -> str:\n    return f'Hello, {name}!'\n\nprint(greet('DevPulse'))\n`,
  },
  java: {
    path: 'src/Main.java',
    content: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, DevPulse!");\n    }\n}\n`,
  },
  sql: {
    path: 'src/query.sql',
    content: `SELECT id, name\nFROM users\nWHERE active = true;\n`,
  },
  html: {
    path: 'src/index.html',
    content: `<!doctype html>\n<html lang="en">\n  <head><meta charset="UTF-8"><title>DevPulse demo</title></head>\n  <body><main id="app">Hello, DevPulse!</main></body>\n</html>\n`,
  },
  css: {
    path: 'src/styles.css',
    content: `:root {\n  color-scheme: light dark;\n  font-family: system-ui, sans-serif;\n}\n`,
  },
}

export function createStarterProject(language: CodeLanguage): ProjectFile[] {
  const source = sourceFileByLanguage[language]
  const files: ProjectFile[] = [
    { path: 'README.md', content: '# DevPulse sandbox\n\nA small local project for exploring code. Nothing is executed.' },
    { path: '.gitignore', content: 'node_modules/\ndist/\n.env\n' },
    { path: '.env.example', content: 'API_BASE_URL=\n' },
  ]
  if (language === 'javascript' || language === 'typescript') {
    files.push({
      path: 'package.json',
      content: JSON.stringify({ name: 'devpulse-sandbox', private: true, scripts: { check: 'echo "Local demo only"' } }, null, 2),
    })
    files.push({
      path: language === 'typescript' ? 'tsconfig.json' : 'jsconfig.json',
      content: JSON.stringify({ compilerOptions: { strict: true, target: 'ES2022', module: 'ESNext' }, include: ['src'] }, null, 2),
    })
  } else if (language === 'python') {
    files.push({ path: 'pyproject.toml', content: '[project]\nname = "devpulse-sandbox"\nversion = "0.1.0"\nrequires-python = ">=3.10"\n' })
  } else if (language === 'java') {
    files.push({
      path: 'pom.xml',
      content: '<project>\n  <modelVersion>4.0.0</modelVersion>\n  <groupId>local.demo</groupId>\n  <artifactId>devpulse-sandbox</artifactId>\n  <version>0.1.0</version>\n</project>\n',
    })
  }
  files.push(source)
  if (language === 'javascript' || language === 'typescript') {
    files.push({
      path: language === 'typescript' ? 'src/utils.ts' : 'src/utils.js',
      content: language === 'typescript'
        ? `export function greet(name: string) {\n  return \`Hello, \${name}!\`\n}\n`
        : `export function greet(name) {\n  return \`Hello, \${name}!\`\n}\n`,
    })
  }
  return files
}

export function getSourceFilePath(language: CodeLanguage) {
  return sourceFileByLanguage[language].path
}

export function isSupportedProjectFile(path: string) {
  return /\.(?:[cm]?[jt]sx?|py|java|sql|html?|css|scss|json|md|ya?ml|toml|xml|svg|properties|txt|sh|bash)$/i.test(path) ||
    /(?:^|\/)\.(?:env(?:\..+)?|gitignore|npmrc)$/.test(path)
}

export function getLanguageFromPath(path: string): CodeLanguage | undefined {
  const extension = path.split('.').at(-1)?.toLowerCase()
  const extensions: Record<string, CodeLanguage> = {
    js: 'javascript', cjs: 'javascript', mjs: 'javascript', jsx: 'javascript',
    ts: 'typescript', cts: 'typescript', mts: 'typescript', tsx: 'typescript',
    py: 'python', java: 'java', sql: 'sql', html: 'html', htm: 'html', css: 'css',
  }
  return extension ? extensions[extension] : undefined
}
