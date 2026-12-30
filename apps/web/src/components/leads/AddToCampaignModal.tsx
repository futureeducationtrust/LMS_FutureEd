"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useAddLeadsToCampaign, useWritableCampaignOptions } from "@/hooks/useCampaigns";
import { cn } from "@/lib/utils";

type Props = {
  leads: Array<{ id: string; campaign: { id: string; name: string } | null }>;
  onClose: () => void;
  onAdded?: () => void;
};

// Puts existing leads into a campaign — from the Leads page (bulk) or from
// one lead's sidebar. Mount it only while open so the selection starts fresh.
export function AddToCampaignModal({ leads, onClose, onAdded }: Props) {
  const [query, setQuery] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const { data: campaigns = [], isLoading } = useWritableCampaignOptions();
  const addToCampaign = useAddLeadsToCampaign();

  const needle = query.trim().toLowerCase();
  const visible = campaigns.filter((c) => c.name.toLowerCase().includes(needle));
  const moving = campaignId ? leads.filter((l) => l.campaign && l.campaign.id !== campaignId).length : 0;

  function submit() {
    addToCampaign.mutate(
      { leadIds: leads.map((l) => l.id), campaignId },
      {
        onSuccess: () => {
          onAdded?.();
          onClose();
        },
      },
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Add to Campaign"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={addToCampaign.isPending} disabled={!campaignId}>
            Add {leads.length} Lead{leads.length > 1 ? "s" : ""}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search campaigns"
          aria-label="Search campaigns"
          className="w-full px-3 py-2 rounded-lg border border-surface-200 text-sm outline-none focus:border-primary"
        />
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {visible.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={campaignId === c.id}
              onClick={() => setCampaignId(c.id)}
              className={cn(
                "w-full flex items-center justify-between gap-3 p-3 rounded-lg border text-left transition-colors",
                campaignId === c.id
                  ? "border-primary bg-primary-50"
                  : "border-surface-200 hover:border-primary-300",
              )}
            >
              <span className="text-sm font-medium text-gray-700 min-w-0 break-words">{c.name}</span>
              <span className="text-xs text-gray-400 shrink-0">{c.leadCount} leads</span>
            </button>
          ))}
          {visible.length === 0 && (
            <p className="text-sm text-gray-500 py-3 text-center">
              {isLoading ? "Loading campaigns…" : "No campaigns found."}
            </p>
          )}
        </div>
        {moving > 0 && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {moving} lead{moving > 1 ? "s are" : " is"} in another campaign and will be moved out of it. A lead can be in
            one campaign at a time.
          </p>
        )}
        <p className="text-xs text-gray-500">
          Status and assignee stay the same. Leads already worked on appear under the campaign&apos;s Active tab.
        </p>
      </div>
    </Modal>
  );
}
