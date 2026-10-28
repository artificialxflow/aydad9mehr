import type { WalletTransaction } from "@/types";
import { toFaDigits } from "@/lib/format/fa";

export function dbWalletTxToUi(row: {
  id: string;
  amount: number;
  type: string;
  title: string;
  status: string;
  createdAt: Date;
}): WalletTransaction {
  const type = row.type === "payout" ? "payout" : "credit";
  const status = row.status === "successful" || row.status === "completed" ? "successful" : "pending";
  return {
    id: row.id,
    amount: row.amount,
    type,
    title: row.title,
    date: toFaDigits(row.createdAt.toLocaleDateString("fa-IR")),
    status,
  };
}
