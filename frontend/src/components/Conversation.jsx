
import { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'

export default function Conversation({
  messages,
  request,
  onRequestChange,
  onSubmit,
  onNewConversation,
  hasProfile,
  hasSession,
  isBusy,
  isGenerating,
  error,
  backendStatus,
  onCheckHealth,
}) {
  const endRef = useRef(null)

  const characterCount = request.length
  const estimatedTokens = Math.ceil(characterCount / 4)

  // Keep the newest message visible as the conversation grows.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages, isGenerating])

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <section className="panel conversation-panel">
      <div className="conversation-header">
        <h2>Concert Recommendations</h2>

        <button
          type="button"
          className="secondary-button"
          onClick={onNewConversation}
          disabled={isBusy || (!hasSession && messages.length === 0)}
        >
          New Conversation
        </button>
      </div>

      <div className="backend-status-row">
        <span className={`backend-status ${backendStatus}`}>
          {backendStatus === 'online'
            ? 'Backend connected'
            : backendStatus === 'offline'
              ? 'Backend unavailable'
              : 'Checking backend connection...'}
        </span>

        <button
          type="button"
          className="secondary-button"
          onClick={onCheckHealth}
          disabled={isBusy || backendStatus === 'checking'}
        >
          Check Connection
        </button>
      </div>

      <div className="message-list" aria-live="polite">
        {messages.length === 0 && (
          <div className="empty-conversation">
            <h3>Find your next concert</h3>

            <p className="muted">
              {hasProfile
                ? 'Ask for concert recommendations based on your saved music profile.'
                : 'Save your music profile before requesting recommendations.'}
            </p>

            <p className="muted">
              Example: Find upcoming concerts this month that match
              my musical interests and budget.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <article
            key={message.id}
            className={`message ${message.role}`}
          >
            <div className="message-label">
              {message.role === 'user' ? 'You' : 'Concert Assistant'}
            </div>

            <div className="message-content">
                {message.role === 'assistant' ? (
                    <ReactMarkdown
                        skipHtml
                        components={{
                            a: ({ href, children }) => (
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {children}
                            </a>
                            ),
                        }}
                        >
                        {message.content}
                        </ReactMarkdown>
                ) : (
                 message.content
                )}
            </div>

            {message.role === 'assistant' &&
              message.searchCalls !== undefined && (
                <div className="message-metadata">
                  Search requests: {message.searchCalls}
                  {' | '}
                  Detail requests: {message.detailCalls}
                </div>
              )}
          </article>
        ))}

        {isGenerating && (
          <div className="loading-message" role="status">
            Generating personalized recommendations...
          </div>
        )}

        <div ref={endRef} />
      </div>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      <form className="request-form" onSubmit={handleSubmit}>
        <label htmlFor="concert-request">Your request</label>

        <textarea
          id="concert-request"
          value={request}
          onChange={(event) => onRequestChange(event.target.value)}
          placeholder="Find upcoming concerts this month..."
          maxLength={5000}
          rows={4}
          disabled={!hasProfile || isBusy}
          required
        />

        <div className="request-counts">
          <span>{characterCount} / 5000 characters</span>
          <span>~{estimatedTokens} estimated tokens</span>
        </div>

        <button
          type="submit"
          className="primary-button"
          disabled={
            !hasProfile ||
            isBusy ||
            backendStatus !== 'online' ||
            !request.trim()
          }
        >
          {isGenerating ? 'Generating...' : 'Send Request'}
        </button>
      </form>

      <p className="disclaimer">
         AI-generated recommendations may contain inaccuracies.
         Ticket prices and availability may change. Exact travel
         distances are not verified. Confirm event details with
         the venue or ticket provider before purchasing.
      </p>
    </section>
  )
}
