"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/login.css";

const GRAPHQL_URL = "https://nestjs-graphql-project.onrender.com/graphql";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const query = `
      mutation {
        login(input: { username: "${username}", password: "${password}" })
      }
    `;

    try {
      const res = await fetch(GRAPHQL_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();

      if (data.errors) {
        toast.error(data.errors[0].message || "Login failed", {
          position: "top-right",
        });
      } else {
        const token = data.data.login;
        localStorage.setItem("token", token);

        toast.success("Login successful!", {
          position: "top-right",
        });

        setTimeout(() => {
          router.push("/dashboard");
        }, 1500); // Delay to allow toast to show
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error, please try again", {
        position: "top-right",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToastContainer />

      <div className="login-container">
        <div className="login-box">
          <h2>Login</h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />

            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
