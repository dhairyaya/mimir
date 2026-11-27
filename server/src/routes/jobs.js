import { Router } from "express";
import Job, { JOB_STATUSES } from "../models/Job.js";
import { requireAuth } from "../middleware/auth.js";
import { parseHttpUrl } from "../lib/validate.js";

const router = Router();
router.use(requireAuth);

const clean = (value, max) => String(value ?? "").trim().slice(0, max);

router.get("/", async (req, res) => {
  const jobs = await Job.find({ owner: req.userId }).sort({ createdAt: -1 }).lean();
  return res.json({ jobs });
});

router.post("/", async (req, res) => {
  const company = clean(req.body?.company, 120);
  const role = clean(req.body?.role, 160);
  const location = clean(req.body?.location, 120);
  const notes = clean(req.body?.notes, 2000);
  const url = parseHttpUrl(req.body?.url);
  const status = req.body?.status ?? "new";

  if (!company || !role) {
    return res.status(400).json({ message: "Company and role are required." });
  }
  if (url === null) {
    return res.status(400).json({ message: "Enter a valid http(s) URL." });
  }
  if (!JOB_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Unknown job status." });
  }

  const job = await Job.create({
    owner: req.userId,
    company,
    role,
    location,
    url,
    status,
    notes,
  });
  return res.status(201).json({ job });
});

router.patch("/:id", async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, owner: req.userId });
  if (!job) {
    return res.status(404).json({ message: "Job not found." });
  }

  const fields = {
    company: [120, "Company is required."],
    role: [160, "Role is required."],
    location: [120, ""],
    notes: [2000, ""],
  };

  for (const [key, [max, message]] of Object.entries(fields)) {
    if (req.body?.[key] === undefined) continue;
    const value = clean(req.body[key], max);
    if (!value && message) {
      return res.status(400).json({ message });
    }
    job[key] = value;
  }

  if (req.body?.url !== undefined) {
    const url = parseHttpUrl(req.body.url);
    if (url === null) {
      return res.status(400).json({ message: "Enter a valid http(s) URL." });
    }
    job.url = url;
  }

  if (req.body?.status !== undefined) {
    if (!JOB_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ message: "Unknown job status." });
    }
    job.status = req.body.status;
  }

  await job.save();
  return res.json({ job });
});

router.delete("/:id", async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, owner: req.userId });
  if (!job) {
    return res.status(404).json({ message: "Job not found." });
  }
  return res.status(204).end();
});

export default router;
