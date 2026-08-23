import React from "react";
import CustomerCard from "./CustomerCard";
import EmptyState from "../common/EmptyState";
import { Users } from "lucide-react";

const CustomerList = ({ customers, onViewCustomer, onSelectCustomer }) => {
  if (!customers || customers.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No Customers Found"
        message="No customer records match your current filter or search criteria."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {customers.map((cust) => (
        <CustomerCard
          key={cust.id}
          customer={cust}
          onView={onViewCustomer}
          onSelect={onSelectCustomer}
        />
      ))}
    </div>
  );
};

export default CustomerList;
