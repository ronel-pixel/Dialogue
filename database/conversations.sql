-- =============================================================================
-- Dialogue — MySQL schema for conversations and messages
-- =============================================================================
-- Standalone file. Not connected to the frontend.
-- Move this file to the backend project when the API is ready.
--
-- Requirements:
--   • Each conversation has a unique identifier
--   • Messages are numbered in send order within a conversation
--   • Each message is marked as human or assistant (chat)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS dialogue
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dialogue;

-- ---------------------------------------------------------------------------
-- conversations
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS conversations (
  id            CHAR(36)     NOT NULL COMMENT 'Unique conversation identifier (UUID)',
  title         VARCHAR(255) NULL     COMMENT 'Optional display title',
  created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

  PRIMARY KEY (id),
  KEY idx_conversations_updated_at (updated_at DESC)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Chat conversations';

-- ---------------------------------------------------------------------------
-- messages
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS messages (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  conversation_id   CHAR(36)        NOT NULL COMMENT 'Parent conversation',
  sequence_number   INT UNSIGNED    NOT NULL COMMENT 'Order of messages in the conversation (1, 2, 3, ...)',
  author            ENUM('human', 'assistant') NOT NULL COMMENT 'human = user, assistant = chat/AI',
  content           TEXT            NOT NULL,
  sent_at           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  PRIMARY KEY (id),
  UNIQUE KEY uq_messages_conversation_sequence (conversation_id, sequence_number),
  KEY idx_messages_conversation_sent_at (conversation_id, sent_at),
  CONSTRAINT fk_messages_conversation
    FOREIGN KEY (conversation_id)
    REFERENCES conversations (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT chk_messages_sequence_positive
    CHECK (sequence_number >= 1)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Ordered messages inside a conversation';

-- ---------------------------------------------------------------------------
-- Helper view — messages with conversation metadata
-- ---------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_conversation_messages AS
SELECT
  c.id              AS conversation_id,
  c.title           AS conversation_title,
  m.sequence_number,
  m.author,
  m.content,
  m.sent_at,
  m.id              AS message_id
FROM conversations c
INNER JOIN messages m ON m.conversation_id = c.id
ORDER BY c.id, m.sequence_number;

-- ---------------------------------------------------------------------------
-- Example inserts (optional — remove or comment out in production)
-- ---------------------------------------------------------------------------
/*
SET @conversation_id = '550e8400-e29b-41d4-a716-446655440000';

INSERT INTO conversations (id, title)
VALUES (@conversation_id, 'Hello');

INSERT INTO messages (conversation_id, sequence_number, author, content, sent_at) VALUES
  (@conversation_id, 1, 'assistant', 'Hello.', '2026-05-31 10:00:00.000'),
  (@conversation_id, 2, 'human',     'Hi, how are you?', '2026-05-31 10:00:05.000'),
  (@conversation_id, 3, 'assistant', 'Yes. I understand what you mean.', '2026-05-31 10:00:07.500');
*/

-- ---------------------------------------------------------------------------
-- Notes for backend integration
-- ---------------------------------------------------------------------------
-- 1. Generate conversation id with UUID v4 before the first insert.
-- 2. sequence_number = MAX(sequence_number) + 1 for the conversation,
--    or count existing rows + 1 inside a transaction.
-- 3. author values:
--      human     → message written by the user
--      assistant → message written by the chat / AI
-- 4. Frontend ChatRole mapping (for future API):
--      user      → human
--      assistant → assistant

CREATE TABLE IF NOT EXISTS demo_conversation_owners (
  conversation_id CHAR(36) NOT NULL,
  owner_hash VARCHAR(64) NOT NULL,
  PRIMARY KEY (conversation_id),
  KEY idx_demo_conversation_owner (owner_hash),
  CONSTRAINT fk_demo_conversation_owner FOREIGN KEY (conversation_id)
    REFERENCES conversations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
