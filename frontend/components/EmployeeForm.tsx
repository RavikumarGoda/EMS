'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Employee, Department, Role, Status, EmployeeFormData } from '@/types';

const DEPARTMENTS: Department[] = ['Engineering', 'HR', 'Finance', 'Marketing', 'Operations', 'Product', 'Design', 'Sales'];
const ROLE_LABELS: Record<Role, string> = { SUPER_ADMIN: 'Super Admin', HR_MANAGER: 'HR Manager', EMPLOYEE: 'Employee' };

interface Props { isEdit?: boolean; }

export default function EmployeeForm({ isEdit = false }: Props) {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [form, setForm] = useState<EmployeeFormData>({
    name: '', email: '', phone: '', password: '',
    department: 'Engineering', designation: '', salary: 0,
    joiningDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE', role: 'EMPLOYEE', managerId: '',
  });
  const [managers, setManagers] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get('/employees?limit=100').then(({ data }) => setManagers(data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (isEdit && id) {
      api.get(`/employees/${id}`).then(({ data }) => {
        const emp: Employee = data.data;
        setForm({
          name: emp.name, email: emp.email, phone: emp.phone || '',
          department: emp.department, designation: emp.designation,
          salary: emp.salary, joiningDate: emp.joiningDate.split('T')[0],
          status: emp.status, role: emp.role, managerId: emp.managerId || '',
        });
      }).catch(() => {}).finally(() => setFetching(false));
    }
  }, [isEdit, id]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Valid email is required';
    if (form.phone && !/^\+?[\d\s\-()]{7,15}$/.test(form.phone)) e.phone = 'Invalid phone number';
    if (!form.designation.trim()) e.designation = 'Designation is required';
    if (!form.salary || form.salary <= 0) e.salary = 'Valid salary is required';
    if (!isEdit && !form.password) e.password = 'Password is required for new employee';
    if (!isEdit && form.password && form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (!form.joiningDate) e.joiningDate = 'Joining date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = { ...form, managerId: form.managerId || undefined };
      if (isEdit) {
        await api.put(`/employees/${id}`, payload);
        setSuccess('Employee updated successfully!');
        setTimeout(() => router.push(`/employees/${id}`), 1500);
      } else {
        const { data } = await api.post('/employees', payload);
        setSuccess('Employee created successfully!');
        setTimeout(() => router.push(`/employees/${data.data.id}`), 1500);
      }
    } catch (err: any) {
      setErrors({ submit: err.response?.data?.message || 'Operation failed' });
    } finally { setLoading(false); }
  };

  const set = (field: keyof EmployeeFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const canAssignRole = user?.role === 'SUPER_ADMIN';

  if (fetching) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid #6366f1', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button className="btn-secondary" style={{ padding: '0.4rem 0.75rem' }} onClick={() => router.back()}>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </button>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {isEdit ? 'Edit Employee' : 'Add New Employee'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {isEdit ? 'Update employee information' : 'Fill in the details to create a new employee'}
          </p>
        </div>
      </div>

      {success && (
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, padding: '0.875rem 1rem', marginBottom: '1.5rem', color: '#10b981', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          {success}
        </div>
      )}

      {errors.submit && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '0.875rem 1rem', marginBottom: '1.5rem', color: '#ef4444', fontSize: '0.875rem' }}>
          {errors.submit}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: 4, height: 16, background: 'var(--gradient-primary)', borderRadius: 4, display: 'inline-block' }} />
            Personal Information
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {[
              { label: 'Full Name *', field: 'name' as const, type: 'text', placeholder: 'John Doe' },
              { label: 'Email Address *', field: 'email' as const, type: 'email', placeholder: 'john@example.com' },
              { label: 'Phone Number', field: 'phone' as const, type: 'tel', placeholder: '+91-9876543210' },
              ...(isEdit ? [] : [{ label: 'Password *', field: 'password' as const, type: 'password', placeholder: '••••••••' }]),
            ].map(({ label, field, type, placeholder }) => (
              <div key={field}>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
                <input id={`field-${field}`} type={type} className={`input-field ${errors[field] ? 'border-red-500' : ''}`} placeholder={placeholder} value={(form as any)[field] || ''} onChange={set(field)} />
                {errors[field] && <p style={{ color: '#ef4444', fontSize: '0.72rem', marginTop: '0.25rem' }}>{errors[field]}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: 4, height: 16, background: 'var(--gradient-primary)', borderRadius: 4, display: 'inline-block' }} />
            Employment Details
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Department *</label>
              <select id="field-department" className="input-field" value={form.department} onChange={set('department')}>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Designation *</label>
              <input id="field-designation" type="text" className="input-field" placeholder="Senior Engineer" value={form.designation} onChange={set('designation')} />
              {errors.designation && <p style={{ color: '#ef4444', fontSize: '0.72rem', marginTop: '0.25rem' }}>{errors.designation}</p>}
            </div>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Salary (₹) *</label>
              <input id="field-salary" type="number" className="input-field" placeholder="75000" value={form.salary || ''} onChange={e => setForm(f => ({ ...f, salary: parseFloat(e.target.value) || 0 }))} />
              {errors.salary && <p style={{ color: '#ef4444', fontSize: '0.72rem', marginTop: '0.25rem' }}>{errors.salary}</p>}
            </div>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Joining Date *</label>
              <input id="field-joiningDate" type="date" className="input-field" value={form.joiningDate} onChange={set('joiningDate')} />
            </div>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</label>
              <select id="field-status" className="input-field" value={form.status} onChange={set('status')}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            {canAssignRole && (
              <div>
                <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Role</label>
                <select id="field-role" className="input-field" value={form.role} onChange={set('role')}>
                  {(Object.keys(ROLE_LABELS) as Role[]).map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
              </div>
            )}
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Reporting Manager</label>
              <select id="field-managerId" className="input-field" value={form.managerId || ''} onChange={set('managerId')}>
                <option value="">No Manager</option>
                {managers.filter(m => m.id !== id).map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.designation})</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button type="button" className="btn-secondary" onClick={() => router.back()}>Cancel</button>
          <button id="submit-btn" type="submit" className="btn-primary" disabled={loading} style={{ minWidth: 140, justifyContent: 'center' }}>
            {loading ? (
              <>
                <div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', animation: 'spin 0.8s linear infinite' }} />
                Saving...
              </>
            ) : isEdit ? 'Update Employee' : 'Create Employee'}
          </button>
        </div>
      </form>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
