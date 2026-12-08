import mongoose from "mongoose";

export const ATS_SOURCES = ["greenhouse", "lever", "ashby"];
export const POSTING_STATUSES = ["new", "alerted", "saved", "skipped"];
export const POSTING_FEEDBACK = ["relevant", "not_relevant", "none"];

const postingSchema = new mongoose.Schema(
  {
    source: { type: String, required: true, enum: ATS_SOURCES },
    externalId: { type: String, required: true, trim: true, maxlength: 200 },
    company: { type: String, required: true, trim: true, maxlength: 160 },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    location: { type: String, trim: true, maxlength: 200, default: "" },
    remote: { type: Boolean, default: false },
    stipendText: { type: String, trim: true, maxlength: 200, default: "" },
    postedAt: { type: Date },
    firstSeenAt: { type: Date, default: Date.now },
    url: { type: String, required: true, trim: true, maxlength: 2048 },
    description: { type: String, default: "" },
    status: { type: String, enum: POSTING_STATUSES, default: "new", index: true },
    userFeedback: {
      type: String,
      enum: POSTING_FEEDBACK,
      default: "none",
      index: true,
    },
    score: { type: Number, default: 0, min: 0, max: 100 },
    scoreBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

postingSchema.index({ source: 1, externalId: 1 }, { unique: true });
postingSchema.index({ score: -1, firstSeenAt: -1 });

export default mongoose.model("Posting", postingSchema);
