"use client";

import { useState } from "react";
import DepartmentForm from "./DepartmentForm";
import DepartmentList from "./DepartmentList";

export default function DepartmentPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleDepartmentAdded = () => {

    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div>
      <DepartmentForm onDepartmentAdded={handleDepartmentAdded} />
      <DepartmentList key={refreshTrigger} refreshTrigger={refreshTrigger} />
    </div>
  );
}