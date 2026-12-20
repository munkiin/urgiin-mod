import { FamilyLink, LinkSuggestion } from "../types/link.type";
import { apiRequest } from "./api";

const post = (path: string, body?: unknown) =>
  apiRequest(path, { method: "POST", body: body ? JSON.stringify(body) : undefined });

export const linkService = {
  getSuggestions: () => apiRequest<LinkSuggestion[]>("/link/suggestions"),
  getLinks: () => apiRequest<FamilyLink[]>("/link"),
  sendRequest: (targetPersonId: string) => post("/link/request", { targetPersonId }),
  approve: (id: string) => post(`/link/${id}/approve`),
  reject: (id: string) => post(`/link/${id}/reject`),
  cancel: (id: string) => post(`/link/${id}/cancel`),
  unlink: (id: string) => post(`/link/${id}/unlink`),
};
