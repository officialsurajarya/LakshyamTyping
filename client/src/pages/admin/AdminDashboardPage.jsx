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
} from 'react-bootstrap';
import { Shield, Users, BookOpen, Gamepad2, Settings } from 'lucide-react';
import api from '../../services/api.js';
import { useTheme } from '../../context/ThemeContext.jsx';

const AdminDashboardPage = () => {
  const { showToast } = useTheme();
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [games, setGames] = useState([]);
  const [settings, setSettings] = useState(null);
  const [search, setSearch] = useState('');
  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dRes, uRes, lRes, gRes, sRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get(`/admin/users?search=${encodeURIComponent(search)}`),
        api.get('/admin/lessons'),
        api.get('/admin/games'),
        api.get('/admin/settings'),
      ]);
      setDashboard(dRes.data.dashboard);
      setUsers(uRes.data.users || []);
      setLessons(lRes.data.lessons || []);
      setGames(gRes.data.games || []);
      setSettings(sRes.data.settings);
    } catch {
      showToast('Failed to load admin data.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const toggleSuspend = async (u) => {
    await api.put(`/admin/users/${u._id}`, { isSuspended: !u.isSuspended });
    showToast(`Updated ${u.username}`, 'success');
    loadAll();
  };

  const toggleRole = async (u) => {
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    await api.put(`/admin/users/${u._id}`, { role: nextRole });
    showToast(`${u.username} is now ${nextRole}`, 'success');
    loadAll();
  };

  const toggleGame = async (g) => {
    await api.put(`/admin/games/${g._id}`, { isEnabled: !g.isEnabled });
    showToast(`${g.name} ${!g.isEnabled ? 'enabled' : 'disabled'}`, 'info');
    loadAll();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await api.put('/admin/settings', settings);
    showToast('Platform settings saved!', 'success');
  };

  const handleSendAnnouncement = async (e) => {
    e.preventDefault();
    await api.post('/admin/announcements', announcement);
    showToast('Global announcement published!', 'success');
    setAnnouncement({ title: '', message: '' });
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
      <h2 className="mb-1">
        <Shield size={26} className="text-primary me-2" />
        TypeMaster Admin Panel
      </h2>
      <p className="text-muted small mb-4">
        Role-protected platform management for users, lessons, games, announcements, and settings.
      </p>

      {dashboard && (
        <Row className="g-3 mb-4">
          <Col xs={6} lg={3}>
            <Card className="p-3">
              <div className="small text-muted">Total Users</div>
              <div className="h2 fw-bold text-primary mb-0">{dashboard.totalUsers}</div>
              <div className="small text-muted">{dashboard.activeUsers} active (7d)</div>
            </Card>
          </Col>
          <Col xs={6} lg={3}>
            <Card className="p-3">
              <div className="small text-muted">Lessons Completed</div>
              <div className="h2 fw-bold text-success mb-0">{dashboard.lessonsCompleted}</div>
            </Card>
          </Col>
          <Col xs={6} lg={3}>
            <Card className="p-3">
              <div className="small text-muted">Typing Tests Taken</div>
              <div className="h2 fw-bold text-warning mb-0">{dashboard.typingTestsTaken}</div>
            </Card>
          </Col>
          <Col xs={6} lg={3}>
            <Card className="p-3">
              <div className="small text-muted">Games Played</div>
              <div className="h2 fw-bold mb-0">{dashboard.totalGamesPlayed}</div>
            </Card>
          </Col>
        </Row>
      )}

      <Card className="p-3">
        <Tabs defaultActiveKey="users" className="mb-3">
          <Tab eventKey="users" title={<><Users size={15} className="me-1" /> Users ({users.length})</>}>
            <div className="mb-3" style={{ maxWidth: 320 }}>
              <Form.Control
                size="sm"
                placeholder="Search by name, username, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="table-responsive">
              <Table hover size="sm" className="align-middle">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Best WPM</th>
                    <th>XP</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div className="fw-semibold">{u.displayName}</div>
                        <small className="text-muted">@{u.username} • {u.email}</small>
                      </td>
                      <td>
                        <Badge bg={u.role === 'admin' ? 'primary' : 'secondary'}>{u.role}</Badge>
                      </td>
                      <td>{u.stats?.bestWPM || 0}</td>
                      <td>{u.stats?.totalXP || 0}</td>
                      <td>
                        <Badge bg={u.isSuspended ? 'danger' : 'success'}>
                          {u.isSuspended ? 'Suspended' : 'Active'}
                        </Badge>
                      </td>
                      <td className="d-flex gap-1">
                        <Button size="sm" variant="outline-primary" onClick={() => toggleRole(u)}>
                          Toggle Role
                        </Button>
                        <Button
                          size="sm"
                          variant={u.isSuspended ? 'outline-success' : 'outline-danger'}
                          onClick={() => toggleSuspend(u)}
                        >
                          {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Tab>

          <Tab eventKey="lessons" title={<><BookOpen size={15} className="me-1" /> Lessons ({lessons.length})</>}>
            <div className="table-responsive">
              <Table hover size="sm" className="align-middle">
                <thead>
                  <tr>
                    <th>Level</th>
                    <th>Language</th>
                    <th>Title</th>
                    <th>XP</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lessons.map((l) => (
                    <tr key={l._id}>
                      <td>Level {l.levelNumber}</td>
                      <td className="text-uppercase">{l.language}</td>
                      <td className={l.language === 'hi' ? 'font-hindi' : ''}>{l.title}</td>
                      <td>{l.xpReward}</td>
                      <td>
                        <Badge bg={l.isPublished ? 'success' : 'secondary'}>
                          {l.isPublished ? 'Published' : 'Draft'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Tab>

          <Tab eventKey="games" title={<><Gamepad2 size={15} className="me-1" /> Games ({games.length})</>}>
            <div className="table-responsive">
              <Table hover size="sm" className="align-middle">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Game</th>
                    <th>Category</th>
                    <th>Lesson</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {games.map((g) => (
                    <tr key={g._id}>
                      <td>{g.number}</td>
                      <td className="fw-semibold">{g.name}</td>
                      <td>{g.category}</td>
                      <td>Level {g.lessonLevel}</td>
                      <td>
                        <Badge bg={g.isEnabled ? 'success' : 'secondary'}>
                          {g.isEnabled ? 'Enabled' : 'Disabled'}
                        </Badge>
                      </td>
                      <td>
                        <Button size="sm" variant="outline-primary" onClick={() => toggleGame(g)}>
                          {g.isEnabled ? 'Disable' : 'Enable'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Tab>

          <Tab eventKey="settings" title={<><Settings size={15} className="me-1" /> Settings &amp; Announcements</>}>
            <Row className="g-4">
              <Col lg={6}>
                {settings && (
                  <Form onSubmit={handleSaveSettings}>
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">Application Name</Form.Label>
                      <Form.Control
                        value={settings.appName}
                        onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                      />
                    </Form.Group>
                    <Form.Group className="mb-2">
                      <Form.Label className="small fw-semibold">AI Provider</Form.Label>
                      <Form.Select
                        value={settings.aiProvider}
                        onChange={(e) => setSettings({ ...settings, aiProvider: e.target.value })}
                      >
                        <option value="local">Local Rules Engine (Zero API Key)</option>
                        <option value="openai">OpenAI (Server Env Configured)</option>
                        <option value="gemini">Google Gemini (Server Env Configured)</option>
                      </Form.Select>
                    </Form.Group>
                    <Form.Check
                      type="switch"
                      label="Allow New Registrations"
                      checked={settings.allowRegistration}
                      onChange={(e) =>
                        setSettings({ ...settings, allowRegistration: e.target.checked })
                      }
                      className="mb-2"
                    />
                    <Form.Check
                      type="switch"
                      label="Maintenance Mode"
                      checked={settings.maintenanceMode}
                      onChange={(e) =>
                        setSettings({ ...settings, maintenanceMode: e.target.checked })
                      }
                      className="mb-3"
                    />
                    <Button type="submit" variant="primary" size="sm">
                      Save Platform Settings
                    </Button>
                  </Form>
                )}
              </Col>
              <Col lg={6}>
                <Form onSubmit={handleSendAnnouncement}>
                  <h6>Broadcast Global Announcement</h6>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-semibold">Title</Form.Label>
                    <Form.Control
                      required
                      value={announcement.title}
                      onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">Message</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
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
              </Col>
            </Row>
          </Tab>
        </Tabs>
      </Card>
    </div>
  );
};

export default AdminDashboardPage;
