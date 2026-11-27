import mongoose from "mongoose";

export const JOB_STATUSES = ["new", "shortlisted", "applied", "rejected", "offer"];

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
  },
  { timestamps: true }
);

jobSchema.index({ owner: 1, createdAt: -1 });

export default mongoose.model("Job", jobSchema);
