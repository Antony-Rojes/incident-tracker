import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import IncidentCard from './IncidentCard.jsx';

const INITIAL_FORM = {
  title: '',
  service: '',
  environment: 'production',
  severity: 'SEV-2',
  assignee: '',
  description: '',
};

export default function Dashboard({ user, onLogout }) {
  const [incidents, setIncidents] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    open: 0,
    investigating: 0,
    criticalActive: 0,
    resolved: 0,
  });
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [selected, setSelected] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [rootCauseInput, setRootCauseInput] = useState('');
  const [resolutionInput, setResolutionInput] = useState('');

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.listIncidents({
        status: statusFilter,
        severity: severityFilter,
        q: search,
      });
      setIncidents(res.incidents);
      setSummary(res.summary);
      if (selected) {
        const updated = res.incidents.find((item) => item._id === selected._id);
        if (updated) {
          setSelected(updated);
          setRootCauseInput(updated.rootCause || '');
          setResolutionInput(updated.resolutionNotes || '');
        }
      }
    } catch (err) {
      if (err.status === 401) {
        onLogout();
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, severityFilter, search, onLogout, selected]);

  useEffect(() => {
    loadIncidents();
  }, [statusFilter, severityFilter, search]);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await api.createIncident(form);
      setForm(INITIAL_FORM);
      setShowCreate(false);
      setSelected(res.incident);
      setRootCauseInput(res.incident.rootCause || '');
      setResolutionInput(res.incident.resolutionNotes || '');
      await loadIncidents();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    try {
      const res = await api.updateIncident(id, { status: nextStatus });
      if (selected && selected._id === id) {
        setSelected(res.incident);
      }
      await loadIncidents();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveDetails(e) {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await api.updateIncident(selected._id, {
        rootCause: rootCauseInput,
        resolutionNotes: resolutionInput,
      });
      setSelected(res.incident);
      await loadIncidents();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!selected || !noteInput.trim()) return;
    try {
      const res = await api.addNote(selected._id, noteInput.trim());
      setNoteInput('');
      setSelected(res.incident);
      await loadIncidents();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteIncident(id);
      if (selected && selected._id === id) {
        setSelected(null);
      }
      await loadIncidents();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <span className="brand">Incident Tracker</span>
        <div className="topbar-user">
          <span>{user.name}</span>
          <span>·</span>
          <button type="button" className="link-btn" onClick={onLogout}>
            Sign Out
          </button>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowCreate(true)}>
          Report Incident
        </button>
      </header>

      <main className="workspace">
        <section className="kpi-grid">
          <div className="kpi-cell">
            <span className="kpi-label">Total Logged</span>
            <strong className="kpi-value mono">{summary.total}</strong>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">Open</span>
            <strong className="kpi-value mono">{summary.open}</strong>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">Critical Active</span>
            <strong className="kpi-value mono text-red">{summary.criticalActive}</strong>
          </div>
          <div className="kpi-cell">
            <span className="kpi-label">Resolved</span>
            <strong className="kpi-value mono text-green">{summary.resolved}</strong>
          </div>
        </section>

        <section className="toolbar">
          <input
            type="search"
            placeholder="Search by code, title, service, or owner..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Investigating">Investigating</option>
            <option value="Mitigated">Mitigated</option>
            <option value="Resolved">Resolved</option>
          </select>
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
            <option value="All">All Severities</option>
            <option value="SEV-1">SEV-1</option>
            <option value="SEV-2">SEV-2</option>
            <option value="SEV-3">SEV-3</option>
            <option value="SEV-4">SEV-4</option>
          </select>
        </section>

        {error && <div className="error-banner">{error}</div>}

        <div className="content-split">
          <section className="incident-list">
            {loading ? (
              <p className="empty-state">Loading incidents...</p>
            ) : incidents.length === 0 ? (
              <div className="empty-state">
                <p>No incidents match your current filters.</p>
                <button type="button" className="btn-primary" onClick={() => setShowCreate(true)}>
                  Log First Incident
                </button>
              </div>
            ) : (
              incidents.map((incident) => (
                <IncidentCard
                  key={incident._id}
                  incident={incident}
                  selected={selected?._id === incident._id}
                  onSelect={(item) => {
                    setSelected(item);
                    setRootCauseInput(item.rootCause || '');
                    setResolutionInput(item.resolutionNotes || '');
                  }}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                />
              ))
            )}
          </section>

          <aside className="detail-panel">
            {selected ? (
              <div className="detail-content">
                <div className="detail-header">
                  <span className="mono">{selected.incidentCode}</span>
                  <select
                    value={selected.status}
                    onChange={(e) => handleStatusChange(selected._id, e.target.value)}
                  >
                    <option value="Open">Open</option>
                    <option value="Investigating">Investigating</option>
                    <option value="Mitigated">Mitigated</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <h2>{selected.title}</h2>
                <p className="detail-description">{selected.description}</p>

                <form onSubmit={handleSaveDetails} className="stack-form">
                  <label>
                    <span>Root Cause Summary</span>
                    <textarea
                      rows={2}
                      placeholder="Identify underlying cause..."
                      value={rootCauseInput}
                      onChange={(e) => setRootCauseInput(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Resolution Notes</span>
                    <textarea
                      rows={2}
                      placeholder="Document fix or mitigation applied..."
                      value={resolutionInput}
                      onChange={(e) => setResolutionInput(e.target.value)}
                    />
                  </label>
                  <button type="submit" className="btn-secondary">
                    Save Postmortem Notes
                  </button>
                </form>

                <div className="timeline-section">
                  <h3>Timeline</h3>
                  <form onSubmit={handleAddNote} className="note-form">
                    <input
                      type="text"
                      placeholder="Add investigation update..."
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                    />
                    <button type="submit" className="btn-primary">
                      Add Note
                    </button>
                  </form>

                  <ul className="timeline-list">
                    {[...(selected.timeline || [])].reverse().map((entry, idx) => (
                      <li key={entry._id || idx}>
                        <p>{entry.message}</p>
                        <span className="mono">
                          {entry.author} · {new Date(entry.createdAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <p>Select an incident from the list to inspect timeline updates and root cause notes.</p>
              </div>
            )}
          </aside>
        </div>
      </main>

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Report New Incident</h2>
              <button type="button" className="link-btn" onClick={() => setShowCreate(false)}>
                Close
              </button>
            </div>
            <form onSubmit={handleCreate} className="stack-form">
              <label>
                <span>Incident Title</span>
                <input
                  type="text"
                  required
                  minLength={4}
                  placeholder="Checkout API returning 502 Bad Gateway"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>

              <div className="form-row">
                <label>
                  <span>Service</span>
                  <input
                    type="text"
                    required
                    placeholder="payments-gateway"
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                  />
                </label>
                <label>
                  <span>Environment</span>
                  <select
                    value={form.environment}
                    onChange={(e) => setForm({ ...form, environment: e.target.value })}
                  >
                    <option value="production">production</option>
                    <option value="staging">staging</option>
                    <option value="development">development</option>
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label>
                  <span>Severity</span>
                  <select
                    value={form.severity}
                    onChange={(e) => setForm({ ...form, severity: e.target.value })}
                  >
                    <option value="SEV-1">SEV-1 (Critical)</option>
                    <option value="SEV-2">SEV-2 (High)</option>
                    <option value="SEV-3">SEV-3 (Medium)</option>
                    <option value="SEV-4">SEV-4 (Low)</option>
                  </select>
                </label>
                <label>
                  <span>Assignee</span>
                  <input
                    type="text"
                    placeholder="On-call engineer"
                    value={form.assignee}
                    onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                  />
                </label>
              </div>

              <label>
                <span>Description & Impact</span>
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  placeholder="Describe symptoms, affected users, and error logs..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Create Incident'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
