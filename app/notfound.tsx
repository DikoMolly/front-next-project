"use client";

import Link from "next/link";
import { FC } from "react";


const NotFound: FC = () => {
  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h1>404 - Page Not Found</h1>
      <p>Sorry, we couldn’t find the page you’re looking for.</p>
      <Link 
        href="/" 
        style={{ marginTop: 20, display: "inline-block", padding: "10px 20px", background: "#0070f3", color: "#fff", borderRadius: 5, textDecoration: "none" }}
      >
        Go Home
      </Link>
    </div>
  );
};

export default NotFound;
