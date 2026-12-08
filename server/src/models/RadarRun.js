import mongoose from "mongoose";

const radarRunSchema = new mongoose.Schema(
  {
    startedAt: { type: Date, required: true },
    finishedAt: { type: Date, required: true },
    boards: { type: [mongoose.Schema.Types.Mixed], default: [] },
    totals: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

radarRunSchema.index({ startedAt: -1 });

export default mongoose.model("RadarRun", radarRunSchema);
