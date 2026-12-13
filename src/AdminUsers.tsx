import { useEffect, useState, type FormEvent } from 'react';

type Profile = { id: string; name: string; role: string; agency: string };

export default function AdminUsers({ base }: { base: string }) {
  const [users, setUsers] = useState<Profile[]>([]);
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reset, setReset] = useState<{ id: string; password: string } | null>(null);
  const url = base + '/api/admin/users';
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const response = await fetch(url, { credentials: 'include', signal: controller.signal });
      if (!response.ok) throw new Error();
      setUsers(await response.json());
    }
    load().catch(() => { if (!controller.signal.aborted) setMessage('Daftar pengguna gagal dimuat.'); });
    return () => controller.abort();
  }, [url]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSaving(true);
    try {
      const response = await fetch(url, { method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(typeof error.detail === 'string' ? error.detail : 'Periksa isian pengguna.');
      }
      const profile = { id: String(data.username).trim(), name: String(data.name).trim(),
        role: String(data.role).trim(), agency: String(data.agency).trim() };
      setUsers(previous => [...previous, profile]);
      form.reset();
      setVisible(false);
      setMessage('Pengguna berhasil ditambahkan.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Gagal menambahkan pengguna.');
    } finally { setSaving(false); }
  }
  async function resetPassword(id: string) {
    if (!window.confirm(`Reset password untuk ${id}? Semua sesi akun ini akan berakhir.`)) return;
    setSaving(true);
    setReset(null);
    try {
      const response = await fetch(url + '/reset-password', { method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: id }) });
      if (!response.ok) throw new Error();
      const result = await response.json();
      setReset({ id, password: result.password });
      setMessage('');
    } catch { setMessage('Reset gagal dikonfirmasi. Periksa koneksi dan sesi administrator.'); }
    finally { setSaving(false); }
  }

  async function deleteUser(user: Profile) {
    if (!window.confirm(`Hapus akun ${user.name} (${user.id})? Pengguna ini akan keluar dari semua perangkat.`)) return;
    setSaving(true);
    setMessage('');
    try {
      const response = await fetch(url, { method: 'DELETE', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: user.id }) });
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(typeof error?.detail === 'string' ? error.detail : 'Akun belum bisa dihapus.');
      }
      setUsers(previous => previous.filter(item => item.id !== user.id));
      setReset(previous => previous?.id === user.id ? null : previous);
      setMessage(`Akun ${user.name} berhasil dihapus.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Akun belum bisa dihapus.');
    } finally { setSaving(false); }
  }

  return <>
    <h3>Pengguna terdaftar</h3>
    <ul className="registered-users">{users.map(user => (
      <li key={user.id}>
        <strong>{user.name}</strong>
        <span>Username: <b>{user.id}</b></span>
        <span>{user.role} · {user.agency}</span>
        {user.role.toLowerCase() !== 'administrator' && (
          <div className="registered-user-actions">
            <button className="button" disabled={saving} onClick={() => resetPassword(user.id)}>Reset password</button>
            <button className="button delete-user-button" disabled={saving} onClick={() => deleteUser(user)}>Hapus pengguna</button>
          </div>
        )}
        {reset?.id === user.id && <div role="status">
          <p>Password baru untuk {user.id}</p><code>{reset.password}</code>
          <p>Salin dan kirim secara pribadi ke pemilik akun.</p>
          <button className="button" onClick={() => setReset(null)}>Sembunyikan</button>
        </div>}
      </li>
    ))}</ul>
    <form className="admin-user-form" onSubmit={submit}>
      <h3>Tambah pengguna</h3>
      {Object.entries({ username: 'ID login', name: 'Nama', agency: 'Instansi', role: 'Peran' }).map(([key, label]) =>
        <label key={key}>{label}<input name={key} required maxLength={128} list={key === 'role' ? 'account-roles' : undefined} /></label>)}
      <datalist id="account-roles">{Array.from(new Set(['Operator', 'Administrator', ...users.map(user => user.role)])).map(role => <option key={role}>{role}</option>)}</datalist>
      <label>Password baru (minimal 12 karakter)<input name="password" type={visible ? 'text' : 'password'} autoComplete="new-password" minLength={12} maxLength={256} required /></label>
      <label><input type="checkbox" checked={visible} onChange={e => setVisible(e.target.checked)} /> Tampilkan password baru</label>
      <button className="button" disabled={saving}>Tambah pengguna</button>
    </form>
    <p role="status">{message}</p>
  </>;
}
