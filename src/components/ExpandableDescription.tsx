"use client";

import { useState } from "react";

interface ExpandableDescriptionProps {
  text: string;
  limit?: number;
}

/**
 * ExpandableDescription component displays a truncated string
 * with a togglable button to expand/collapse.
 */
export default function ExpandableDescription({ text, limit = 250 }: ExpandableDescriptionProps) {
  const [expanded, setExpanded] = useState(false);

  if (!text) return null;
  if (text.length <= limit) {
    return <p className="text-sm text-gray-650 leading-relaxed whitespace-pre-line">{text}</p>;
  }

  const displayText = expanded ? text : `${text.slice(0, limit)}...`;

  return (
    <div className="space-y-2">
      <p className="text-sm text-gray-650 leading-relaxed whitespace-pre-line">
        {displayText}
      </p>
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-sm font-semibold text-[#bb904d] hover:text-[#814739] transition-colors focus:outline-none"
      >
        {expanded ? "Ver menos" : "Ver más"}
      </button>
    </div>
  );
}
