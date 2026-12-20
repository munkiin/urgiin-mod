export interface LinkParent {
  role: "father" | "mother";
  fullName: string;
}

export interface LinkSuggestion {
  personId: string;
  fullName: string;
  birthYear?: number;
  matchedOn: LinkParent[];
}

export interface FamilyLink {
  _id: string;
  status: "pending" | "linked";
  direction: "incoming" | "outgoing" | "linked";
  relation: "sibling";
  matchedOn: LinkParent[];
  other: { personId: string; fullName: string; birthYear?: number };
}
