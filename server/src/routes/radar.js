import { Router } from "express";
import Posting, {
  POSTING_FEEDBACK,
  POSTING_STATUSES,
} from "../models/Posting.js";
import RadarRun from "../models/RadarRun.js";
import Job from "../models/Job.js";
import { requireAuth } from "../middleware/auth.js";
import { loadRadarConfig } from "../radar/config.js";
import { runRadar } from "../radar/runner.js";
import {
  ALERT_THRESHOLD,
  buildAlertSummary,
  logAlertSummary,
} from "../radar/notify/alerts.js";

const router = Router();
router.use(requireAuth);

function toDocument(posting, now) {
  return {
    source: posting.source,
    externalId: posting.externalId,
    company: posting.company,
    title: posting.title,
    location: posting.location,
    remote: posting.remote,
    stipendText: posting.stipendText,
    postedAt: posting.postedAt ?? null,
    firstSeenAt: now,
    url: posting.url,
    description: posting.description,
    status: posting.score >= ALERT_THRESHOLD ? "alerted" : "new",
    userFeedback: "none",
    score: posting.score,
    scoreBreakdown: posting.scoreBreakdown,
  };
}

router.get("/postings", async (req, res) => {
  const filter = {};

  if (req.query.status) {
    if (!POSTING_STATUSES.includes(req.query.status)) {
      return res.status(400).json({ message: "Unknown posting status." });
    }
    filter.status = req.query.status;
  }
  if (req.query.feedback) {
    if (!POSTING_FEEDBACK.includes(req.query.feedback)) {
      return res.status(400).json({ message: "Unknown feedback value." });
    }
    filter.userFeedback = req.query.feedback;
  }

  const postings = await Posting.find(filter)
    .sort({ score: -1, firstSeenAt: -1 })
    .limit(200);
  return res.json({ postings });
});

router.patch("/postings/:id", async (req, res) => {
  const posting = await Posting.findById(req.params.id);
  if (!posting) {
    return res.status(404).json({ message: "Posting not found." });
  }

  if (req.body?.status !== undefined) {
    if (!POSTING_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ message: "Unknown posting status." });
    }
    posting.status = req.body.status;
  }

  if (req.body?.userFeedback !== undefined) {
    if (!POSTING_FEEDBACK.includes(req.body.userFeedback)) {
      return res.status(400).json({ message: "Unknown feedback value." });
    }
    posting.userFeedback = req.body.userFeedback;
  }

  await posting.save();
  return res.json({ posting });
});

router.post("/postings/:id/save", async (req, res) => {
  const posting = await Posting.findById(req.params.id);
  if (!posting) {
    return res.status(404).json({ message: "Posting not found." });
  }
  if (posting.status === "saved") {
    return res.status(409).json({ message: "Posting already saved to your tracker." });
  }

  const notes = [
    `Radar score ${posting.score}/100.`,
    posting.stipendText ? `Stipend: ${posting.stipendText}.` : "",
    `Source: ${posting.source}.`,
  ]
    .filter(Boolean)
    .join(" ");

  const job = await Job.create({
    owner: req.userId,
    company: posting.company,
    role: posting.title,
    location: posting.location,
    url: posting.url,
    status: "new",
    notes,
    source: posting.source,
    postedAt: posting.postedAt,
  });

  posting.status = "saved";
  await posting.save();

  return res.status(201).json({ job, posting });
});

router.post("/run", async (req, res) => {
  let config;
  try {
    config = loadRadarConfig();
  } catch (error) {
    console.error(`[radar] config error: ${error.message}`);
    return res.status(500).json({ message: error.message });
  }

  const existing = await Posting.find(
    {},
    "source externalId company title location"
  ).lean();
  const now = new Date();
  const result = await runRadar({
    watchlist: config.watchlist,
    profile: config.profile,
    existing,
    now,
  });

  const documents = result.postings.map((posting) => toDocument(posting, now));
  let inserted = 0;

  if (documents.length) {
    const write = await Posting.bulkWrite(
      documents.map((document) => ({
        updateOne: {
          filter: {
            source: document.source,
            externalId: document.externalId,
          },
          update: { $setOnInsert: document },
          upsert: true,
        },
      }))
    );
    inserted = write.upsertedCount ?? 0;
  }

  const alerts = buildAlertSummary(result.postings);
  logAlertSummary(alerts);

  const run = await RadarRun.create(result.report);
  const stale = await RadarRun.find()
    .sort({ startedAt: -1 })
    .skip(20)
    .select("_id")
    .lean();
  if (stale.length) {
    await RadarRun.deleteMany({ _id: { $in: stale.map((doc) => doc._id) } });
  }

  return res.json({ run, inserted, alerts });
});

router.get("/health", async (req, res) => {
  const run = await RadarRun.findOne().sort({ startedAt: -1 }).lean();
  return res.json({ run });
});

export default router;
