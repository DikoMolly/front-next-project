"use client";

import { useState } from "react";
import "../../../styles/dashboard.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const GRAPHQL_URL = "https://nestjs-graphql-project.onrender.com/graphql";

interface DepartmentFormProps {
  onDepartmentAdded?: () => void;
}

export default function DepartmentForm({ onDepartmentAdded }: DepartmentFormProps) {
  const [name, setName] = useState("");
  const [subDepartments, setSubDepartments] = useState<string[]>([""]);
  const [loading, setLoading] = useState(false);

  const addSubDepartment = () => {
    setSubDepartments([...subDepartments, ""]);
  };

  const updateSubDepartment = (index: number, value: string) => {
    const updated = [...subDepartments];
    updated[index] = value;
    setSubDepartments(updated);
  };

  const removeSubDepartment = (index: number) => {
    const updated = subDepartments.filter((_, i) => i !== index);
    setSubDepartments(updated);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("You must be logged in to create a department");
      setLoading(false);
      return;
    }

    if (!name.trim()) {
      toast.error("Department name is required");
      setLoading(false);
      return;
    }

    const subDepsInput = subDepartments
      .filter((sub) => sub.trim() !== "")
      .map((sub) => `{ name: "${sub}" }`)
      .join(",");

    const mutation = `
      mutation {
        createDepartment(input: {
          name: "${name.trim()}",
          subDepartments: [${subDepsInput}]
        }) {
          id
          name
          subDepartments {
            id
            name
          }
        }
      }
    `;

    try {
      const res = await fetch(GRAPHQL_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ query: mutation }),
      });

      const data = await res.json();

      if (data.errors) {
        toast.error(data.errors[0].message || "Something went wrong");
      } else {
        toast.success(`Department "${data.data.createDepartment.name}" created successfully`);
        setName("");
        setSubDepartments([""]);
        
        // Call the callback to refresh the list
        if (onDepartmentAdded) {
          onDepartmentAdded();
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error, please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="department-form">
      <h2>Add Department / Sub-Department</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Department Name</label>
        <br />
        <input
          type="text"
          id="name"
          placeholder="Enter department name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <br />

        <label>Sub-Departments</label>
        <br />

        {subDepartments.map((sub, index) => (
          <div key={index} className="sub-department-row">
            <input
              type="text"
              value={sub}
              placeholder="Enter sub-department"
              onChange={(e) => updateSubDepartment(index, e.target.value)}
            />
            {subDepartments.length > 1 && (
              <button
                type="button"
                className="remove-btn"
                onClick={() => removeSubDepartment(index)}
              >
                Remove
              </button>
            )}
          </div>
        ))}

        <div className="buttons">
          <button type="button" className="add-btn" onClick={addSubDepartment}>
            + Add Sub-Department
          </button>

          <br />

          <button type="submit" className="save-btn" disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </form>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}