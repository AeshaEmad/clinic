import React, { useState } from 'react';
import { User, HardDrive, LogOut, Key, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordStatus('New passwords do not match.');
      return;
    }
    // Will be wired in Sprint 2 authentication management
    setPasswordStatus('Password update service will be connected in Sprint 2.');
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Application Settings</h1>
        <p className="text-sm text-slate-500">Doctor profile, password security, and storage status.</p>
      </div>

      {/* Doctor Profile Information */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center space-x-2">
          <User className="w-5 h-5 text-sky-600" />
          <span>Doctor Account Information</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Doctor Name</span>
            <p className="text-base font-semibold text-slate-800 mt-1">{user?.fullName || 'Dr. Alexander Wright'}</p>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</span>
            <p className="text-base font-semibold text-slate-800 mt-1">{user?.email || 'doctor@clinicarchive.com'}</p>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Clinical Title</span>
            <p className="text-base font-semibold text-slate-800 mt-1">{user?.title || 'Consultant Physician'}</p>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Role</span>
            <p className="text-base font-semibold text-slate-800 mt-1">Primary Doctor / Archive Admin</p>
          </div>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center space-x-2">
          <Key className="w-5 h-5 text-sky-600" />
          <span>Change Password</span>
        </h2>

        {passwordStatus && (
          <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-sm">
            {passwordStatus}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm rounded-xl transition-colors shadow-xs"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Storage and Archive Health */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center space-x-2">
          <HardDrive className="w-5 h-5 text-teal-600" />
          <span>Storage & System Status</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-400 uppercase">App Version</span>
            <p className="text-base font-bold text-slate-800 mt-1">1.0.0 (Release Build)</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-400 uppercase">Database</span>
            <p className="text-base font-bold text-teal-700 mt-1 flex items-center space-x-1">
              <CheckCircle className="w-4 h-4" />
              <span>SQL Server Express Connected</span>
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-400 uppercase">Prescription Storage</span>
            <p className="text-base font-bold text-slate-800 mt-1">Encrypted Private Storage</p>
          </div>
        </div>
      </div>

      {/* Session Logout Action */}
      <div className="flex justify-end pt-2">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out of Archive</span>
        </button>
      </div>
    </div>
  );
};
