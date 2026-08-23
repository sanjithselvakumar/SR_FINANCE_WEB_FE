import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomers } from "../../hooks/useCustomers";
import CustomerSearch from "../../components/customer/CustomerSearch";
import CustomerList from "../../components/customer/CustomerList";

const CustomerSearchPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { customers } = useCustomers(searchQuery);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
          Customer Search & Directory
        </h1>
        <p className="text-xs text-gray-600 font-semibold mt-1">
          Search customers assigned to your division by Name, ID, or Phone
        </p>
      </div>

      <CustomerSearch
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showDivisionFilter={false}
        placeholder="Type Customer Name or ID..."
      />

      <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs">
        <CustomerList
          customers={customers}
          onViewCustomer={(cust) => navigate(`/employee/customers/${cust.id}`)}
          onSelectCustomer={(cust) => navigate(`/employee/customers/${cust.id}`)}
        />
      </div>
    </div>
  );
};

export default CustomerSearchPage;
