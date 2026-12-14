import { useState } from 'react';
import { useStore } from '../context/FirebaseStoreContext';
import { notify } from '../utils/notify';
import { Trash2, Loader2 } from '../components/Icons';

export default function MessagesAdmin() {
  const { db, deleteMessage } = useStore();
  const messages = db.messages || [];
  const [deletingId, setDeletingId] = useState(null);

  async function removeMessage(id) {
    if (!confirm('Delete this message?')) return;

    setDeletingId(id);
    const result = await deleteMessage(id);
    if (result.ok) {
      notify('Message deleted.', 'success');
    } else {
      notify(result.message || 'Failed to delete message.', 'error');
    }
    setDeletingId(null);
  }

  return (
    <div className="admin-content">
      <div className="admin-page-title">
        <div>
          <h1>Contact Messages</h1>
          <p>Messages submitted through the customer contact form.</p>
        </div>
        <span className="admin-count">{messages.length} MESSAGES</span>
      </div>
      <section className="admin-panel table-panel">
        <div className="panel-heading">
          <h2>Customer enquiries</h2>
        </div>
        {messages.length ? (
          <div className="admin-message-list">
            {messages.map(message => (
              <article className="admin-message" key={message.id}>
                <div className="admin-message-head">
                  <div>
                    <b>{message.subject}</b>
                    <small>
                      {message.name} · {message.email}
                    </small>
                  </div>
                  <button
                    className="table-action danger"
                    onClick={() => removeMessage(message.id)}
                    disabled={deletingId === message.id}
                  >
                    {deletingId === message.id && <Loader2 size={14} className="spin" />}
                    {deletingId !== message.id && 'Delete'}
                  </button>
                </div>
                <p>{message.message}</p>
                <small>{new Date(message.date).toLocaleString()}</small>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">No customer messages have been received yet.</div>
        )}
      </section>
    </div>
  );
}