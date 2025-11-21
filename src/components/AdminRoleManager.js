import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import { apiFetch, fetchJson } from '../api/client';
import './AdminRoleManager.css';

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
    <div className="admin-role-manager">
      <div className="admin-header">
        <h2>User Roles</h2>
        <div className="admin-actions">
          <input
            type="search"
            placeholder="Search email or subject"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <select
            value={roleFilter}
            onChange={(e) => {
              setPage(1);
              setRoleFilter(e.target.value);
            }}
          >
            <option value="">All roles</option>
            {roleOptions}
          </select>
          <button type="button" onClick={refreshUsers} disabled={loading}>
            Refresh
          </button>
          <button type="button" onClick={onClose}>
            Back
          </button>
        </div>
      </div>
      {error && <div className="admin-error">{error}</div>}
      {loading ? (
        <div className="admin-loading">Loading…</div>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Roles</th>
              <th>Assign</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="user-ident">
                    {user.picture && (
                      <img
                        src={user.picture}
                        alt={user.name || user.email || 'User'}
                        className="user-avatar"
                      />
                    )}
                    <div>
                      <div className="user-name">{user.name || '(no name)'}</div>
                      <div className="user-email">{user.email || '(no email)'}</div>
                    </div>
                  </div>
                  <div className="user-auth">
                    <div className="user-subject">{user.auth_provider} | {user.auth_subject}</div>
                  </div>
                </td>
                <td>
                  <div className="role-chips">
                    {(user.roles || []).map((role) => (
                      <span key={role.id} className="role-chip">
                        {role.name}
                        <button
                          type="button"
                          onClick={() => handleRevoke(user.id, role.id)}
                          title="Revoke role"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    {!(user.roles || []).length && <span className="muted">No roles</span>}
                  </div>
                </td>
                <td>
                  <select
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value) handleAssign(user.id, value);
                      e.target.value = '';
                    }}
                    defaultValue=""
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
      )}
      <div className="pagination">
        <span>Page {page} of {totalPages}</span>
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
        >
          Prev
        </button>
        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default AdminRoleManager;
