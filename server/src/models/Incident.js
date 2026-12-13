import mongoose from 'mongoose';

export const SEVERITIES = ['SEV-1', 'SEV-2', 'SEV-3', 'SEV-4'];
export const STATUSES = ['Open', 'Investigating', 'Mitigated', 'Resolved'];
export const ENVIRONMENTS = ['production', 'staging', 'development'];

const timelineEntrySchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true, maxlength: 500 },
    author: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    incidentCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [4, 'Title must be at least 4 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    service: {
      type: String,
      required: [true, 'Affected service is required'],
      trim: true,
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    environment: {
      type: String,
      enum: { values: ENVIRONMENTS, message: 'Invalid environment value' },
      default: 'production',
    },
    severity: {
      type: String,
      enum: { values: SEVERITIES, message: 'Severity must be SEV-1, SEV-2, SEV-3, or SEV-4' },
      default: 'SEV-2',
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Invalid incident status' },
      default: 'Open',
    },
    assignee: {
      type: String,
      trim: true,
      default: 'Unassigned',
      maxlength: [80, 'Assignee cannot exceed 80 characters'],
    },
    rootCause: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Root cause cannot exceed 1000 characters'],
    },
    resolutionNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Resolution notes cannot exceed 1000 characters'],
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });

export default mongoose.model('Incident', incidentSchema);
