import React from "react";
import EmployeeCard from "./EmployeeCard";
import EmptyState from "../common/EmptyState";
import { UserCheck } from "lucide-react";

const EmployeeList = ({
  employees,
  onEdit,
  onResetPassword,
  onToggleStatus,
  onDelete
}) => {
  if (!employees || employees.length === 0) {
    return (
      <EmptyState
        icon={UserCheck}
        title="No Staff Accounts Found"
        message="No employees match your search or division criteria."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {employees.map((emp) => (
        <EmployeeCard
          key={emp.id}
          employee={emp}
          onEdit={onEdit}
          onResetPassword={onResetPassword}
          onToggleStatus={onToggleStatus}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default EmployeeList;
