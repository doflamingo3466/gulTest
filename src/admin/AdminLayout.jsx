import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Users,
  Tag,
  Mail,
  Star,
  PencilLine,
  LogOut,
  ExternalLink,
} from '../components/Icons';
import { useStore } from '../context/FirebaseStoreContext';
import { useRef, useState } from 'react';
export default function AdminLayout() {
  const { adminLogout, db, setDb } = useStore();
  const backupInput = useRef(null);
  const [backupMessage, setBackupMessage] = useState('');
  function exportBackup() {
    try {
      const payload = { schemaVersion: 1, exportedAt: new Date().toISOString(), store: db };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gul-muhammad-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMessage('Backup exported successfully.');
    } catch {
      setBackupMessage('Could not export backup in this browser.');
    }
  }
  function importBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const incoming = parsed?.schemaVersion === 1 ? parsed.store : null;
        if (
          !incoming ||
          !Array.isArray(incoming.products) ||
          !Array.isArray(incoming.orders) ||
          !Array.isArray(incoming.users)
        )
          throw new Error('Invalid backup');
        if (!window.confirm('Restore this backup? Current store data will be replaced.')) return;
        setDb(incoming);
        setBackupMessage('Backup restored. Refresh the workspace if any panel looks stale.');
      } catch {
        setBackupMessage('This backup file is invalid or unsupported.');
      } finally {
        event.target.value = '';
      }
    };
    reader.onerror = () => setBackupMessage('Could not read the selected backup.');
    reader.readAsText(file);
  }
  const nav = useNavigate();
  const theme = 'light';
  return (
    <div className={`admin-shell ${theme === 'dark' ? 'admin-theme-dark' : 'admin-theme-light'}`}>
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src="/assets/gul-muhammad-symbol-light.png" alt="" />
          GUL MUHAMMAD<small>SHOEMAKERS OPERATIONS</small>
        </div>
        <span className="admin-nav-label">WORKSPACE</span>
        <NavLink end to="/admin">
          <LayoutDashboard /> Overview
        </NavLink>
        <NavLink to="/admin/products">
          <Package /> Catalog & Stock
        </NavLink>
        <NavLink to="/admin/orders">
          <ClipboardList /> Orders & Status
        </NavLink>
        <NavLink to="/admin/customers">
          <Users /> Customers
        </NavLink>
        <NavLink to="/admin/coupons">
          <Tag /> Coupons & Ribbon
        </NavLink>
        <NavLink to="/admin/messages">
          <Mail /> Contact Messages
        </NavLink>
        <NavLink to="/admin/reviews">
          <Star /> Customer Reviews
        </NavLink>
        <NavLink to="/admin/website">
          <PencilLine /> Website Content
        </NavLink>
        <div className="admin-side-bottom">
          <span className="admin-appearance-note">Store operations</span>
          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink /> View Storefront
          </a>
          <button
            onClick={() => {
              adminLogout();
              nav('/admin/login');
            }}
          >
            <LogOut /> Sign Out
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-top">
          <span>GUL MUHAMMAD / OPERATIONS</span>
          <div className="admin-backup-actions">
            <button type="button" onClick={exportBackup}>
              Export Backup
            </button>
            <button type="button" onClick={() => backupInput.current?.click()}>
              Restore Backup
            </button>
            <input
              ref={backupInput}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={importBackup}
            />
            <b>SHOEMAKERS ADMIN</b>
          </div>
          {backupMessage && <small role="status">{backupMessage}</small>}
        </header>
        <Outlet />
      </main>
    </div>
  );
}
