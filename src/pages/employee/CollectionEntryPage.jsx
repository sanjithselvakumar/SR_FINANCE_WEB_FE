import React from "react";
import { useNavigate } from "react-router-dom";
import CollectionForm from "../../components/collection/CollectionForm";

const CollectionEntryPage = () => {
  const navigate = useNavigate();

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
          New Collection Entry
        </h1>
        <p className="text-xs text-gray-600 font-semibold mt-1">
          Record cash/digital payment for an active customer loan
        </p>
      </div>

      <CollectionForm
        onCollectionSaved={() => navigate("/employee/collections")}
      />
    </div>
  );
};

export default CollectionEntryPage;
