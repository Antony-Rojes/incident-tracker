const NEXT_STATUS = {
  Open: 'Investigating',
  Investigating: 'Mitigated',
  Mitigated: 'Resolved',
  Resolved: 'Open',
};

export default function IncidentCard({
  incident,
  onSelect,
  onStatusChange,
  onDelete,
  selected,
}) {
  const createdLabel = new Date(incident.createdAt).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article
      className={`incident-row ${selected ? 'incident-row-selected' : ''}`}
      onClick={() => onSelect(incident)}
    >
      <div className="incident-main">
        <div className="incident-meta">
          <span className="mono">{incident.incidentCode}</span>
          <span>·</span>
          <span className={`sev-text sev-${incident.severity.toLowerCase()}`}>
            {incident.severity}
          </span>
          <span>·</span>
          <span>{incident.service}</span>
          <span>·</span>
          <span>{incident.environment}</span>
        </div>

        <h3 className="incident-title">{incident.title}</h3>

        <div className="incident-sub">
          <span>Status: <strong>{incident.status}</strong></span>
          <span>·</span>
          <span>Owner: {incident.assignee || 'Unassigned'}</span>
          <span>·</span>
          <span className="mono">{createdLabel}</span>
        </div>
      </div>

      <div className="incident-actions" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onStatusChange(incident._id, NEXT_STATUS[incident.status])}
        >
          Mark {NEXT_STATUS[incident.status]}
        </button>
        <button
          type="button"
          className="btn-ghost-danger"
          onClick={() => onDelete(incident._id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
