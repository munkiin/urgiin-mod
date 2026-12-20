import express from "express";
import mongoose from "mongoose";
import { userMiddleware } from "../middleware/user-middleware.js";
import { PersonModel } from "../models/personal.model.js";
import { FamilyLinkModel } from "../models/family-link.model.js";

const router = express.Router();
const norm = (s = "") => s.trim().toLowerCase().replace(/\s+/g, " ");
const pairKey = (a, b) => [String(a), String(b)].sort().join("_");
const isId = (id) => mongoose.isValidObjectId(id);

async function parentsOf(person) {
  const parents = await PersonModel.find({ _id: { $in: person.parents } }).lean();
  return {
    father: parents.find((p) => p.gender === "male"),
    mother: parents.find((p) => p.gender === "female"),
  };
}

function sameParent(a, b) {
  if (!a || !b || norm(a.fullName) !== norm(b.fullName)) return false;
  return !(a.birthYear && b.birthYear && a.birthYear !== b.birthYear);
}

// Both father and mother must be the same (name and, when known, birth year).
async function sharedParents(personA, personB) {
  const [a, b] = await Promise.all([parentsOf(personA), parentsOf(personB)]);
  if (!sameParent(a.father, b.father) || !sameParent(a.mother, b.mother)) return null;
  return [
    { role: "father", fullName: a.father.fullName, requesterParentId: a.father._id, targetParentId: b.father._id },
    { role: "mother", fullName: a.mother.fullName, requesterParentId: a.mother._id, targetParentId: b.mother._id },
  ];
}

async function findCandidates(user) {
  if (!user.personId) return [];
  const me = await PersonModel.findById(user.personId).lean();
  if (!me || me.parents.length < 2) return [];
  const mine = await parentsOf(me);
  if (!mine.father || !mine.mother) return [];

  const taken = await FamilyLinkModel.find({
    $or: [{ "requester.userId": user._id }, { "target.userId": user._id }],
    status: { $in: ["pending", "linked", "rejected"] },
  }).lean();
  const blocked = new Set();
  for (const l of taken) {
    blocked.add(String(l.requester.userId));
    blocked.add(String(l.target.userId));
  }
  blocked.delete(String(user._id));

  const others = await PersonModel.find({
    userId: { $ne: null },
    treeId: { $ne: user.treeId },
    "parents.1": { $exists: true },
  }).lean();

  const result = [];
  for (const other of others) {
    if (blocked.has(String(other.userId))) continue;
    const matchedOn = await sharedParents(me, other);
    if (matchedOn) {
      result.push({ personId: other._id, fullName: other.fullName, birthYear: other.birthYear, matchedOn });
    }
  }
  return result;
}

function view(link, userId) {
  const mine = String(link.requester.userId) === String(userId) ? "requester" : "target";
  const other = mine === "requester" ? link.target : link.requester;
  return {
    _id: link._id,
    status: link.status,
    relation: link.relation,
    direction: link.status === "linked" ? "linked" : mine === "requester" ? "outgoing" : "incoming",
    matchedOn: link.matchedOn.map(({ role, fullName }) => ({ role, fullName })),
    other: { personId: other.personId._id, fullName: other.personId.fullName, birthYear: other.personId.birthYear },
    createdAt: link.createdAt,
    respondedAt: link.respondedAt,
  };
}

async function loadLink(id, userId) {
  if (!isId(id)) return null;
  return FamilyLinkModel.findOne({
    _id: id,
    $or: [{ "requester.userId": userId }, { "target.userId": userId }],
  });
}

async function setLinked(link, on) {
  const op = on ? "$addToSet" : "$pull";
  const pairs = [
    [link.requester.personId, link.target.personId],
    ...link.matchedOn.map((m) => [m.requesterParentId, m.targetParentId]),
  ];
  await Promise.all(
    pairs.flatMap(([a, b]) => [
      PersonModel.updateOne({ _id: a }, { [op]: { linkedPersons: b } }),
      PersonModel.updateOne({ _id: b }, { [op]: { linkedPersons: a } }),
    ])
  );
}

async function close(link, status) {
  link.status = status;
  link.active = false;
  link.respondedAt = new Date();
  await link.save();
  return link;
}

