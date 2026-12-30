import React, { useState, useEffect, useCallback } from 'react'
import { fetchBusinesses } from '../business/api'
import { BusinessDto } from '../business/types'
import { fetchShops } from '../shop/api'
import { ShopDto } from '../shop/types'
import {
  fetchUsers,
  createUser,
  assignManager,
  removeManager,
  fetchAttendantProfiles,
  createAttendantProfile
} from './api'
import { UserDto, AttendantProfileDto } from './types'
import { useAuth } from '../../hooks/useAuth'
import { ApiError } from '../../utils/fetchWithCookies'

/**
 * Phase 3 administration: user accounts, shop manager assignment and
 * attendant profiles. All three are business-owner only on the backend
 * (UserService.requireOwner / ShopService owner checks), mirrored here.
 */
export const UsersFeature = () => {
  const { role, loading: authLoading } = useAuth()
  const isOwner = role === 'OWNER'

  const [businesses, setBusinesses] = useState<BusinessDto[]>([])
  const [businessId, setBusinessId] = useState<number | null>(null)
  const [shops, setShops] = useState<ShopDto[]>([])
  const [users, setUsers] = useState<UserDto[]>([])
  const [selectedShopId, setSelectedShopId] = useState<number | null>(null)
  const [profiles, setProfiles] = useState<AttendantProfileDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Create-user form
  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newRole, setNewRole] = useState<'MANAGER' | 'EMPLOYEE'>('EMPLOYEE')
  const [newShopId, setNewShopId] = useState<number | ''>('')
  const [submittingUser, setSubmittingUser] = useState(false)

  // Manager assignment
  const [managerUserId, setManagerUserId] = useState<number | ''>('')
  const [submittingManager, setSubmittingManager] = useState(false)

  // Attendant profile form
  const [attendantUserId, setAttendantUserId] = useState<number | ''>('')
  const [attendantPin, setAttendantPin] = useState('')
  const [submittingAttendant, setSubmittingAttendant] = useState(false)

  // Businesses for the selector
  useEffect(() => {
    fetchBusinesses().then(
      (data) => setBusinesses(Array.isArray(data) ? data : []),
      (err) => setError(err instanceof ApiError ? err.message : 'Failed to fetch businesses')
    )
  }, [])

  // Shops + users for the selected business
  useEffect(() => {
    if (businessId === null || !isOwner) {
      setShops([])
      setUsers([])
      return
    }
    setLoading(true)
    setError(null)
    Promise.all([
      fetchShops(businessId).catch(() => [] as ShopDto[]),
      fetchUsers(businessId).catch(() => [] as UserDto[])
    ]).then(([shopData, userData]) => {
      setShops(Array.isArray(shopData) ? shopData : [])
      setUsers(Array.isArray(userData) ? userData : [])
      setLoading(false)
    })
  }, [businessId, isOwner])

  // Attendant profiles for the selected shop
  useEffect(() => {
    if (selectedShopId === null || !isOwner) {
      setProfiles([])
      return
    }
    fetchAttendantProfiles(selectedShopId).then(
      (data) => setProfiles(Array.isArray(data) ? data : []),
      (err) => setError(err instanceof ApiError ? err.message : 'Failed to fetch attendant profiles')
    )
  }, [selectedShopId, isOwner])

  const refreshUsers = useCallback(() => {
    if (businessId === null) return
    fetchUsers(businessId).then(
      (data) => setUsers(Array.isArray(data) ? data : []),
      () => undefined
    )
  }, [businessId])

  const refreshShops = useCallback(() => {
    if (businessId === null) return
    fetchShops(businessId).then(
      (data) => setShops(Array.isArray(data) ? data : []),
      () => undefined
    )
  }, [businessId])

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (businessId === null) {
      setError('Select a business first')
      return
    }
    if (newShopId === '') {
      setError('Select a shop for this account')
      return
    }
    if (!newUsername.trim()) {
      setError('Username is required')
      return
    }
    if (!newPassword) {
      setError('Password is required')
      return
    }
    setError(null)
    setSuccess(null)
    setSubmittingUser(true)
    try {
      const created = await createUser({
        username: newUsername.trim(),
        password: newPassword,
        role: newRole,
        businessId,
        shopId: newShopId
      })
      setUsers((prev) => [...prev, created])
      setNewUsername('')
      setNewPassword('')
      setSuccess(`Account "${created.username}" (${created.role}) created.`)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to the server. Please try again later.'
      )
    } finally {
      setSubmittingUser(false)
    }
  }

  const handleAssignManager = async () => {
    if (selectedShopId === null || managerUserId === '') {
      setError('Select a shop and a user to assign as manager')
      return
    }
    setError(null)
    setSuccess(null)
    setSubmittingManager(true)
    try {
      await assignManager(selectedShopId, managerUserId)
      setSuccess('Shop manager assigned.')
      refreshShops()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to the server. Please try again later.'
      )
    } finally {
      setSubmittingManager(false)
    }
  }

  const handleRemoveManager = async () => {
    const shop = shops.find((s) => s.shopId === selectedShopId)
    if (!shop || shop.managerUserId == null) {
      setError('This shop has no assigned manager to remove')
      return
    }
    setError(null)
    setSuccess(null)
    setSubmittingManager(true)
    try {
      await removeManager(selectedShopId!, shop.managerUserId)
      setSuccess('Shop manager assignment removed.')
      refreshShops()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to the server. Please try again later.'
      )
    } finally {
      setSubmittingManager(false)
    }
  }

  const handleCreateAttendant = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedShopId === null) {
      setError('Select a shop first')
      return
    }
    if (attendantUserId === '') {
      setError('Select a user for this attendant profile')
      return
    }
    if (!attendantPin.trim()) {
      setError('PIN is required')
      return
    }
    setError(null)
    setSuccess(null)
    setSubmittingAttendant(true)
    try {
      const created = await createAttendantProfile({
        userId: attendantUserId,
        shopId: selectedShopId,
        pin: attendantPin.trim()
      })
      setProfiles((prev) => [...prev, created])
      setAttendantUserId('')
      setAttendantPin('')
      setSuccess(
        `Attendant profile created for ${created.username ?? `user ${created.userId}`}.`
      )
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to the server. Please try again later.'
      )
    } finally {
      setSubmittingAttendant(false)
    }
  }

  const usernameFor = (userId: number) =>
    users.find((u) => u.userId === userId)?.username ?? `User ${userId}`
  const shopName = (id: number) => shops.find((s) => s.shopId === id)?.name ?? `Shop ${id}`
  const selectedShop = shops.find((s) => s.shopId === selectedShopId)

  if (authLoading) {
    return (
      <div className="page">
        <h2 className="page-title">Users &amp; Staff</h2>
        <div className="loading" role="status">Checking access…</div>
      </div>
    )
  }

  if (!isOwner) {
    return (
      <div className="page">
        <h2 className="page-title">Users &amp; Staff</h2>
        <div className="empty">
          <p className="empty-title">Owner access required</p>
          <p className="empty-description">
            User accounts, shop manager assignment and attendant profiles are managed by
            the Business Owner.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <h2 className="page-title">Users &amp; Staff</h2>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      <section className="section">
        <h3 className="section-title">Business Context</h3>
        <div className="form-group">
          <label className="label" htmlFor="users-business">Business</label>
          <select
            id="users-business"
            className="select"
            value={businessId ?? ''}
            onChange={(e) => {
              setBusinessId(e.target.value ? parseInt(e.target.value, 10) : null)
              setSelectedShopId(null)
              setNewShopId('')
            }}
          >
            <option value="">-- Select Business --</option>
            {businesses.map((b) => (
              <option key={b.businessId} value={b.businessId}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {businessId !== null && (
        <>
          <section className="section">
            <h3 className="section-title">User Accounts</h3>
            <p className="hint mb-4">
              Accounts are created for a specific shop with the MANAGER or EMPLOYEE role.
              Passwords are hashed (BCrypt) and never displayed.
            </p>
            {loading ? (
              <div className="loading" role="status">Loading accounts…</div>
            ) : users.length === 0 ? (
              <div className="empty mb-4">
                <p className="empty-title">No accounts yet</p>
                <p className="empty-description">Create the first shop account below.</p>
              </div>
            ) : (
              <div className="table-wrap mb-4">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Username</th>
                      <th scope="col">Role</th>
                      <th scope="col">Shop</th>
                      <th scope="col">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.userId}>
                        <td>{u.username}</td>
                        <td>
                          <span
                            className={
                              u.role === 'OWNER' ? 'badge badge-warning' : 'badge'
                            }
                          >
                            {u.role}
                          </span>
                        </td>
                        <td>{u.shopId != null ? shopName(u.shopId) : '—'}</td>
                        <td className="caption">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <form className="form" onSubmit={handleCreateUser} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label className="label" htmlFor="user-username">
                    Username <span className="required">*</span>
                  </label>
                  <input
                    id="user-username"
                    className="input"
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="e.g. anna"
                    disabled={submittingUser || shops.length === 0}
                    autoComplete="off"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="label" htmlFor="user-password">
                    Password <span className="required">*</span>
                  </label>
                  <input
                    id="user-password"
                    className="input"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Initial password"
                    disabled={submittingUser || shops.length === 0}
                    autoComplete="new-password"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="label" htmlFor="user-role">Role</label>
                  <select
                    id="user-role"
                    className="select"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as 'MANAGER' | 'EMPLOYEE')}
                    disabled={submittingUser}
                  >
                    <option value="EMPLOYEE">EMPLOYEE</option>
                    <option value="MANAGER">MANAGER</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="label" htmlFor="user-shop">
                    Shop <span className="required">*</span>
                  </label>
                  <select
                    id="user-shop"
                    className="select"
                    value={newShopId}
                    onChange={(e) =>
                      setNewShopId(e.target.value ? parseInt(e.target.value, 10) : '')
                    }
                    disabled={submittingUser || shops.length === 0}
                  >
                    <option value="">-- Select Shop --</option>
                    {shops.map((s) => (
                      <option key={s.shopId} value={s.shopId}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingUser || shops.length === 0}
                >
                  {submittingUser ? 'Creating…' : 'Create Account'}
                </button>
                {shops.length === 0 && (
                  <span className="hint" style={{ marginLeft: '12px' }}>
                    Create a shop first (Shops screen).
                  </span>
                )}
              </div>
            </form>
          </section>

          <section className="section">
            <h3 className="section-title">Shop Manager Assignment</h3>
            <p className="hint mb-4">
              The owner has ultimate authority; a MANAGER or EMPLOYEE account can be
              assigned as a shop&rsquo;s manager. Owners cannot be assigned as managers.
            </p>
            <div className="form-row">
              <div className="form-group">
                <label className="label" htmlFor="manager-shop">Shop</label>
                <select
                  id="manager-shop"
                  className="select"
                  value={selectedShopId ?? ''}
                  onChange={(e) =>
                    setSelectedShopId(e.target.value ? parseInt(e.target.value, 10) : null)
                  }
                  disabled={shops.length === 0}
                >
                  <option value="">-- Select Shop --</option>
                  {shops.map((s) => (
                    <option key={s.shopId} value={s.shopId}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="label" htmlFor="manager-user">Assign as manager</label>
                <select
                  id="manager-user"
                  className="select"
                  value={managerUserId}
                  onChange={(e) =>
                    setManagerUserId(e.target.value ? parseInt(e.target.value, 10) : '')
                  }
                  disabled={submittingManager || users.length === 0}
                >
                  <option value="">-- Select User --</option>
                  {users
                    .filter((u) => u.role !== 'OWNER')
                    .map((u) => (
                      <option key={u.userId} value={u.userId}>
                        {u.username} ({u.role})
                      </option>
                    ))}
                </select>
              </div>
            </div>
            {selectedShop && (
              <div className="banner mt-4">
                <span>
                  Current manager:{' '}
                  <strong>
                    {selectedShop.managerUserId != null
                      ? usernameFor(selectedShop.managerUserId)
                      : 'None assigned'}
                  </strong>
                </span>
                <span className="spacer caption">{selectedShop.name}</span>
              </div>
            )}
            <div className="row mt-4">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAssignManager}
                disabled={submittingManager || selectedShopId === null || managerUserId === ''}
              >
                {submittingManager ? 'Saving…' : 'Assign Manager'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleRemoveManager}
                disabled={
                  submittingManager ||
                  selectedShopId === null ||
                  selectedShop?.managerUserId == null
                }
              >
                Remove Current Manager
              </button>
            </div>
          </section>

          <section className="section">
            <h3 className="section-title">Attendant Profiles</h3>
            <p className="hint mb-4">
              Attendant profiles give a user a shop PIN for shop-floor use. PINs are
              hashed (BCrypt) and never displayed after creation.
            </p>
            {selectedShopId === null ? (
              <div className="empty">
                <p className="empty-title">No shop selected</p>
                <p className="empty-description">
                  Choose a shop above to manage its attendant profiles.
                </p>
              </div>
            ) : (
              <>
                {profiles.length === 0 ? (
                  <div className="empty mb-4">
                    <p className="empty-title">No attendant profiles</p>
                    <p className="empty-description">
                      Create the first attendant profile below for {selectedShop?.name}.
                    </p>
                  </div>
                ) : (
                  <div className="table-wrap mb-4">
                    <table className="table">
                      <thead>
                        <tr>
                          <th scope="col">User</th>
                          <th scope="col">Shop</th>
                          <th scope="col">Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {profiles.map((p) => (
                          <tr key={p.attendantProfileId}>
                            <td>{p.username ?? `User ${p.userId}`}</td>
                            <td>{shopName(p.shopId)}</td>
                            <td className="caption">
                              {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <form className="form" onSubmit={handleCreateAttendant} noValidate>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="label" htmlFor="attendant-user">
                        User <span className="required">*</span>
                      </label>
                      <select
                        id="attendant-user"
                        className="select"
                        value={attendantUserId}
                        onChange={(e) =>
                          setAttendantUserId(e.target.value ? parseInt(e.target.value, 10) : '')
                        }
                        disabled={submittingAttendant || users.length === 0}
                      >
                        <option value="">-- Select User --</option>
                        {users
                          .filter((u) => u.role !== 'OWNER')
                          .map((u) => (
                            <option key={u.userId} value={u.userId}>
                              {u.username} ({u.role})
                            </option>
                          ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="label" htmlFor="attendant-pin">
                        PIN <span className="required">*</span>
                      </label>
                      <input
                        id="attendant-pin"
                        className="input"
                        type="password"
                        value={attendantPin}
                        onChange={(e) => setAttendantPin(e.target.value)}
                        placeholder="Shop-floor PIN"
                        disabled={submittingAttendant}
                        autoComplete="off"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={submittingAttendant || selectedShopId === null}
                    >
                      {submittingAttendant ? 'Creating…' : 'Create Attendant Profile'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </>
      )}
    </div>
  )
}
