interface NewConversationButtonProps {
  onClick: () => void
  disabled?: boolean
}

export function NewConversationButton({ onClick, disabled = false }: NewConversationButtonProps) {
  return (
    <button
      type="button"
      className="dialogue__new"
      onClick={onClick}
      disabled={disabled}
      aria-label="Start new conversation"
    >
      <span className="dialogue__new-icon" aria-hidden="true">
        +
      </span>
      New chat
    </button>
  )
}
