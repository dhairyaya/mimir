import mongoose from "mongoose";

export const JOB_STATUSES = ["new", "shortlisted", "applied", "rejected", "offer"];
export const COMPANY_TYPES = ["startup", "mid-size", "mnc"];
export const RESUME_VERSIONS = ["A", "B", "C"];
export const REFERRALS = ["referral", "cold"];
export const OUTCOMES = [
  "no_response",
  "viewed",
  "replied",
  "interview",
  "rejected",
  "offer",
];
export const PERIODS = ["baseline", "app_assisted"];

const jobSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 160 },
    location: { type: String, trim: true, maxlength: 120, default: "" },
    url: { type: String, trim: true, maxlength: 2048, default: "" },
    status: { type: String, enum: JOB_STATUSES, default: "new", index: true },
    notes: { type: String, trim: true, maxlength: 2000, default: "" },

    // Optional fields added in Phase B. Jobs created before this stay valid.
    source: { type: String, trim: true, maxlength: 120 },
    companyType: { type: String, enum: COMPANY_TYPES },
    companySize: { type: String, trim: true, maxlength: 40 },
    resumeVersion: { type: String, enum: RESUME_VERSIONS },
    referral: { type: String, enum: REFERRALS },
    postedAt: { type: Date },
    appliedAt: { type: Date },
    outcome: { type: String, enum: OUTCOMES },
    period: { type: String, enum: PERIODS },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

jobSchema.virtual("hoursSincePosting").get(function () {
  if (!this.postedAt || !this.appliedAt) return null;
  const hours = (this.appliedAt - this.postedAt) / 36e5;
  return Number.isFinite(hours) ? Math.round(hours * 10) / 10 : null;
});

jobSchema.index({ owner: 1, createdAt: -1 });

export default mongoose.model("Job", jobSchema);
