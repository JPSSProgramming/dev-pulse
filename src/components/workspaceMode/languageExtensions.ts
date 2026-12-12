import type { Extension } from '@codemirror/state'

export async function loadLanguageExtension(path: string): Promise<Extension> {
  const extension = path.split('.').at(-1)?.toLowerCase()

  switch (extension) {
    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx':
    case 'mjs':
    case 'cjs': {
      const { javascript } = await import('@codemirror/lang-javascript')
      return javascript({ jsx: ['jsx', 'tsx'].includes(extension), typescript: ['ts', 'tsx'].includes(extension) })
    }
    case 'py': return (await import('@codemirror/lang-python')).python()
    case 'java': return (await import('@codemirror/lang-java')).java()
    case 'sql': return (await import('@codemirror/lang-sql')).sql()
    case 'html':
    case 'htm': return (await import('@codemirror/lang-html')).html()
    case 'css':
    case 'scss': return (await import('@codemirror/lang-css')).css()
    case 'json': return (await import('@codemirror/lang-json')).json()
    case 'md':
    case 'markdown': return (await import('@codemirror/lang-markdown')).markdown()
    case 'xml': return (await import('@codemirror/lang-xml')).xml()
    case 'yaml':
    case 'yml': return (await import('@codemirror/lang-yaml')).yaml()
    case 'sh':
    case 'bash': {
      const [{ StreamLanguage }, { shell }] = await Promise.all([
        import('@codemirror/language'),
        import('@codemirror/legacy-modes/mode/shell'),
      ])
      return StreamLanguage.define(shell)
    }
    default: return []
  }
}
