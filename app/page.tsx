import Link from "next/link";
import "../styles/globals.css";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-r from-blue-100 to-purple-200 container">
      <div className="text-center p-16 bg-white rounded-xl shadow-lg max-w-xl">
        <h1 className="text-4xl font-extrabold mb-4 welcome">
          Welcome to Department Manager Pro
        </h1>
        <p className="mb-6 text-lg text-gray-700 organize">
          Organize your company efficiently and securely. With our platform, you can manage departments, add sub-departments, and track everything in one place.
        </p>
       
        <p className="mb-6 font-medium text-gray-800">
          Ready to organize your team like a pro? Click below to login and get started!
        </p>
        <Link href="/login">
          <button className="px-8 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition go-too">
            Go to Login
          </button>
        </Link>
      </div>
    </div>
  );
}
