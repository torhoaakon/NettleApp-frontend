import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import { apiFetch, fetchJson } from '../api/client';

const PAGE_SIZE = 20;

function AdminRoleManager({ onClose, setTopBarWidget }) {
  const { getAccessTokenSilently } = useAuth0();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / PAGE_SIZE)),
    [total]
  );

  const refreshUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (roleFilter) params.set('role_id', roleFilter);
      params.set('limit', PAGE_SIZE);
      params.set('offset', (page - 1) * PAGE_SIZE);
      const data = await fetchJson(
        getAccessTokenSilently,
        `/user?${params.toString()}`
      );
      setUsers(data.users || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load users', err);
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [getAccessTokenSilently, search, roleFilter, page]);

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchJson(getAccessTokenSilently, '/roles');
        setRoles(data || []);
      } catch (err) {
        console.error('Failed to load roles', err);
      }
    })();
  }, [getAccessTokenSilently]);

  useEffect(() => {
    setTopBarWidget && setTopBarWidget(<div className="admin-topbar">User role admin</div>);
  }, [setTopBarWidget]);

  const availableRolesFor = (user) => {
    const assigned = new Set((user.roles || []).map((r) => r.id));
    return roles.filter((role) => !assigned.has(role.id));
  };

  const handleAssign = async (userId, roleId) => {
    if (!roleId) return;
    try {
      await apiFetch(getAccessTokenSilently, `/user/${userId}/roles/${roleId}`, {
        method: 'POST',
      });
      refreshUsers();
    } catch (err) {
      console.error('Failed to assign role', err);
      setError('Failed to assign role');
    }
  };

  const handleRevoke = async (userId, roleId) => {
    try {
      await apiFetch(getAccessTokenSilently, `/user/${userId}/roles/${roleId}`, {
        method: 'DELETE',
      });
      refreshUsers();
    } catch (err) {
      console.error('Failed to revoke role', err);
      setError('Failed to revoke role');
    }
  };

  const roleOptions = roles.map((role) => (
    <option key={role.id} value={role.id}>{role.name}</option>
  ));

  return (
    <div className="rounded-xl bg-surface p-4 shadow-sm ring-1 ring-border/70">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-muted">User Roles</h2>
          <p className="text-sm text-muted/70">Manage assignments and filter by role.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search email or subject"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="w-56 rounded-lg border border-border/80 bg-white px-3 py-2 text-sm text-muted shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <select
            value={roleFilter}
            onChange={(e) => {
              setPage(1);
              setRoleFilter(e.target.value);
            }}
            className="rounded-lg border border-border/80 bg-white px-3 py-2 text-sm text-muted shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">All roles</option>
            {roleOptions}
          </select>
          <button
            type="button"
            onClick={refreshUsers}
            disabled={loading}
            className="inline-flex items-center rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 active:brightness-90 disabled:opacity-60"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center rounded-md border border-border/80 px-3 py-2 text-sm font-semibold text-muted shadow-sm transition hover:bg-border/70"
          >
            Back
          </button>
        </div>
      </div>
      {error && <div className="mt-3 rounded-md bg-warning/10 px-3 py-2 text-sm text-warning">{error}</div>}
      {loading ? (
        <div className="admin-loading py-6 text-muted">Loading…</div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-lg border border-border/80 shadow-sm">
          <table className="min-w-full border-collapse bg-white text-left text-sm text-muted">
            <thead className="bg-border/60 text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Roles</th>
                <th className="px-4 py-3 font-semibold">Assign</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-border/80">
                  <td className="px-4 py-3 align-top">
                    <div className="flex items-center gap-3">
                      {user.picture && (
                        <img
                          src={user.picture}
                          alt={user.name || user.email || 'User'}
                          className="h-10 w-10 rounded-full border border-border/80 object-cover"
                        />
                      )}
                      <div>
                        <div className="text-sm font-semibold text-muted">
                          {user.name || '(no name)'}
                        </div>
                        <div className="text-xs text-muted/80">
                          {user.email || '(no email)'}
                        </div>
                        <div className="mt-1 text-xs text-muted/70">
                          {user.auth_provider} | {user.auth_subject}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="flex flex-wrap items-center gap-2">
                      {(user.roles || []).map((role) => (
                        <span
                          key={role.id}
                          className="inline-flex items-center gap-1 rounded-full bg-border/60 px-3 py-1 text-xs font-semibold text-muted shadow-sm"
                        >
                          {role.name}
                          <button
                            type="button"
                            onClick={() => handleRevoke(user.id, role.id)}
                            title="Revoke role"
                            className="text-muted/70 hover:text-primary"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      {!(user.roles || []).length && (
                        <span className="text-xs text-muted/60">No roles</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <select
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value) handleAssign(user.id, value);
                        e.target.value = '';
                      }}
                      defaultValue=""
                      className="w-full rounded-lg border border-border/80 bg-white px-3 py-2 text-sm text-muted shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                      <option value="">Select role</option>
                      {availableRolesFor(user).map((role) => (
                        <option key={role.id} value={role.id}>{role.name}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
        <span>Page {page} of {totalPages}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="inline-flex items-center rounded-md border border-border/80 px-3 py-1 text-sm font-semibold text-muted shadow-sm transition hover:bg-border/70 disabled:opacity-50"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="inline-flex items-center rounded-md border border-border/80 px-3 py-1 text-sm font-semibold text-muted shadow-sm transition hover:bg-border/70 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminRoleManager;
