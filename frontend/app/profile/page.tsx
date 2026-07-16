'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Employee } from '@/types';

const ROLE_LABELS: Record<string, string> = { SUPER_ADMIN: 'Super Admin', HR_MANAGER: 'HR Manager', EMPLOYEE: 'Employee' };

export default function ProfilePage() {
  const { user } = useAuth();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user?.id) {
      api.get(`/employees/${user.id}`).then(({ data }) => {
        setEmployee(data.data);
        setName(data.data.name);
        setPhone(data.data.phone || '');
      }).catch(() => {}).finally(() => setLoading(false));
    }
  }, [user?.id]);

  const handleSave = async () => {
    if (!employee) return;
    setSaving(true);
    try {
      await api.put(`/employees/${employee.id}`, { name, phone });
      setEmployee(e => e ? { ...e, name, phone } : e);
      setSuccess('Profile updated!');
      setEditMode(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (e: any) {
      alert(e.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #6366f1', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!employee) return null;

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(employee.name)}&background=6366f1&color=fff&size=256&bold=true`;

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1.75rem' }}>My Profile</h1>

      {success && (
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, padding: '0.875rem 1rem', marginBottom: '1.5rem', color: '#10b981', fontSize: '0.875rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          {success}
        </div>
      )}

      {/* Profile header */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Image src={avatarUrl} alt={employee.name} width={96} height={96} style={{ borderRadius: '50%', boxShadow: '0 8px 24px rgba(99,102,241,0.3)' }} unoptimized />
            <div style={{ position: 'absolute', bottom: 4, right: 4, width: 14, height: 14, borderRadius: '50%', background: employee.status === 'ACTIVE' ? '#10b981' : '#ef4444', border: '2px solid var(--bg-card)' }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>{employee.name}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{employee.designation} · {employee.department}</div>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6366f1', background: 'rgba(99,102,241,0.1)', padding: '0.1rem 0.6rem', borderRadius: 99 }}>{employee.employeeId}</span>
              <span className={`badge ${employee.role === 'SUPER_ADMIN' ? 'badge-super-admin' : employee.role === 'HR_MANAGER' ? 'badge-hr' : 'badge-employee'}`}>
                {ROLE_LABELS[employee.role]}
              </span>
            </div>
          </div>
          <button
            className={editMode ? 'btn-secondary' : 'btn-primary'}
            onClick={() => { setEditMode(!editMode); if (editMode) { setName(employee.name); setPhone(employee.phone || ''); } }}
          >
            {editMode ? 'Cancel' : (
              <>
                <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                Edit
              </>
            )}
          </button>
        </div>
      </div>

      {/* Edit form */}
      {editMode && (
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.25rem', borderColor: '#6366f1' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem' }}>Edit Profile</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase' }}>Full Name</label>
              <input id="profile-name" className="input-field" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase' }}>Phone</label>
              <input id="profile-phone" className="input-field" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
          </div>
          <button id="save-profile-btn" className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}

      {/* Details */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Employment Details</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '1rem' }}>These fields are managed by HR / Admin</p>
        {[
          { label: 'Email', value: employee.email },
          { label: 'Phone', value: employee.phone || '—' },
          { label: 'Department', value: employee.department },
          { label: 'Salary', value: `₹${employee.salary.toLocaleString('en-IN')}` },
          { label: 'Joining Date', value: new Date(employee.joiningDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) },
          { label: 'Reporting Manager', value: employee.manager?.name || '—' },
          { label: 'Status', value: employee.status },
        ].map(({ label, value }) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>{label}</span>
            <span style={{ color: 'var(--text-primary)', fontSize: '0.875rem' }}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
