import mongoose from "mongoose";

const side = {
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  personId: { type: mongoose.Schema.Types.ObjectId, ref: "Person", required: true },
};

// A link between two real users in different trees who entered the same parents.
// pending  -> requester asked, target has not answered yet
// linked   -> both sides agreed; Person.linkedPersons is filled on both trees
// rejected / cancelled / unlinked -> closed
const familyLinkSchema = new mongoose.Schema(
  {
    requester: side,
    target: side,
    relation: { type: String, enum: ["sibling"], default: "sibling" },
    matchedOn: [
      {
        role: { type: String, enum: ["father", "mother"] },
        fullName: String,
        requesterParentId: { type: mongoose.Schema.Types.ObjectId, ref: "Person" },
        targetParentId: { type: mongoose.Schema.Types.ObjectId, ref: "Person" },
      },
    ],
    status: {
      type: String,
      enum: ["pending", "linked", "rejected", "cancelled", "unlinked"],
      default: "pending",
    },
    // sorted "<userA>_<userB>" so A->B and B->A can not both be open
    pairKey: { type: String, required: true },
    active: { type: Boolean, default: true },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

familyLinkSchema.index(
  { pairKey: 1 },
  { unique: true, partialFilterExpression: { active: true } }
);

export const FamilyLinkModel = mongoose.model("FamilyLink", familyLinkSchema);
