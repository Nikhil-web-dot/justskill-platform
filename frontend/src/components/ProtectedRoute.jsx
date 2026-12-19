import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { user } = useAuth();
  const location = useLocation();
  const token = localStorage.getItem('justskill_auth_token');

  if (!user || !token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const portalHome = `/portal/${user.role === 'candidate' ? 'student' : user.role === 'freelancer' ? 'professional' : user.role}`;
    return (
      <div className="min-h-screen pt-32 px-6 py-20 bg-slate-50 text-slate-900 flex items-center justify-center">
        <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 p-8 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-heading font-bold text-slate-900">Portal Access Restricted</h1>
          <p className="text-sm text-slate-600">
            Your account is signed in as <span className="font-semibold capitalize">{user.role}</span> and does not have permission for this portal.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link to={portalHome} className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700">
              Go to My Portal
            </Link>
            <Link to="/" className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200">
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
