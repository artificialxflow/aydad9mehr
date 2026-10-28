import type { FreelanceProject, Proposal } from "@/types";

type DbProject = {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  deadline: Date | null;
  status: string;
  urgency: string;
  proposalsCount: number;
  createdAt: Date;
  client: { displayName: string | null; phone: string };
};

type DbProposal = {
  id: string;
  projectId: string;
  price: number;
  estimatedDays: number;
  coverLetter: string;
  status: string;
  createdAt: Date;
  consultant: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
    specialty: string;
    rating: number;
  };
};

function mapStatus(s: string): FreelanceProject["status"] {
  if (s === "in_progress") return "in_progress";
  if (s === "completed") return "completed";
  if (s === "disputed") return "disputed";
  return "open";
}

function mapUrgency(u: string): FreelanceProject["urgency"] {
  if (u === "immediate" || u === "high") return u;
  return "normal";
}

export function dbProjectToUi(p: DbProject): FreelanceProject {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    category: p.category,
    clientName: p.client.displayName || "موکل",
    clientPhone: p.client.phone,
    budget: p.budget,
    deadline: p.deadline
      ? p.deadline.toLocaleDateString("fa-IR")
      : "توافقی",
    status: mapStatus(p.status),
    proposalsCount: p.proposalsCount,
    createdAt: p.createdAt.toLocaleDateString("fa-IR"),
    urgency: mapUrgency(p.urgency),
  };
}

export function dbProposalToUi(p: DbProposal): Proposal {
  const st = p.status === "accepted" ? "accepted" : p.status === "rejected" ? "rejected" : "pending";
  return {
    id: p.id,
    projectId: p.projectId,
    specialistId: p.consultant.id,
    specialistName: p.consultant.displayName,
    specialistAvatar: p.consultant.avatarUrl || "/images/default-avatar.svg",
    specialistTitle: p.consultant.specialty,
    specialistRating: p.consultant.rating,
    price: p.price,
    estimatedDays: p.estimatedDays,
    coverLetter: p.coverLetter,
    createdAt: p.createdAt.toLocaleDateString("fa-IR"),
    status: st,
  };
}
