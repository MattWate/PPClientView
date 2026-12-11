import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ADMIN_PAGES, adminPage } from '../utils/access.js';
import Sidebar from '../components/common/Sidebar.jsx';
import Header from '../components/common/Header.jsx';
import DashboardPage from '../pages/Dashboard.jsx';
import SitesPage from '../pages/Sites.jsx';
import StaffPage from '../pages/Staff.jsx';
import TasksPage from '../pages/Tasks.jsx';
import AssignmentsPage from '../pages/Assignments.jsx';



// Inline error boundary so a child crash doesn't kick you back to landing
class LocalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('AdminLayout child error:', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="m-6 p-4 rounded-md border border-red-200 bg-red-50 text-red-800">
          <div className="font-semibold mb-1">Something went wrong loading this section.</div>
          <pre className="text-xs whitespace-pre-wrap">{String(this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function AdminLayout({ session, profile }) {
  const safeProfile = useMemo(() => {
    const fallbackEmail = session?.user?.email ?? 'user@example.com';
    return {
      id: profile?.id ?? session?.user?.id ?? null,
      full_name: profile?.full_name ?? fallbackEmail,
      role: profile?.role ?? 'admin',
      company_id: profile?.company_id ?? null,
      ...profile,
    };
  }, [profile, session]);

  const { pathname } = useLocation();
  const routerNavigate = useNavigate();
  const currentPage = adminPage(pathname);
  const navigate = page => routerNavigate('/app/' + (ADMIN_PAGES.includes(page) ? page : 'dashboard'));

  const renderPage = () => {
    switch (currentPage) {
      case 'sites':
        return <SitesPage profile={safeProfile} />;
      case 'staff':
        return <StaffPage profile={safeProfile} />;
      case 'tasks':
        return <TasksPage profile={safeProfile} />;
      case 'assignments':
        return <AssignmentsPage profile={safeProfile} />;
      case 'dashboard':
      default:
        return <DashboardPage profile={safeProfile} setCurrentPage={navigate} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar
        user={session.user}
        profile={safeProfile}
        currentPage={currentPage}
        setCurrentPage={navigate}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={currentPage} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
          <LocalErrorBoundary key={currentPage}>
            {renderPage()}
          </LocalErrorBoundary>
        </main>
      </div>
    </div>
  );
}
