"use client";
import { useActionState } from "react";
import { Banner, Select, SubmitButton, Textarea } from "@/components/admin/ui";
import { updateExamEnquiry } from "@/app/admin/(protected)/exam-enquiries/actions";

export function ExamEnquiryForm({ id, status, adminNote }: { id: string; status: string; adminNote: string | null }) {
  const [state, action] = useActionState(updateExamEnquiry, undefined);
  return (
    <form action={action} className="space-y-3">
      <Banner result={state} />
      <input type="hidden" name="id" value={id} />
      <Select name="status" aria-label="Enquiry status" defaultValue={status}>
        <option value="NEW">New</option>
        <option value="CONTACTED">Contacted</option>
        <option value="CLOSED">Closed</option>
        <option value="SPAM">Spam</option>
      </Select>
      <Textarea name="adminNote" aria-label="Internal note" placeholder="Internal note (not shown to the enquirer)" maxLength={2000} defaultValue={adminNote ?? ""} />
      <SubmitButton size="sm" pendingText="Saving…">Save</SubmitButton>
    </form>
  );
}
