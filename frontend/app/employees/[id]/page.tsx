'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Employee } from '@/types';

const ROLE_LABELS: Record<string, string> = { SUPER_ADMIN: 'Super Admin', HR_MANAGER: 'HR Manager', EMPLOYEE: 'Employee' };

const InfoRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '0.875rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', flexShrink: 0, marginRight: '1rem' }}>{label}</span>
    <span style={{ color: 'var(--text-primary)', fontSize: '0.875rem', textAlign: 'right' }}>{value || '—'}</span>
  </div>
);

export default function EmployeeDetailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/employees/${id}`).then(({ data }) => setEmployee(data.data)).catch(() => router.push('/employees')).finally(() => setLoading(false));
  }, [id, router]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #6366f1', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!employee) return null;

  const canEdit = user?.role === 'SUPER_ADMIN' || user?.role === 'HR_MANAGER' || user?.id === employee.id;
  const avatarUrl = employee.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(employee.name)}&background=6366f1&color=fff&size=128&bold=true`;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Back */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem' }}>
        <button className="btn-secondary" style={{ padding: '0.4rem 0.75rem' }} onClick={() => router.back()}>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>Employee Profile</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.25rem', alignItems: 'start' }}>
        {/* Left: avatar + quick info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.75rem', textAlign: 'center' }}>
            <Image
              src={avatarUrl} alt={employee.name}
              width={96} height={96}
              style={{ borderRadius: '50%', margin: '0 auto 1rem', display: 'block', boxShadow: '0 8px 24px rgba(99,102,241,0.3)', objectFit: 'cover', aspectRatio: '1/1' }}
              unoptimized
            />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{employee.name}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{employee.designation}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
              <span className={`badge ${employee.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}`}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                {employee.status === 'ACTIVE' ? 'Active' : 'Inactive'}
              </span>
              <span className={`badge ${employee.role === 'SUPER_ADMIN' ? 'badge-super-admin' : employee.role === 'HR_MANAGER' ? 'badge-hr' : 'badge-employee'}`}>
                {ROLE_LABELS[employee.role]}
              </span>
            </div>
            {canEdit && (
              <Link href={`/employees/${employee.id}/edit`}>
                <button className="btn-primary" style={{ width: '100%', marginTop: '1.25rem', justifyContent: 'center' }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  Edit Profile
                </button>
              </Link>
            )}
          </div>

          {/* Employee ID card */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>Employee ID</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{employee.employeeId}</div>
          </div>

          {/* Reportees */}
          {employee.reportees && employee.reportees.length > 0 && (
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.875rem' }}>Direct Reports ({employee.reportees.length})</div>
              {employee.reportees.map(r => (
                <Link key={r.id} href={`/employees/${r.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 8, transition: 'background 0.2s', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(99,102,241,0.08)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <Image src={`https://ui-avatars.com/api/?name=${encodeURIComponent(r.name)}&background=6366f1&color=fff&size=32&bold=true`} alt={r.name} width={28} height={28} style={{ borderRadius: '50%' }} unoptimized />
                    <div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>{r.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{r.designation}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right: details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Contact Information</h3>
            <InfoRow label="Email" value={<a href={`mailto:${employee.email}`} style={{ color: '#6366f1', textDecoration: 'none' }}>{employee.email}</a>} />
            <InfoRow label="Phone" value={employee.phone} />
          </div>

          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Employment Details</h3>
            <InfoRow label="Department" value={employee.department} />
            <InfoRow label="Designation" value={employee.designation} />
            <InfoRow label="Salary" value={`₹${employee.salary.toLocaleString('en-IN')}`} />
            <InfoRow label="Joining Date" value={new Date(employee.joiningDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })} />
            <InfoRow label="Reporting Manager" value={
              employee.manager
                ? <Link href={`/employees/${employee.manager.id}`} style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 500 }}>{employee.manager.name}</Link>
                : <span style={{ color: 'var(--text-muted)' }}>No Manager</span>
            } />
          </div>
        </div>
      </div>
    </div>
  );
}
