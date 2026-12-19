import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Lock,
  KeyRound,
  CheckCircle2,
  ArrowRight,
  X,
  AlertCircle,
} from 'lucide-react';
import { ROLE_PERMISSION_DEFINITIONS } from '../data/rolePermissions';

export default function RolePermissionModal() {
  const {
    permissionModalOpen,
    targetPermissionRole,
    setTargetPermissionRole,
    closeRolePermissionModal,
    grantRolePermissionAndLogin,
  } = useAuth();

  const navigate = useNavigate();
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  // Fallback to student if key invalid
  const roleKey = ROLE_PERMISSION_DEFINITIONS[targetPermissionRole] ? targetPermissionRole : 'student';
  const roleConfig = ROLE_PERMISSION_DEFINITIONS[roleKey];
  const RoleIcon = roleConfig.icon;

  useEffect(() => {
    setIsAuthorizing(false);
  }, [permissionModalOpen, targetPermissionRole]);

  if (!permissionModalOpen) return null;

  const handleGrantPermission = () => {
    setIsAuthorizing(true);
    setTimeout(() => {
      const redirectPath = grantRolePermissionAndLogin(roleKey);
      setIsAuthorizing(false);
      navigate(redirectPath);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-7 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={closeRolePermissionModal}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              <KeyRound className="w-3 h-3" />
              <span>Permission Authorization Required</span>
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-white">
            Permission to Login as a <span className="text-cyan-400">{roleConfig.label}</span>
          </h2>

          <p className="text-xs text-slate-300 mt-1 max-w-lg leading-relaxed">
            Please review the permissions and capabilities that will be granted to this authenticated session before proceeding into the {roleConfig.portalName}.
          </p>
        </div>

        {/* Role Quick Selector Tabs */}
        <div className="px-6 pt-4 pb-2 bg-slate-50 border-b border-slate-200 overflow-x-auto">
          <div className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider mb-2">
            Select Role to Request Permission:
          </div>
          <div className="flex items-center gap-1.5 pb-2">
            {Object.keys(ROLE_PERMISSION_DEFINITIONS).map((key) => {
              const item = ROLE_PERMISSION_DEFINITIONS[key];
              const isSelected = key === roleKey;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTargetPermissionRole(key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-200/80 border border-slate-200'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-7 max-h-[60vh] overflow-y-auto space-y-6">
          {/* Identity & Session Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={roleConfig.demoUser.avatar}
                alt={roleConfig.demoUser.name}
                className="w-12 h-12 rounded-2xl object-cover border-2 border-indigo-500 shrink-0 shadow-xs"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{roleConfig.demoUser.name}</h3>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${roleConfig.badgeColor}`}>
                    {roleConfig.badge}
                  </span>
                </div>
                <div className="text-xs text-indigo-600 font-mono mt-0.5">{roleConfig.demoUser.email}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{roleConfig.demoUser.detail}</div>
              </div>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-lg font-bold">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Session Verified</span>
              </span>
            </div>
          </div>

          {/* Granted Permissions List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-mono uppercase text-slate-500 font-bold tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-indigo-600" />
                <span>Permissions Granted for this Role ({roleConfig.permissions.length}):</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Full Role Access</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {roleConfig.permissions.map((p, idx) => (
                <div
                  key={p.id || idx}
                  className="p-3 rounded-xl bg-white border border-slate-200 hover:border-indigo-200 transition-colors flex items-start gap-3 shadow-2xs"
                >
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{p.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{p.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legal / Sandbox Notice */}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Access Scope Notice:</span> {roleConfig.disclaimer} You can change your active role at any time from the navigation menu.
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 sm:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeRolePermissionModal}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isAuthorizing}
            onClick={handleGrantPermission}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02] disabled:opacity-70 disabled:pointer-events-none"
          >
            {isAuthorizing ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Granting Permission &amp; Logging In...</span>
              </>
            ) : (
              <>
                <span>Grant Permission &amp; Login as {roleConfig.label}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
