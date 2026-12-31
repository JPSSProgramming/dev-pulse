import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from '../../translation/TranslationProvider'

export type IdeCommand = { label: string; shortcut?: string; run: () => void }
type Props = { open: boolean; commands: IdeCommand[]; onClose: () => void }

export default function MiniIdeCommandPalette({ open, commands, onClose }: Props) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const filtered = commands.filter((command) => command.label.toLowerCase().includes(query.toLowerCase()))
  const activeIndex = Math.min(selected, Math.max(filtered.length - 1, 0))

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus())
  }, [open])
  const execute = (index = activeIndex) => {
    const command = filtered[index]
    if (!command) return
    onClose()
    command.run()
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setSelected((value) => Math.min(value + 1, filtered.length - 1)) }
    if (event.key === 'ArrowUp') { event.preventDefault(); setSelected((value) => Math.max(value - 1, 0)) }
    if (event.key === 'Enter') { event.preventDefault(); execute() }
    if (event.key === 'Escape') onClose()
  }
  if (!open) return null

  return (
    <div className="mini-ide-modal-scrim" onMouseDown={onClose}>
      <div className="mini-ide-command-palette" onMouseDown={(event) => event.stopPropagation()}>
        <div className="mini-ide-palette-input"><span>›</span><input aria-label={t('workspace.ide.searchCommands')} onChange={(event) => setQuery(event.target.value)} onKeyDown={onKeyDown} placeholder={t('workspace.ide.commandPlaceholder')} ref={inputRef} value={query} /></div>
        <div className="mini-ide-command-list">
          {filtered.map((command, index) => (
            <button className={index === activeIndex ? 'selected' : ''} key={command.label} onClick={() => execute(index)} onMouseEnter={() => setSelected(index)} type="button">
              <span>{command.label}</span>{command.shortcut && <kbd>{command.shortcut}</kbd>}
            </button>
          ))}
          {!filtered.length && <div className="mini-ide-muted mini-ide-panel-empty">{t('workspace.ide.noCommands')}</div>}
        </div>
      </div>
    </div>
  )
}
