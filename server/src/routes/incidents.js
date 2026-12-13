import { Router } from 'express';
import Incident, { ENVIRONMENTS, SEVERITIES, STATUSES } from '../models/Incident.js';

const router = Router();

function generateIncidentCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `INC-${num}`;
}

router.get('/', async (req, res) => {
  const { status, severity, q } = req.query;
  const filter = {};

  if (status && STATUSES.includes(String(status))) {
    filter.status = String(status);
  }
  if (severity && SEVERITIES.includes(String(severity))) {
    filter.severity = String(severity);
  }
  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { incidentCode: regex },
      { title: regex },
      { service: regex },
      { assignee: regex },
    ];
  }

  const [incidents, totalAll, openCount, investigatingCount, criticalCount, resolvedCount] =
    await Promise.all([
      Incident.find(filter)
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .lean(),
      Incident.countDocuments(),
      Incident.countDocuments({ status: 'Open' }),
      Incident.countDocuments({ status: 'Investigating' }),
      Incident.countDocuments({ severity: { $in: ['SEV-1', 'SEV-2'] }, status: { $ne: 'Resolved' } }),
      Incident.countDocuments({ status: 'Resolved' }),
    ]);

  return res.json({
    incidents,
    summary: {
      total: totalAll,
      open: openCount,
      investigating: investigatingCount,
      criticalActive: criticalCount,
      resolved: resolvedCount,
    },
  });
});

router.get('/:id', async (req, res) => {
  const incident = await Incident.findById(req.params.id).populate('createdBy', 'name email');
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }
  return res.json({ incident });
});

router.post('/', async (req, res) => {
  const {
    title,
    description,
    service,
    environment = 'production',
    severity = 'SEV-2',
    assignee = 'Unassigned',
  } = req.body || {};

  if (!ENVIRONMENTS.includes(environment)) {
    return res.status(400).json({ error: 'Invalid environment value' });
  }
  if (!SEVERITIES.includes(severity)) {
    return res.status(400).json({ error: 'Invalid severity level' });
  }

  let incidentCode = generateIncidentCode();
  while (await Incident.exists({ incidentCode })) {
    incidentCode = generateIncidentCode();
  }

  const incident = await Incident.create({
    incidentCode,
    title,
    description,
    service,
    environment,
    severity,
    status: 'Open',
    assignee: String(assignee || 'Unassigned').trim() || 'Unassigned',
    createdBy: req.user.id,
    timeline: [
      {
        message: `Incident logged (${severity}) affecting ${String(service || '').trim()}`,
        author: req.user.name,
      },
    ],
  });

  const populated = await incident.populate('createdBy', 'name email');
  return res.status(201).json({ incident: populated });
});

router.patch('/:id', async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }

  const updates = req.body || {};
  const allowedFields = ['title', 'description', 'service', 'environment', 'severity', 'assignee', 'status', 'rootCause', 'resolutionNotes'];
  const hasUpdate = allowedFields.some((field) => updates[field] !== undefined);
  if (!hasUpdate) {
  return res.status(400).json({ error: 'Provide at least one field to update' });
}
  const changes = [];

  if (updates.title !== undefined) incident.title = updates.title;
  if (updates.description !== undefined) incident.description = updates.description;
  if (updates.service !== undefined) incident.service = updates.service;
  if (updates.environment !== undefined) incident.environment = updates.environment;

  if (updates.severity !== undefined && updates.severity !== incident.severity) {
    changes.push(`Severity changed from ${incident.severity} to ${updates.severity}`);
    incident.severity = updates.severity;
  }

  if (updates.assignee !== undefined && updates.assignee !== incident.assignee) {
    const nextAssignee = String(updates.assignee || 'Unassigned').trim() || 'Unassigned';
    changes.push(`Assignee updated to ${nextAssignee}`);
    incident.assignee = nextAssignee;
  }

  if (updates.status !== undefined && updates.status !== incident.status) {
    changes.push(`Status moved from ${incident.status} to ${updates.status}`);
    incident.status = updates.status;
    incident.resolvedAt = updates.status === 'Resolved' ? new Date() : null;
  }

  if (updates.rootCause !== undefined) incident.rootCause = updates.rootCause;
  if (updates.resolutionNotes !== undefined) incident.resolutionNotes = updates.resolutionNotes;

  if (changes.length > 0) {
    incident.timeline.push({
      message: changes.join(' · '),
      author: req.user.name,
    });
  }

  await incident.save();
  await incident.populate('createdBy', 'name email');
  return res.json({ incident });
});

router.post('/:id/notes', async (req, res) => {
  const message = String(req.body?.message || '').trim();
  if (message.length < 2) {
    return res.status(400).json({ error: 'Timeline note must be at least 2 characters' });
  }

  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }

  incident.timeline.push({ message, author: req.user.name });
  await incident.save();
  await incident.populate('createdBy', 'name email');
  return res.status(201).json({ incident });
});

router.delete('/:id', async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }

  await incident.deleteOne();
  return res.json({ deleted: true, id: req.params.id });
});

export default router;
