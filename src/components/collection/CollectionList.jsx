import React from "react";
import CollectionCard from "./CollectionCard";
import EmptyState from "../common/EmptyState";
import { DollarSign } from "lucide-react";

const CollectionList = ({ collections, onEdit, onDelete, isAdmin = false }) => {
  if (!collections || collections.length === 0) {
    return (
      <EmptyState
        icon={DollarSign}
        title="No Collection Records Found"
        message="No collections match your filter criteria."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {collections.map((col) => (
        <CollectionCard
          key={col.id}
          collection={col}
          onEdit={onEdit}
          onDelete={onDelete}
          isAdmin={isAdmin}
        />
      ))}
    </div>
  );
};

export default CollectionList;