router.use(userMiddleware, (req, res, next) => {
  if (!req.user.treeId || !req.user.personId) {
    return res.status(403).json({ message: "Эхлээд өөрийн болон эцэг эхийн мэдээллээ оруулна уу" });
  }
  next();
});

// Suggested people (same father and mother) that I have not asked yet.
router.get("/suggestions", async (req, res) => {
  const found = await findCandidates(req.user);
  res.json(found.map((c) => ({
    ...c,
    matchedOn: c.matchedOn.map(({ role, fullName }) => ({ role, fullName })),
  })));
});

// My requests: incoming (waiting for me), outgoing (waiting for them) and linked.
router.get("/", async (req, res) => {
  const links = await FamilyLinkModel.find({
    $or: [{ "requester.userId": req.user._id }, { "target.userId": req.user._id }],
    status: { $in: ["pending", "linked"] },
  })
    .sort({ createdAt: -1 })
    .populate("requester.personId target.personId", "fullName birthYear");
  res.json(links.map((l) => view(l, req.user._id)));
});

// Step 1: send a request to the matched person.
router.post("/request", async (req, res) => {
  const { targetPersonId } = req.body;
  if (!isId(targetPersonId)) return res.status(400).json({ message: "Холбох хүн буруу байна" });
  const candidate = (await findCandidates(req.user)).find((c) => String(c.personId) === targetPersonId);
  if (!candidate) return res.status(404).json({ message: "Таарсан хүн олдсонгүй" });
  const target = await PersonModel.findById(targetPersonId).lean();
  try {
    const link = await FamilyLinkModel.create({
      requester: { userId: req.user._id, personId: req.user.personId },
      target: { userId: target.userId, personId: target._id },
      matchedOn: candidate.matchedOn,
      pairKey: pairKey(req.user._id, target.userId),
    });
    await link.populate("requester.personId target.personId", "fullName birthYear");
    res.status(201).json(view(link, req.user._id));
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Хүсэлт аль хэдийн илгээгдсэн байна" });
    res.status(400).json({ message: error.message });
  }
});

// Step 2: the other side approves. Only now are the two trees linked.
router.post("/:id/approve", async (req, res) => {
  const link = await loadLink(req.params.id, req.user._id);
  if (!link || link.status !== "pending") return res.sendStatus(404);
  if (String(link.target.userId) !== String(req.user._id)) {
    return res.status(403).json({ message: "Зөвхөн хүсэлт хүлээн авсан тал зөвшөөрнө" });
  }
  const [a, b] = await Promise.all([
    PersonModel.findById(link.requester.personId).lean(),
    PersonModel.findById(link.target.personId).lean(),
  ]);
  const matchedOn = a && b && (await sharedParents(a, b));
  if (!matchedOn) {
    await close(link, "cancelled");
    return res.status(409).json({ message: "Эцэг эхийн мэдээлэл өөрчлөгдсөн тул хүсэлт хүчингүй боллоо" });
  }
  link.matchedOn = matchedOn;
  link.status = "linked";
  link.respondedAt = new Date();
  await link.save();
  await setLinked(link, true);
  await link.populate("requester.personId target.personId", "fullName birthYear");
  res.json(view(link, req.user._id));
});

router.post("/:id/reject", async (req, res) => {
  const link = await loadLink(req.params.id, req.user._id);
  if (!link || link.status !== "pending") return res.sendStatus(404);
  if (String(link.target.userId) !== String(req.user._id)) return res.sendStatus(403);
  await close(link, "rejected");
  res.json({ _id: link._id, status: link.status });
});

// Requester withdraws a pending request.
router.post("/:id/cancel", async (req, res) => {
  const link = await loadLink(req.params.id, req.user._id);
  if (!link || link.status !== "pending") return res.sendStatus(404);
  if (String(link.requester.userId) !== String(req.user._id)) return res.sendStatus(403);
  await close(link, "cancelled");
  res.json({ _id: link._id, status: link.status });
});

// Either side may undo an approved link.
router.post("/:id/unlink", async (req, res) => {
  const link = await loadLink(req.params.id, req.user._id);
  if (!link || link.status !== "linked") return res.sendStatus(404);
  await setLinked(link, false);
  await close(link, "unlinked");
  res.json({ _id: link._id, status: link.status });
});

export default router;
