"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

type Profile = {
  s_no: number;
  id: string;
  full_name: string;
  phone: string;
  email: string;
  address: string;
  created_at: string;
  updated_at: string;
};

export default function UsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(8); // users per page

  // Fetch users with pagination
  useEffect(() => {
    async function fetchProfiles() {
      setLoading(true);
      const start = (page - 1) * limit;
      const end = start + limit - 1;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("s_no", { ascending: true })
        .range(start, end);

      if (error) {
        console.error("Error fetching profiles:", error);
      } else {
        setUsers(data || []);
      }
      setLoading(false);
    }

    fetchProfiles();
  }, [page, limit]);

  // Search filter (client-side)
  const filteredUsers = users.filter(
    (u) =>
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.toLowerCase().includes(search.toLowerCase())
  );

  const handlePrev = () => setPage((p) => Math.max(1, p - 1));
  const handleNext = () => setPage((p) => p + 1);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-900">
        All Users
      </h1>

      {/* Search & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
        <div className="flex items-center gap-2 bg-[#fff9f9] text-black border rounded-md px-3 py-2 w-full sm:w-72">
          <Search className="text-gray-500" size={18} />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full outline-none text-sm text-black"
          />
        </div>
        <p className="text-gray-700 font-medium text-center sm:text-right">
          Page {page} | Showing {filteredUsers.length} users
        </p>
      </div>

      {/* Table */}
      {loading ? (
        <p className="text-center text-gray-600">Loading users...</p>
      ) : filteredUsers.length === 0 ? (
        <p className="text-center text-gray-600">No users found.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg shadow border border-gray-600">
          <table className="min-w-full text-sm">
            <thead className="bg-blue-900 text-[#fff]">
              <tr>
                <th className="p-2 text-left">S.No</th>
                <th className="p-2 text-left">ID</th>
                <th className="p-2 text-left">Full Name</th>
                <th className="p-2 text-left">Phone</th>
                <th className="p-2 text-left">Email</th>
                <th className="p-2 text-left">Address</th>
                <th className="p-2 text-left">Created At</th>
                <th className="p-2 text-left">Updated At</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user, i) => (
                <tr
                  key={user.s_no}
                  className={`${
                    i % 2 === 0 ? "bg-gray-600" : "bg-[#2e2121]"
                  } hover:bg-[#f12525] transition`}
                >
                  <td className="p-2">{user.s_no}</td>
                  <td className="p-2 truncate max-w-[150px]">{user.id}</td>
                  <td className="p-2">{user.full_name || "—"}</td>
                  <td className="p-2">{user.phone || "—"}</td>
                  <td className="p-2">{user.email || "—"}</td>
                  <td className="p-2">{user.address || "—"}</td>
                  <td className="p-2">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-2">
                    {new Date(user.updated_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-center items-center mt-6 gap-4">
        <button
          onClick={handlePrev}
          disabled={page === 1}
          className="flex items-center gap-1 bg-blue-900 text-white px-4 py-2 rounded-lg disabled:opacity-50"
        >
          <ChevronLeft size={18} /> Prev
        </button>
        <span className="text-gray-700 font-medium">Page {page}</span>
        <button
          onClick={handleNext}
          className="flex items-center gap-1 bg-blue-900 text-white px-4 py-2 rounded-lg"
        >
          Next <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
