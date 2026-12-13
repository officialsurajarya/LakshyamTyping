import React, { useEffect, useState, useCallback } from 'react';
import {
  Row,
  Col,
  Card,
  Tabs,
  Tab,
  Table,
  Badge,
  Button,
  Form,
  Spinner,
  Modal,
  InputGroup,
} from 'react-bootstrap';
import {
  Shield,
  Users,
  BarChart3,
  Award,
  Medal,
  Megaphone,
  Settings,
  RefreshCw,
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Download,
  RotateCcw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api, { getCertificatePdfUrl } from '../../services/api.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const AdminDashboardPage = () => {
  const { showToast } = useTheme();
  const { user: currentUser } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [analytics, setAnalytics] = useState({ userGrowth: [], dailyTests: [] });
  const [users, setUsers] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [settings, setSettings] = useState(null);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [editUserForm, setEditUserForm] = useState({
    displayName: '',
    username: '',
    email: '',
    role: 'user',
    preferredLanguage: 'en',
    isSuspended: false,
    password: '',
  });
  const [savingUser, setSavingUser] = useState(false);

  const [certSearch, setCertSearch] = useState('');
  const [newCert, setNewCert] = useState({
    userId: '',
    type: 'wpm_milestone',
    title: 'Lakshyam Typing Certified Typist',
    language: 'en',
    verifiedWPM: 40,
    verifiedAccuracy: 95,
  });

  const [lbCategory, setLbCategory] = useState('overall_wpm');
  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const userParams = new URLSearchParams();
      if (search) userParams.set('search', search);
      if (roleFilter) userParams.set('role', roleFilter);
      if (statusFilter) userParams.set('status', statusFilter);

      const certParams = new URLSearchParams();
      if (certSearch) certParams.set('search', certSearch);

      const [dRes, aRes, uRes, certRes, lbRes, nRes, sRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/analytics'),
        api.get(`/admin/users?${userParams.toString()}`),
        api.get(`/admin/certificates?${certParams.toString()}`),
        api.get(`/admin/leaderboard?category=${lbCategory}`),
        api.get('/admin/announcements'),
        api.get('/admin/settings'),
      ]);
      setDashboard(dRes.data.dashboard);
      setAnalytics(aRes.data.analytics || { userGrowth: [], dailyTests: [] });
      setUsers(uRes.data.users || []);
      setCertificates(certRes.data.certificates || []);
      setLeaderboard(lbRes.data.leaderboard || []);
      setAnnouncements(nRes.data.announcements || []);
      setSettings(sRes.data.settings);
    } catch {
      showToast('Failed to load admin data.', 'danger');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, roleFilter, statusFilter, certSearch, lbCategory, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openUserModal = (u) => {
    setSelectedUser(u);
    setEditUserForm({
      displayName: u.displayName || '',
      username: u.username || '',
      email: u.email || '',
      role: u.role || 'user',
      preferredLanguage: u.preferences?.preferredLanguage || 'en',
      isSuspended: Boolean(u.isSuspended),
      password: '',
    });
  };

  const handleSaveUserDetails = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSavingUser(true);
    try {
      const payload = {
        displayName: editUserForm.displayName,
        username: editUserForm.username,
        email: editUserForm.email,
        role: editUserForm.role,
        preferredLanguage: editUserForm.preferredLanguage,
        isSuspended: editUserForm.isSuspended,
      };
      if (editUserForm.password.trim()) {
        payload.password = editUserForm.password.trim();
      }
      const { data } = await api.put(`/admin/users/${selectedUser._id}`, payload);
      showToast(`Updated @${data.user?.username || editUserForm.username}`, 'success');
      setSelectedUser(null);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update user details.', 'danger');
    } finally {
      setSavingUser(false);
    }
  };

  const toggleSuspend = async (u) => {
    try {
      const { data } = await api.put(`/admin/users/${u._id}`, { isSuspended: !u.isSuspended });
      showToast(`${u.username} ${!u.isSuspended ? 'suspended' : 'reactivated'}`, 'success');
      if (selectedUser?._id === u._id && data.user) setSelectedUser(data.user);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update user.', 'danger');
    }
  };

  const toggleRole = async (u) => {
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      const { data } = await api.put(`/admin/users/${u._id}`, { role: nextRole });
      showToast(`${u.username} is now ${nextRole}`, 'success');
      if (selectedUser?._id === u._id && data.user) setSelectedUser(data.user);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to change role.', 'danger');
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Delete user "@${u.username}" permanently?`)) return;
    try {
      await api.delete(`/admin/users/${u._id}`);
      showToast(`Deleted @${u.username}`, 'info');
      if (selectedUser?._id === u._id) setSelectedUser(null);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete user.', 'danger');
    }
  };

  const handleIssueCertificate = async (e) => {
    e.preventDefault();
    if (!newCert.userId) return;
    try {
      await api.post('/admin/certificates', newCert);
      showToast('Certificate issued successfully!', 'success');
      setNewCert({
        userId: '',
        type: 'wpm_milestone',
        title: 'Lakshyam Typing Certified Typist',
        language: 'en',
        verifiedWPM: 40,
        verifiedAccuracy: 95,
      });
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not issue certificate.', 'danger');
    }
  };

  const handleRevokeCertificate = async (cert) => {
    if (!window.confirm(`Revoke certificate ${cert.certificateId} for ${cert.recipientName}?`)) return;
    try {
      await api.delete(`/admin/certificates/${cert._id}`);
      showToast(`Revoked ${cert.certificateId}`, 'info');
      loadAll();
    } catch {
      showToast('Failed to revoke certificate.', 'danger');
    }
  };

  const handleResetLeaderboard = async (u) => {
    if (!window.confirm(`Reset all leaderboard stats for @${u.username} to 0?`)) return;
    try {
      await api.post(`/admin/leaderboard/${u._id}/reset`);
      showToast(`Stats reset for @${u.username}`, 'info');
      loadAll();
    } catch {
      showToast('Failed to reset stats.', 'danger');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings', settings);
      showToast('Platform settings saved!', 'success');
    } catch {
      showToast('Failed to save settings.', 'danger');
    }
  };

  const handleSendAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/announcements', announcement);
      showToast('Global announcement published!', 'success');
      setAnnouncement({ title: '', message: '' });
      loadAll();
    } catch {
      showToast('Failed to publish announcement.', 'danger');
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await api.delete(`/admin/announcements/${id}`);
      showToast('Announcement removed.', 'info');
      loadAll();
    } catch {
      showToast('Failed to remove announcement.', 'danger');
    }
  };

  if (loading && !dashboard) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="mb-1">
            <Shield size={26} className="text-primary me-2" />
            Lakshyam Typing Admin Control Center
          </h2>
          <p className="text-muted small mb-0">
            Manage users, certificates, leaderboard rankings, live analytics, announcements, and platform settings.
          </p>
        </div>
        <Button
          variant="outline-primary"
          size="sm"
          onClick={loadAll}
          disabled={refreshing}
          className="d-flex align-items-center gap-1"
        >
          <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Data'}</span>
        </Button>
      </div>

      {dashboard && (
        <Row className="g-3 mb-4">
          <Col xs={6} lg={3}>
            <Card className="p-3 h-100">
              <div className="small text-muted">Total Users</div>
              <div className="h2 fw-bold text-primary mb-0">{dashboard.totalUsers}</div>
              <div className="small text-muted">{dashboard.activeUsers} active (7d)</div>
            </Card>
          </Col>
          <Col xs={6} lg={3}>
            <Card className="p-3 h-100">
              <div className="small text-muted">Issued Certificates</div>
              <div className="h2 fw-bold text-success mb-0">{certificates.length}</div>
              <div className="small text-muted">Verified credentials</div>
            </Card>
          </Col>
          <Col xs={6} lg={3}>
            <Card className="p-3 h-100">
              <div className="small text-muted">Typing Tests Taken</div>
              <div className="h2 fw-bold text-warning mb-0">{dashboard.typingTestsTaken}</div>
              <div className="small text-muted">Verified sessions</div>
            </Card>
          </Col>
          <Col xs={6} lg={3}>
            <Card className="p-3 h-100">
              <div className="small text-muted">Games Played</div>
              <div className="h2 fw-bold mb-0">{dashboard.totalGamesPlayed}</div>
              <div className="small text-muted">Arcade completions</div>
            </Card>
          </Col>
        </Row>
      )}

      <Card className="p-3">
        <Tabs defaultActiveKey="analytics" className="mb-3">
          {/* 1. Interactive Analytics */}
          <Tab
            eventKey="analytics"
            title={
              <>
                <BarChart3 size={15} className="me-1" /> Live Analytics
              </>
            }
          >
            <Row className="g-4">
              <Col lg={6}>
                <Card className="p-3 border h-100">
                  <h6 className="mb-3">30-Day Typing Sessions &amp; Avg WPM</h6>
                  {analytics.dailyTests?.length > 0 ? (
                    <ResponsiveContainer width="100%" height={240}>
                      <AreaChart data={analytics.dailyTests}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="tests"
                          name="Sessions"
                          stroke="#2563eb"
                          fill="#2563eb"
                          fillOpacity={0.2}
                        />
                        <Area
                          type="monotone"
                          dataKey="avgWPM"
                          name="Avg WPM"
                          stroke="#16a34a"
                          fill="#16a34a"
                          fillOpacity={0.15}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-muted small py-5 text-center">
                      No typing sessions recorded in the last 30 days yet.
                    </div>
                  )}
                </Card>
              </Col>

              <Col lg={6}>
                <Card className="p-3 border h-100">
                  <h6 className="mb-3">Top Played Games</h6>
                  {dashboard?.popularGames?.length > 0 ? (
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={dashboard.popularGames}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                        <XAxis dataKey="gameSlug" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="plays" name="Plays" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-muted small py-5 text-center">
                      No game sessions recorded yet.
                    </div>
                  )}
                </Card>
              </Col>

              <Col lg={6}>
                <Card className="p-3 border h-100">
                  <h6 className="mb-3">New User Signups (30 Days)</h6>
                  {analytics.userGrowth?.length > 0 ? (
                    <ResponsiveContainer width="100%" height={210}>
                      <BarChart data={analytics.userGrowth}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="newUsers" name="New Users" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-muted small py-4 text-center">No recent signups.</div>
                  )}
                </Card>
              </Col>

              <Col lg={6}>
                <Card className="p-3 border h-100">
                  <h6 className="mb-3">Language Usage Breakdown</h6>
                  {dashboard?.languageUsage?.length > 0 ? (
                    <Table size="sm" className="mb-0">
                      <thead>
                        <tr>
                          <th>Language</th>
                          <th>Sessions</th>
                          <th>Avg WPM</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboard.languageUsage.map((l) => (
                          <tr key={l.language}>
                            <td className="fw-semibold">
                              {l.language === 'hi' ? 'Hindi (हिन्दी)' : 'English (QWERTY)'}
                            </td>
                            <td>{l.sessions}</td>
                            <td>{l.avgWPM}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : (
                    <div className="text-muted small py-4 text-center">No language activity yet.</div>
                  )}
                </Card>
              </Col>
            </Row>
          </Tab>

          {/* 2. Interactive User Management */}
          <Tab
            eventKey="users"
            title={
              <>
                <Users size={15} className="me-1" /> Users ({users.length})
              </>
            }
          >
            <Row className="g-2 mb-3">
              <Col md={5}>
                <InputGroup size="sm">
                  <InputGroup.Text>
                    <Search size={14} />
                  </InputGroup.Text>
                  <Form.Control
                    placeholder="Search by name, username, or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col xs={6} md={3}>
                <Form.Select
                  size="sm"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="">All Roles</option>
                  <option value="user">Users Only</option>
                  <option value="admin">Admins Only</option>
                </Form.Select>
              </Col>
              <Col xs={6} md={3}>
                <Form.Select
                  size="sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </Form.Select>
              </Col>
            </Row>

            <div className="table-responsive">
              <Table hover size="sm" className="align-middle">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Best WPM</th>
                    <th>Accuracy</th>
                    <th>XP</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = currentUser?._id === u._id;
                    return (
                      <tr key={u._id}>
                        <td>
                          <div className="fw-semibold">{u.displayName}</div>
                          <small className="text-muted">
                            @{u.username} • {u.email}
                          </small>
                        </td>
                        <td>
                          <Badge bg={u.role === 'admin' ? 'primary' : 'secondary'}>{u.role}</Badge>
                        </td>
                        <td>{u.stats?.bestWPM || 0}</td>
                        <td>{u.stats?.averageAccuracy || 0}%</td>
                        <td>{u.stats?.totalXP || 0}</td>
                        <td>
                          <Badge bg={u.isSuspended ? 'danger' : 'success'}>
                            {u.isSuspended ? 'Suspended' : 'Active'}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex gap-1 flex-wrap">
                            <Button
                              size="sm"
                              variant="outline-secondary"
                              onClick={() => openUserModal(u)}
                              title="View & Edit User"
                            >
                              <Pencil size={14} className="me-1" /> Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline-primary"
                              disabled={isSelf}
                              onClick={() => toggleRole(u)}
                            >
                              {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                            </Button>
                            <Button
                              size="sm"
                              variant={u.isSuspended ? 'outline-success' : 'outline-warning'}
                              disabled={isSelf}
                              onClick={() => toggleSuspend(u)}
                            >
                              {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline-danger"
                              disabled={isSelf}
                              onClick={() => handleDeleteUser(u)}
                              title="Delete User"
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-4">
                        No users match the current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          </Tab>

          {/* 3. Certificate Management */}
          <Tab
            eventKey="certificates"
            title={
              <>
                <Award size={15} className="me-1" /> Certificates ({certificates.length})
              </>
            }
          >
            <Row className="g-4">
              <Col lg={4}>
                <Card className="p-3 border">
                  <h6 className="mb-3">
                    <Plus size={16} className="me-1" /> Issue Certificate
                  </h6>
                  <Form onSubmit={handleIssueCertificate}>
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">Recipient User</Form.Label>
                      <Form.Select
                        size="sm"
                        required
                        value={newCert.userId}
                        onChange={(e) => setNewCert({ ...newCert, userId: e.target.value })}
                      >
                        <option value="">Select a user...</option>
                        {users
                          .filter((u) => u.role !== 'admin')
                          .map((u) => (
                            <option key={u._id} value={u._id}>
                              {u.displayName} (@{u.username})
                            </option>
                          ))}
                      </Form.Select>
                    </Form.Group>
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">Certificate Title</Form.Label>
                      <Form.Control
                        size="sm"
                        required
                        value={newCert.title}
                        onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                      />
                    </Form.Group>
                    <Row className="g-2 mb-2">
                      <Col xs={6}>
                        <Form.Label className="small fw-semibold">Type</Form.Label>
                        <Form.Select
                          size="sm"
                          value={newCert.type}
                          onChange={(e) => setNewCert({ ...newCert, type: e.target.value })}
                        >
                          <option value="wpm_milestone">WPM Milestone</option>
                          <option value="english_academy">English Academy</option>
                          <option value="hindi_academy">Hindi Academy</option>
                          <option value="all_lessons">All Lessons</option>
                        </Form.Select>
                      </Col>
                      <Col xs={6}>
                        <Form.Label className="small fw-semibold">Language</Form.Label>
                        <Form.Select
                          size="sm"
                          value={newCert.language}
                          onChange={(e) => setNewCert({ ...newCert, language: e.target.value })}
                        >
                          <option value="en">English</option>
                          <option value="hi">Hindi</option>
                          <option value="bilingual">Bilingual</option>
                        </Form.Select>
                      </Col>
                    </Row>
                    <Row className="g-2 mb-3">
                      <Col xs={6}>
                        <Form.Label className="small fw-semibold">Verified WPM</Form.Label>
                        <Form.Control
                          size="sm"
                          type="number"
                          min={0}
                          value={newCert.verifiedWPM}
                          onChange={(e) => setNewCert({ ...newCert, verifiedWPM: e.target.value })}
                        />
                      </Col>
                      <Col xs={6}>
                        <Form.Label className="small fw-semibold">Accuracy %</Form.Label>
                        <Form.Control
                          size="sm"
                          type="number"
                          min={0}
                          max={100}
                          value={newCert.verifiedAccuracy}
                          onChange={(e) =>
                            setNewCert({ ...newCert, verifiedAccuracy: e.target.value })
                          }
                        />
                      </Col>
                    </Row>
                    <Button type="submit" size="sm" variant="primary" className="w-100">
                      Issue Verified Certificate
                    </Button>
                  </Form>
                </Card>
              </Col>

              <Col lg={8}>
                <div className="mb-3" style={{ maxWidth: 320 }}>
                  <InputGroup size="sm">
                    <InputGroup.Text>
                      <Search size={14} />
                    </InputGroup.Text>
                    <Form.Control
                      placeholder="Search by ID, recipient, or title..."
                      value={certSearch}
                      onChange={(e) => setCertSearch(e.target.value)}
                    />
                  </InputGroup>
                </div>
                <div className="table-responsive">
                  <Table hover size="sm" className="align-middle">
                    <thead>
                      <tr>
                        <th>Certificate ID</th>
                        <th>Recipient</th>
                        <th>Title</th>
                        <th>Stats</th>
                        <th>Issued</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {certificates.map((c) => (
                        <tr key={c._id}>
                          <td>
                            <code className="small">{c.certificateId}</code>
                          </td>
                          <td>
                            <div className="fw-semibold">{c.recipientName}</div>
                            {c.userId?.username && (
                              <small className="text-muted">@{c.userId.username}</small>
                            )}
                          </td>
                          <td>
                            <div className="small fw-semibold">{c.title}</div>
                            <Badge bg="secondary" className="text-uppercase">
                              {c.language}
                            </Badge>
                          </td>
                          <td className="small">
                            {c.verifiedWPM} WPM • {c.verifiedAccuracy}%
                          </td>
                          <td className="small text-muted">
                            {new Date(c.issuedAt).toLocaleDateString()}
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <Button
                                as="a"
                                href={getCertificatePdfUrl(c.certificateId)}
                                target="_blank"
                                rel="noreferrer"
                                size="sm"
                                variant="outline-primary"
                                title="Download PDF"
                              >
                                <Download size={14} />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => handleRevokeCertificate(c)}
                                title="Revoke Certificate"
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {certificates.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center text-muted py-4">
                            No certificates issued yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              </Col>
            </Row>
          </Tab>

          {/* 4. Leaderboard Management */}
          <Tab
            eventKey="leaderboard"
            title={
              <>
                <Medal size={15} className="me-1" /> Leaderboard ({leaderboard.length})
              </>
            }
          >
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <div className="small text-muted">
                Admins are automatically excluded from public leaderboards. Reset suspicious scores or suspend accounts here.
              </div>
              <Form.Select
                size="sm"
                style={{ maxWidth: 220 }}
                value={lbCategory}
                onChange={(e) => setLbCategory(e.target.value)}
              >
                <option value="overall_wpm">Sort by Overall WPM</option>
                <option value="xp">Sort by Total XP</option>
                <option value="accuracy">Sort by Accuracy %</option>
                <option value="english">Sort by English WPM</option>
                <option value="hindi">Sort by Hindi WPM</option>
              </Form.Select>
            </div>

            <div className="table-responsive">
              <Table hover size="sm" className="align-middle">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Player</th>
                    <th>Best WPM</th>
                    <th>EN / HI WPM</th>
                    <th>Accuracy</th>
                    <th>XP (Lvl)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((u) => (
                    <tr key={u._id}>
                      <td className="fw-bold">#{u.rank}</td>
                      <td>
                        <div className="fw-semibold">{u.displayName}</div>
                        <small className="text-muted">@{u.username}</small>
                      </td>
                      <td className="fw-bold text-primary">{u.stats?.bestWPM || 0}</td>
                      <td className="small">
                        {u.stats?.bestEnglishWPM || 0} / {u.stats?.bestHindiWPM || 0}
                      </td>
                      <td>{u.stats?.averageAccuracy || 0}%</td>
                      <td>
                        {u.stats?.totalXP || 0} <small className="text-muted">(Lv {u.stats?.level || 1})</small>
                      </td>
                      <td>
                        <Badge bg={u.isSuspended ? 'danger' : 'success'}>
                          {u.isSuspended ? 'Hidden (Suspended)' : 'Visible'}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button
                            size="sm"
                            variant="outline-warning"
                            onClick={() => handleResetLeaderboard(u)}
                            title="Reset Stats to 0"
                          >
                            <RotateCcw size={14} className="me-1" /> Reset
                          </Button>
                          <Button
                            size="sm"
                            variant={u.isSuspended ? 'outline-success' : 'outline-danger'}
                            onClick={() => toggleSuspend(u)}
                          >
                            {u.isSuspended ? 'Restore' : 'Hide'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {leaderboard.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center text-muted py-4">
                        No non-admin players on the leaderboard yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          </Tab>

          {/* 5. Announcements & Platform Settings */}
          <Tab
            eventKey="settings"
            title={
              <>
                <Settings size={15} className="me-1" /> Settings &amp; Announcements
              </>
            }
          >
            <Row className="g-4">
              <Col lg={6}>
                {settings && (
                  <Card className="p-3 border h-100">
                    <h6 className="mb-3">Platform Configuration</h6>
                    <Form onSubmit={handleSaveSettings}>
                      <Form.Group className="mb-2">
                        <Form.Label className="small fw-semibold">Application Name</Form.Label>
                        <Form.Control
                          size="sm"
                          value={settings.appName || ''}
                          onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                        />
                      </Form.Group>
                      <Form.Group className="mb-2">
                        <Form.Label className="small fw-semibold">Tagline</Form.Label>
                        <Form.Control
                          size="sm"
                          value={settings.tagline || ''}
                          onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                        />
                      </Form.Group>
                      <Row className="g-2 mb-2">
                        <Col xs={6}>
                          <Form.Label className="small fw-semibold">Default Language</Form.Label>
                          <Form.Select
                            size="sm"
                            value={settings.defaultLanguage || 'en'}
                            onChange={(e) =>
                              setSettings({ ...settings, defaultLanguage: e.target.value })
                            }
                          >
                            <option value="en">English (QWERTY)</option>
                            <option value="hi">Hindi (Devanagari)</option>
                          </Form.Select>
                        </Col>
                        <Col xs={6}>
                          <Form.Label className="small fw-semibold">AI Provider</Form.Label>
                          <Form.Select
                            size="sm"
                            value={settings.aiProvider || 'local'}
                            onChange={(e) =>
                              setSettings({ ...settings, aiProvider: e.target.value })
                            }
                          >
                            <option value="local">Local Rules Engine</option>
                            <option value="openai">OpenAI (Env Key)</option>
                            <option value="gemini">Google Gemini (Env Key)</option>
                          </Form.Select>
                        </Col>
                      </Row>
                      <Form.Check
                        type="switch"
                        label="Allow New Registrations"
                        checked={Boolean(settings.allowRegistration)}
                        onChange={(e) =>
                          setSettings({ ...settings, allowRegistration: e.target.checked })
                        }
                        className="mb-2"
                      />
                      <Form.Check
                        type="switch"
                        label="Allow Guest Mode"
                        checked={settings.allowGuestMode !== false}
                        onChange={(e) =>
                          setSettings({ ...settings, allowGuestMode: e.target.checked })
                        }
                        className="mb-2"
                      />
                      <Form.Check
                        type="switch"
                        label="Maintenance Mode"
                        checked={Boolean(settings.maintenanceMode)}
                        onChange={(e) =>
                          setSettings({ ...settings, maintenanceMode: e.target.checked })
                        }
                        className="mb-3"
                      />
                      <Button type="submit" variant="primary" size="sm">
                        Save Platform Settings
                      </Button>
                    </Form>
                  </Card>
                )}
              </Col>

              <Col lg={6}>
                <Card className="p-3 border h-100">
                  <h6 className="mb-3">
                    <Megaphone size={16} className="me-1 text-warning" /> Broadcast Global Announcement
                  </h6>
                  <Form onSubmit={handleSendAnnouncement} className="mb-4">
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">Title</Form.Label>
                      <Form.Control
                        size="sm"
                        required
                        value={announcement.title}
                        onChange={(e) =>
                          setAnnouncement({ ...announcement, title: e.target.value })
                        }
                      />
                    </Form.Group>
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">Message</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        size="sm"
                        required
                        value={announcement.message}
                        onChange={(e) =>
                          setAnnouncement({ ...announcement, message: e.target.value })
                        }
                      />
                    </Form.Group>
                    <Button type="submit" variant="warning" size="sm">
                      Publish Announcement
                    </Button>
                  </Form>

                  <h6 className="small text-muted text-uppercase mb-2">Recent Announcements</h6>
                  <div className="d-flex flex-column gap-2" style={{ maxHeight: 200, overflowY: 'auto' }}>
                    {announcements.map((a) => (
                      <div
                        key={a._id}
                        className="p-2 rounded border d-flex justify-content-between align-items-start gap-2"
                      >
                        <div>
                          <div className="fw-semibold small">{a.title}</div>
                          <div className="small text-muted">{a.message}</div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => handleDeleteAnnouncement(a._id)}
                          title="Delete Announcement"
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    ))}
                    {announcements.length === 0 && (
                      <div className="small text-muted">No announcements published yet.</div>
                    )}
                  </div>
                </Card>
              </Col>
            </Row>
          </Tab>
        </Tabs>
      </Card>

      {/* User View & Edit Modal */}
      <Modal show={Boolean(selectedUser)} onHide={() => setSelectedUser(null)} centered>
        {selectedUser && (
          <Form onSubmit={handleSaveUserDetails}>
            <Modal.Header closeButton>
              <Modal.Title className="h5">
                Edit User: {selectedUser.displayName}{' '}
                <Badge bg={selectedUser.role === 'admin' ? 'primary' : 'secondary'}>
                  {selectedUser.role}
                </Badge>
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Row className="g-2 text-center mb-3">
                <Col xs={3}>
                  <div className="p-2 rounded border">
                    <div className="small text-muted">Best WPM</div>
                    <div className="fw-bold">{selectedUser.stats?.bestWPM || 0}</div>
                  </div>
                </Col>
                <Col xs={3}>
                  <div className="p-2 rounded border">
                    <div className="small text-muted">Accuracy</div>
                    <div className="fw-bold">{selectedUser.stats?.averageAccuracy || 0}%</div>
                  </div>
                </Col>
                <Col xs={3}>
                  <div className="p-2 rounded border">
                    <div className="small text-muted">XP</div>
                    <div className="fw-bold">{selectedUser.stats?.totalXP || 0}</div>
                  </div>
                </Col>
                <Col xs={3}>
                  <div className="p-2 rounded border">
                    <div className="small text-muted">Tests</div>
                    <div className="fw-bold">{selectedUser.stats?.totalTests || 0}</div>
                  </div>
                </Col>
              </Row>

              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">Display Name</Form.Label>
                <Form.Control
                  size="sm"
                  required
                  minLength={2}
                  value={editUserForm.displayName}
                  onChange={(e) =>
                    setEditUserForm({ ...editUserForm, displayName: e.target.value })
                  }
                />
              </Form.Group>

              <Row className="g-2 mb-2">
                <Col xs={6}>
                  <Form.Label className="small fw-semibold">Username</Form.Label>
                  <Form.Control
                    size="sm"
                    required
                    minLength={3}
                    value={editUserForm.username}
                    onChange={(e) =>
                      setEditUserForm({ ...editUserForm, username: e.target.value })
                    }
                  />
                </Col>
                <Col xs={6}>
                  <Form.Label className="small fw-semibold">Email</Form.Label>
                  <Form.Control
                    size="sm"
                    type="email"
                    required
                    value={editUserForm.email}
                    onChange={(e) =>
                      setEditUserForm({ ...editUserForm, email: e.target.value })
                    }
                  />
                </Col>
              </Row>

              <Row className="g-2 mb-2">
                <Col xs={6}>
                  <Form.Label className="small fw-semibold">Role</Form.Label>
                  <Form.Select
                    size="sm"
                    disabled={currentUser?._id === selectedUser._id}
                    value={editUserForm.role}
                    onChange={(e) =>
                      setEditUserForm({ ...editUserForm, role: e.target.value })
                    }
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </Form.Select>
                </Col>
                <Col xs={6}>
                  <Form.Label className="small fw-semibold">Preferred Language</Form.Label>
                  <Form.Select
                    size="sm"
                    value={editUserForm.preferredLanguage}
                    onChange={(e) =>
                      setEditUserForm({ ...editUserForm, preferredLanguage: e.target.value })
                    }
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                  </Form.Select>
                </Col>
              </Row>

              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">New Password (leave blank to keep)</Form.Label>
                <Form.Control
                  size="sm"
                  type="password"
                  minLength={6}
                  placeholder="Optional — minimum 6 characters"
                  value={editUserForm.password}
                  onChange={(e) =>
                    setEditUserForm({ ...editUserForm, password: e.target.value })
                  }
                />
              </Form.Group>

              <Form.Check
                type="switch"
                label="Suspend Account"
                disabled={currentUser?._id === selectedUser._id}
                checked={editUserForm.isSuspended}
                onChange={(e) =>
                  setEditUserForm({ ...editUserForm, isSuspended: e.target.checked })
                }
                className="mt-2"
              />
            </Modal.Body>
            <Modal.Footer>
              <Button size="sm" variant="secondary" onClick={() => setSelectedUser(null)}>
                Cancel
              </Button>
              <Button size="sm" type="submit" variant="primary" disabled={savingUser}>
                {savingUser ? 'Saving...' : 'Save Changes'}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default AdminDashboardPage;
