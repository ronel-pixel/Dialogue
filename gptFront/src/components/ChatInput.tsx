import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import './ChatInput.css'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled: boolean
  onFocusChange: (focused: boolean) => void
  onDraftChange: (value: string) => void
}

export function ChatInput({
  onSend,
  disabled,
  onFocusChange,
  onDraftChange,
}: ChatInputProps) {
  const [value, setValue] = useState('')
  const fieldRef = useRef<HTMLTextAreaElement>(null)

  const submit = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return

    onSend(trimmed)
    setValue('')
    onDraftChange('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  const handleChange = (nextValue: string) => {
    setValue(nextValue)
    onDraftChange(nextValue)
  }

  useEffect(() => {
    const field = fieldRef.current
    if (!field) return

    if (!field.value) {
      field.style.height = '1em'
      return
    }

    field.style.height = '0'
    field.style.height = `${field.scrollHeight}px`
  }, [value])

  const hasText = value.trim().length > 0

  return (
    <form
      className={[
        'utter',
        hasText ? 'utter--filled' : '',
        disabled ? 'utter--disabled' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onSubmit={handleSubmit}
    >
      <div className="utter__track">
        <textarea
          ref={fieldRef}
          className="utter__field"
          value={value}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => onFocusChange(true)}
          onBlur={() => onFocusChange(false)}
          placeholder="Write something..."
          rows={1}
          disabled={disabled}
          aria-label="Message"
        />
      </div>
      <button
        type="submit"
        className="utter__send"
        disabled={disabled || !hasText}
        aria-label="Send"
      >
        <span className="utter__send-glyph" aria-hidden="true">
          <span className="utter__send-symbol">∃</span>
          <span className="utter__send-code">01000101</span>
        </span>
      </button>
    </form>
  )
}
