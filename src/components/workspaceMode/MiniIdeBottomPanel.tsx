import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Box } from '@mui/material'
import type { IdeDiagnostic } from './miniIdeTypes'
import { dynamicStyles } from '../../styles/components/dynamicStyles'
import { useTranslation } from '../../translation/TranslationProvider'

export type TerminalLine = { prompt?: string; text: string; tone?: 'error' | 'success' | 'muted' }
export type BottomTab = 'Terminal' | 'Problems' | 'Output' | 'Debug Console' | 'Ports'

type Props = {
  activeTab: BottomTab
  onTabChange: (tab: BottomTab) => void
  onClose: () => void
  terminalLines: TerminalLine[]
  terminalHistory: string[]
  onCommand: (command: string) => void
  diagnostics: IdeDiagnostic[]
  output: TerminalLine[]
  debugLines: TerminalLine[]
  onNavigate: (file: string, line: number) => void
  terminalFontSize: number
  panelHeight: number
}

const tabs: BottomTab[] = ['Terminal', 'Problems', 'Output', 'Debug Console', 'Ports']
const tabTranslationKeys: Record<BottomTab, string> = {
  Terminal: 'workspace.ide.terminal',
  Problems: 'workspace.ide.problems',
  Output: 'workspace.ide.output',
  'Debug Console': 'workspace.ide.debugConsole',
  Ports: 'workspace.ide.ports',
}
const tabId = (tab: BottomTab) => `mini-ide-bottom-tab-${tab.toLowerCase().replace(/\s/g, '-')}`

export default function MiniIdeBottomPanel({
  activeTab, onTabChange, onClose, terminalLines, terminalHistory, onCommand, diagnostics, output, debugLines, onNavigate, terminalFontSize, panelHeight,
}: Props) {
  const { t } = useTranslation()
  const [command, setCommand] = useState('')
  const [historyIndex, setHistoryIndex] = useState(-1)
  const terminalEnd = useRef<HTMLDivElement>(null)

  useEffect(() => terminalEnd.current?.scrollIntoView({ block: 'end' }), [terminalLines, activeTab])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!command.trim()) return
    onCommand(command)
    setCommand('')
    setHistoryIndex(-1)
  }
  const historyKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      const index = Math.min(historyIndex + 1, terminalHistory.length - 1)
      setHistoryIndex(index)
      setCommand(terminalHistory[terminalHistory.length - index - 1] ?? '')
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      const index = Math.max(historyIndex - 1, -1)
      setHistoryIndex(index)
      setCommand(index < 0 ? '' : terminalHistory[terminalHistory.length - index - 1] ?? '')
    }
  }

  return (
    <Box component="section" className="mini-ide-bottom" sx={dynamicStyles.height(panelHeight)}>
      <div className="mini-ide-bottom-tabs">
        <div aria-label={t('workspace.ide.bottomPanelTabs')} className="mini-ide-bottom-tab-list" role="tablist">
          {tabs.map((tab) => (
            <button aria-controls="mini-ide-bottom-panel" aria-selected={activeTab === tab} className={activeTab === tab ? 'selected' : ''} id={tabId(tab)} key={tab} onClick={() => onTabChange(tab)} role="tab" type="button">
              {t(tabTranslationKeys[tab])}{tab === 'Problems' && diagnostics.length > 0 && <span className="mini-ide-count">{diagnostics.length}</span>}
            </button>
          ))}
        </div>
        <button aria-label={t('workspace.ide.closeBottomPanel')} className="mini-ide-close-button" onClick={onClose} type="button">×</button>
      </div>
      <div aria-labelledby={tabId(activeTab)} className="mini-ide-bottom-content" id="mini-ide-bottom-panel" role="tabpanel">
        {activeTab === 'Terminal' && (
          <Box className="mini-ide-terminal" sx={dynamicStyles.fontSize(terminalFontSize)}>
            {terminalLines.map((line, index) => (
              <div className={`mini-ide-terminal-line ${line.tone ?? ''}`} key={`${index}-${line.text}`}>
                {line.prompt && <span className="mini-ide-terminal-prompt">{line.prompt}</span>}
                <span>{line.text}</span>
              </div>
            ))}
            <form className="mini-ide-terminal-form" onSubmit={submit}>
              <span className="mini-ide-terminal-prompt">~/northstar $</span>
              <input aria-label={t('workspace.ide.terminalCommand')} autoComplete="off" onChange={(event) => setCommand(event.target.value)} onKeyDown={historyKey} spellCheck={false} value={command} />
            </form>
            <div ref={terminalEnd} />
          </Box>
        )}
        {activeTab === 'Problems' && (
          <div className="mini-ide-problems-list">
            <div className="mini-ide-problem-head"><span>{t('workspace.ide.severity')}</span><span>{t('workspace.ide.message')}</span><span>{t('workspace.ide.file')}</span><span>{t('workspace.ide.line')}</span></div>
            {diagnostics.map((diagnostic, index) => (
              <button className="mini-ide-problem-row" key={`${diagnostic.file}-${diagnostic.line}-${index}`} onClick={() => onNavigate(diagnostic.file, diagnostic.line)} type="button">
                <span className={diagnostic.severity}>{diagnostic.severity === 'error' ? `● ${t('workspace.ide.error')}` : `▲ ${t('workspace.ide.warning')}`}</span>
                <span>{diagnostic.message}</span><span>{diagnostic.file}</span><span>{diagnostic.line}:{diagnostic.column}</span>
              </button>
            ))}
            {!diagnostics.length && <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.noProblems')}</div>}
          </div>
        )}
        {activeTab === 'Output' && <LogLines lines={output} empty={t('workspace.ide.buildOutput')} />}
        {activeTab === 'Debug Console' && <LogLines lines={debugLines} empty={t('workspace.ide.debugOutput')} />}
        {activeTab === 'Ports' && (
          <div className="mini-ide-ports">
            <div className="mini-ide-port-row"><span className="mini-ide-port-dot" /><strong>5173</strong><span>{t('workspace.ide.viteServer')}</span><span className="mini-ide-muted">{t('workspace.ide.demoNotRunning')}</span></div>
            <div className="mini-ide-port-row"><span className="mini-ide-port-dot inactive" /><strong>3000</strong><span>{t('workspace.ide.previewServer')}</span><span className="mini-ide-muted">{t('workspace.ide.stopped')}</span></div>
            <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.portsNotice')}</div>
          </div>
        )}
      </div>
    </Box>
  )
}

function LogLines({ lines, empty }: { lines: TerminalLine[]; empty: string }) {
  return (
    <div className="mini-ide-log-list">
      {lines.map((line, index) => <div className={`mini-ide-log-line ${line.tone ?? ''}`} key={`${index}-${line.text}`}>{line.text}</div>)}
      {!lines.length && <div className="mini-ide-muted mini-ide-panel-empty">{empty}</div>}
    </div>
  )
}
