import React from "react";
import { FolderOpen } from "lucide-react";

const EmptyState = ({
  title = "No records found",
  message = "Try adjusting your search query or division filter.",
  icon: Icon = FolderOpen,
  actionButton = null
}) => {
  return (
    <div className="p-12 text-center bg-white rounded-2xl border border-gray-200 space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h4 className="font-extrabold text-gray-900 text-sm">{title}</h4>
        <p className="text-xs text-gray-500 font-semibold mt-1">{message}</p>
      </div>
      {actionButton && <div className="pt-2">{actionButton}</div>}
    </div>
  );
};

export default EmptyState;
