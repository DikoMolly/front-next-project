import Link from "next/link";
import "../../../styles/dashboard.css";

export default function Sidebar() {
  return (
    <div className="sidebar">
      <h2>DeptManager Pro</h2>
      <nav>
        <ul>
          <li><Link href="/dashboard">Dashboard</Link></li>
          <li><Link href="/dashboard">Departments</Link></li>
          <li><Link href="/login">Logout</Link></li>
        </ul>
      </nav>
    </div>
  );
}
