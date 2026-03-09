'use client';

import { useState } from 'react';

export default function AdminUserManager() {
  const [users] = useState([
    { id: 1, name: 'John Teacher', email: 'john@exam.com', role: 'teacher', status: 'active' },
    { id: 2, name: 'Jane Student', email: 'jane@exam.com', role: 'student', className: '10-A', status: 'active' },
    { id: 3, name: 'Bob Student', email: 'bob@exam.com', role: 'student', className: '10-B', status: 'inactive' },
  ]);

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Manage Users</h2>
      <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-700">
            <tr>
              <th className="text-left px-6 py-3 text-slate-300 font-semibold">Name</th>
              <th className="text-left px-6 py-3 text-slate-300 font-semibold">Email</th>
              <th className="text-left px-6 py-3 text-slate-300 font-semibold">Role</th>
              <th className="text-left px-6 py-3 text-slate-300 font-semibold">Status</th>
              <th className="text-center px-6 py-3 text-slate-300 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-700/50">
                <td className="px-6 py-4 text-white">{user.name}</td>
                <td className="px-6 py-4 text-slate-400">{user.email}</td>
                <td className="px-6 py-4 text-slate-400">{user.role}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    user.status === 'active'
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {user.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <button className="text-blue-400 hover:text-blue-300 text-sm mr-3">Edit</button>
                  <button className="text-red-400 hover:text-red-300 text-sm">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
