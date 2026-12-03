import type { CodeLanguage } from './types'

export type ProjectFile = {
  path: string
  content: string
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
  return /\.(?:[cm]?[jt]sx?|py|java|sql|html?|css|json|md|ya?ml|toml|xml|properties|txt)$/i.test(path) ||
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
