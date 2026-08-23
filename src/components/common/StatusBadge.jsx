import React from "react";
import { getStatusBadgeClass } from "../../utils/formatters";

const StatusBadge = ({ status, className = "" }) => {
  const badgeStyle = getStatusBadgeClass(status);
  return (
    <span
      className={`px-2.5 py-1 text-[10px] font-extrabold rounded-lg border capitalize inline-block ${badgeStyle} ${className}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
