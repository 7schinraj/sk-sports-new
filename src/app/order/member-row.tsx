"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Tag } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/button";
import { SLEEVE_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { DraftMember } from "./draft";

/** One saved member: "#07  Arun  L · Half hand". */
export function MemberRow({
  member,
  index,
  duplicate,
  editing,
  flash,
  onEdit,
  onDelete,
}: {
  member: DraftMember;
  index: number;
  duplicate?: boolean;
  editing?: boolean;
  flash?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-3 px-4 py-3",
        editing && "bg-primary-50/70",
        flash && "row-flash",
      )}
    >
      <span className="w-6 shrink-0 text-right text-caption text-text-muted tabular-nums" aria-hidden>
        {index + 1}
      </span>
      <span
        className={cn(
          "flex h-9 min-w-12 shrink-0 items-center justify-center rounded-pill border px-2 text-label font-bold tabular-nums",
          duplicate ? "border-amber-200 bg-amber-50 text-amber-800" : "border-primary-200 bg-primary-50 text-primary-700",
        )}
        aria-label={`Jersey number ${member.jersey_number}`}
      >
        #{member.jersey_number}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body font-semibold text-text">{member.name}</p>
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-caption text-text-muted">
          <span className="font-semibold text-text">{member.size}</span>
          <span aria-hidden>·</span>
          <span>{SLEEVE_LABEL[member.sleeve]}</span>
          {duplicate && <Tag tone="warning">Duplicate number</Tag>}
        </p>
        {member.description && <p className="line-clamp-1 text-caption text-text-muted">{member.description}</p>}
      </div>
      {(onEdit || onDelete) && (
        <div className="-mr-2 flex shrink-0 items-center">
          {onEdit && (
            <IconButton aria-label={`Edit ${member.name}`} onClick={onEdit}>
              <Pencil className="!size-[18px]" />
            </IconButton>
          )}
          {onDelete && (
            <IconButton aria-label={`Remove ${member.name}`} onClick={onDelete} className="hover:bg-red-50 hover:text-danger">
              <Trash2 className="!size-[18px]" />
            </IconButton>
          )}
        </div>
      )}
    </li>
  );
}
