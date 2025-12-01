"use client";

import { useState, useEffect } from "react";
import "../../../styles/dashboard.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface SubDepartment {
  id: number;
  name: string;
}

interface Department {
  id: number;
  name: string;
  subDepartments: SubDepartment[];
}

interface DepartmentNode {
  id: number;
  name: string;
  children: DepartmentNode[];
}

interface Meta {
  total: number;
  page: number;
  lastPage: number;
}

interface DepartmentListProps {
  refreshTrigger?: number;
}

export default function DepartmentList({ refreshTrigger = 0 }: DepartmentListProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, lastPage: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [selectedDept, setSelectedDept] = useState<DepartmentNode | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deptToDelete, setDeptToDelete] = useState<DepartmentNode | null>(null);

  const toggle = (id: number) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openEditModal = (dept: DepartmentNode) => {
    setSelectedDept(dept);
    setEditName(dept.name);
    setShowModal(true);
  };

  const openDeleteConfirm = (dept: DepartmentNode) => {
    setDeptToDelete(dept);
    setShowDeleteConfirm(true);
  };

  const handleSave = async () => {
    if (!editName.trim()) {
      toast.error("Department name cannot be empty");
      return;
    }

    if (!selectedDept) {
      toast.error("No department selected");
      return;
    }

    setIsSaving(true);

    const mutation = `
      mutation {
        updateDepartment(input: { id: ${selectedDept.id}, name: "${editName.trim()}" }) {
          id
          name
        }
      }
    `;

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("You must be logged in to update a department");
        setIsSaving(false);
        return;
      }

      const res = await fetch("https://nestjs-graphql-project.onrender.com/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ query: mutation }),
      });

      const data = await res.json();

      if (data.errors) {
        toast.error(data.errors[0].message || "Failed to update department");
      } else {
        toast.success(`Department updated to "${data.data.updateDepartment.name}"`);
        setShowModal(false);
        fetchDepartments(currentPage);
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error, please try again");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deptToDelete) {
      toast.error("No department selected for deletion");
      return;
    }

    setIsDeleting(true);

    const mutation = `
      mutation {
        deleteDepartment(id: ${deptToDelete.id})
      }
    `;

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("You must be logged in to delete a department");
        setIsDeleting(false);
        return;
      }

      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ query: mutation }),
      });

      const data = await res.json();

      if (data.errors) {
        toast.error(data.errors[0].message || "Failed to delete department");
      } else {
        toast.success(`Department "${deptToDelete.name}" deleted successfully`);
        setShowDeleteConfirm(false);
        setDeptToDelete(null);
        setCurrentPage(1);
        fetchDepartments(1);
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error, please try again");
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setDeptToDelete(null);
  };

  const fetchDepartments = async (page: number = 1) => {
    setLoading(true);

    const query = `
      query {
        getDepartments(page: ${page}) {
          data {
            id
            name
            subDepartments {
              id
              name
            }
          }
          meta {
            total
            page
            lastPage
          }
        }
      }
    `;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:4000/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { "Authorization": `Bearer ${token}` }),
        },
        body: JSON.stringify({ query }),
      });

      const json = await res.json();

      if (json.errors) {
        console.error(json.errors);
      } else {
        setDepartments(json.data.getDepartments.data);
        setMeta(json.data.getDepartments.meta);
      }
    } catch (err) {
      console.error("Error fetching departments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments(currentPage);
  }, [refreshTrigger, currentPage]);

  const buildHierarchy = (): DepartmentNode[] => {
    return departments.map((dept) => ({
      id: dept.id,
      name: dept.name,
      children:
        dept.subDepartments?.map((sub) => ({
          id: sub.id,
          name: sub.name,
          children: [],
        })) || [],
    }));
  };

  const hierarchy = buildHierarchy();

  const renderRows = (list: DepartmentNode[], depth = 0): JSX.Element[] => {
    return list.flatMap((dept) => {
      const hasChildren = dept.children.length > 0;

      const row = (
        <tr key={`dept-${dept.id}-${depth}`}>
          <td style={{ paddingLeft: `${depth * 20}px` }}>
            {hasChildren ? (
              <button className="expand-btn" onClick={() => toggle(dept.id)}>
                {expanded[dept.id] ? "▾" : "▸"}
              </button>
            ) : (
              <span style={{ paddingRight: "18px" }} />
            )}
            {dept.name}
          </td>
          <td>
            {dept.children.length
              ? dept.children.map((c) => c.name).join(", ")
              : "None"}
          </td>
          <td>
            <button className="edit-btn" onClick={() => openEditModal(dept)}>
              Edit
            </button>
            <button
              className="delete-btn"
              onClick={() => openDeleteConfirm(dept)}
              disabled={isDeleting}
            >
              Delete
            </button>
          </td>
        </tr>
      );

      if (hasChildren && expanded[dept.id]) {
        return [row, ...renderRows(dept.children, depth + 1)];
      }

      return [row];
    });
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < meta.lastPage) setCurrentPage(currentPage + 1);
  };

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
  };

  const generatePageNumbers = () => {
    const pages = [];
    const maxPages = 5;
    let start = Math.max(1, currentPage - Math.floor(maxPages / 2));
    const end = Math.min(meta.lastPage, start + maxPages - 1);

    if (end - start < maxPages - 1) {
      start = Math.max(1, end - maxPages + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  if (loading && departments.length === 0) return <p>Loading departments...</p>;

  return (
    <div className="department-list">
      <h2>Departments</h2>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Sub-Departments</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>{renderRows(hierarchy)}</tbody>
      </table>

      <div className="pagination">
        <button
          className="pagination-btn"
          onClick={handlePreviousPage}
          disabled={currentPage === 1 || loading}
        >
          ← Previous
        </button>

        <div className="pagination-numbers">
          {currentPage > 1 && (
            <>
              <button
                className="pagination-number"
                onClick={() => handlePageClick(1)}
              >
                1
              </button>
              {generatePageNumbers()[0] > 2 && <span className="pagination-ellipsis">...</span>}
            </>
          )}

          {generatePageNumbers().map((page) => (
            <button
              key={page}
              className={`pagination-number ${currentPage === page ? "active" : ""}`}
              onClick={() => handlePageClick(page)}
              disabled={loading}
            >
              {page}
            </button>
          ))}

          {currentPage < meta.lastPage && (
            <>
              {generatePageNumbers()[generatePageNumbers().length - 1] < meta.lastPage - 1 && (
                <span className="pagination-ellipsis">...</span>
              )}
              <button
                className="pagination-number"
                onClick={() => handlePageClick(meta.lastPage)}
              >
                {meta.lastPage}
              </button>
            </>
          )}
        </div>

        <button
          className="pagination-btn"
          onClick={handleNextPage}
          disabled={currentPage === meta.lastPage || loading}
        >
          Next →
        </button>
      </div>

      <div className="pagination-info">
        Page {meta.page} of {meta.lastPage} | Total: {meta.total} departments
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Edit Department</h3>

            <label>Name</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />

            <div className="modal-buttons">
              <button className="cancel-btn" onClick={() => setShowModal(false)} disabled={isSaving}>
                Cancel
              </button>
              <button className="save-btn save-edit" onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && deptToDelete && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirm Delete</h3>

            <p>
              Are you sure you want to delete <strong>{deptToDelete.name}</strong>? This action cannot be undone.
            </p>

            <div className="modal-buttons">
              <button
                className="cancel-btn"
                onClick={cancelDelete}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                className="delete-btn"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}
