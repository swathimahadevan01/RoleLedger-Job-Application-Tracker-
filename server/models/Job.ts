import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import { JOB_STATUSES } from '../../src/types/job.ts';

const jobSchema = new Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name must be 120 characters or fewer'],
    },
    role: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: [140, 'Role title must be 140 characters or fewer'],
    },
    date: {
      type: String,
      required: [true, 'Application date is required'],
      trim: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format'],
    },
    status: {
      type: String,
      enum: {
        values: JOB_STATUSES,
        message: 'Status must be Applied, Interview, Rejected, or Offer',
      },
      default: 'Applied',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export type JobDocument = InferSchemaType<typeof jobSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const JobModel =
  (mongoose.models.Job as mongoose.Model<JobDocument> | undefined) ||
  mongoose.model<JobDocument>('Job', jobSchema);
