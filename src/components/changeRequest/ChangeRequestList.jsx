import React from "react";
import ChangeRequestCard from "./ChangeRequestCard";
import EmptyState from "../common/EmptyState";
import { FileEdit } from "lucide-react";

const ChangeRequestList = ({ requests, isAdmin = false, onApprove, onReject }) => {
  if (!requests || requests.length === 0) {
    return (
      <EmptyState
        icon={FileEdit}
        title="No Change Requests Found"
        message="There are no pending or history customer change requests at this time."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {requests.map((request) => (
        <ChangeRequestCard
          key={request.id}
          request={request}
          isAdmin={isAdmin}
          onApprove={onApprove}
          onReject={onReject}
        />
      ))}
    </div>
  );
};

export default ChangeRequestList;
