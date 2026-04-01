import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';
import './App.css';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h2>Something went wrong with a component.</h2>
          <p>Error: {this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false, error: null })}>
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Safe Component Loader
const SafeComponent = ({ component: Component, fallback: Fallback, ...props }) => {
  if (!Component || typeof Component !== 'function') {
    console.error('Invalid component:', Component);
    return Fallback ? <Fallback /> : <div>Component failed to load</div>;
  }

  return (
    <ErrorBoundary>
      <Component {...props} />
    </ErrorBoundary>
  );
};

// Main App Component
const AppContent = () => {
  const { isBanned, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (isBanned) {
    const BannedUserModal = getComponent('BannedUserModal');
    return <SafeComponent component={BannedUserModal} />;
  }

  return <AppRoutes />;
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useUser();
  const location = useLocation();
  
  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }
  
  // Redirect admin users trying to access user routes to admin panel
  if (isAuthenticated && user?.role === 'admin' && !location.pathname.startsWith('/admin')) {
    console.log('🔄 Admin user accessing user route, redirecting to admin panel');
    return <Navigate to="/admin" replace />;
  }
  
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useUser();
  
  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// Public Route Component
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useUser();
  
  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }
  
  if (isAuthenticated) {
    // Redirect to appropriate dashboard based on role
    if (user?.role === 'admin') {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }
  
  return children;
};

// Component loader with error handling
const getComponent = (componentName) => {
  try {
    switch (componentName) {
      case 'Login':
        return require('./pages/Login').default;
      case 'Signup':
        return require('./pages/Signup').default;
      case 'Dashboard':
        return require('./pages/Dashboard').default;
      case 'Profile':
        return require('./pages/Profile').default;
      case 'ProfileDisplay':
        return require('./pages/ProfileDisplay').default;
      case 'JobListings':
        return require('./pages/JobListings').default;
      case 'HomePage':
        return require('./pages/HomePage').default;
      case 'CreatePost':
        return require('./pages/CreatePost').default;
      case 'JobPost':
        return require('./pages/JobPost').default;
      case 'MyJobs':
        return require('./pages/MyJobs').default;
      case 'Settings':
        return require('./pages/Settings').default;
      case 'GetHired':
        return require('./pages/GetHired').default;
      case 'SavedContent':
        return require('./pages/SavedContent').default;
      case 'ApplyJob':
        return require('./pages/ApplyJob').default;
      case 'EditJob':
        return require('./pages/EditJob').default;
      case 'ApplicationsPage':
        return require('./pages/ApplicationsPage').default;
      case 'AdminDashboard':
        return require('./pages/AdminDashboard').default;
      case 'UserManagement':
        return require('./pages/admin/UserManagement').default;
      case 'ContentManagement':
        return require('./pages/admin/ContentManagement').default;
      case 'JobManagement':
        return require('./pages/admin/JobManagement').default;
      case 'ReportedContent':
        return require('./pages/admin/ReportedContent').default;
      case 'BannedUserModal':
        return require('./components/BannedUserModal').default;
      default:
        return () => <div>Component "{componentName}" not found</div>;
    }
  } catch (error) {
    console.error(`Error loading component ${componentName}:`, error);
    return () => <div>Error loading {componentName}</div>;
  }
};

// AppRoutes component
const AppRoutes = () => {
  const { user, isAuthenticated, isLoading } = useUser();
  const location = useLocation();

  // Get all components
  const Login = getComponent('Login');
  const Signup = getComponent('Signup');
  const HomePage = getComponent('HomePage');
  const Dashboard = getComponent('Dashboard');
  const CreatePost = getComponent('CreatePost');
  const JobPost = getComponent('JobPost');
  const MyJobs = getComponent('MyJobs');
  const JobListings = getComponent('JobListings');
  const Settings = getComponent('Settings');
  const ProfileDisplay = getComponent('ProfileDisplay');
  const GetHired = getComponent('GetHired');
  const SavedContent = getComponent('SavedContent');
  const ApplyJob = getComponent('ApplyJob');
  const EditJob = getComponent('EditJob');
  const ApplicationsPage = getComponent('ApplicationsPage');
  const AdminDashboard = getComponent('AdminDashboard');
  const UserManagement = getComponent('UserManagement');
  const ContentManagement = getComponent('ContentManagement');
  const JobManagement = getComponent('JobManagement');
  const ReportedContent = getComponent('ReportedContent');

  return (
    <Routes>
      {/* Homepage - Always accessible */}
      <Route path="/" element={<SafeComponent component={HomePage} />} />
      
      Public Routes - Only accessible when NOT logged in
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <SafeComponent component={Login} />
          </PublicRoute>
        } 
      />
      <Route 
        path="/signup" 
        element={
          <PublicRoute>
            <SafeComponent component={Signup} />
          </PublicRoute>
        } 
      /> 
      
      {/* Admin Routes
      <Route 
        path="/admin" 
        element={
          <AdminRoute>
            <SafeComponent component={AdminDashboard} />
          </AdminRoute>
        } 
      />
      <Route 
        path="/admin/users" 
        element={
          <AdminRoute>
            <SafeComponent component={UserManagement} />
          </AdminRoute>
        } 
      />
      <Route 
        path="/admin/content" 
        element={
          <AdminRoute>
            <SafeComponent component={ContentManagement} />
          </AdminRoute>
        } 
      />
      <Route 
        path="/admin/jobs" 
        element={
          <AdminRoute>
            <SafeComponent component={JobManagement} />
          </AdminRoute>
        } 
      />
      <Route 
        path="/admin/reports" 
        element={
          <AdminRoute>
            <SafeComponent component={ReportedContent} />
          </AdminRoute>
        } 
      />
      
      {/* Dashboard with sub-routes */}
      <Route 
        path="/dashboard/*" 
        element={
          <ProtectedRoute>
            <SafeComponent component={Dashboard} />
          </ProtectedRoute>
        } 
      />
      
      {/* Individual Protected Routes */}
      <Route 
        path="/create-post" 
        element={
          <ProtectedRoute>
            <SafeComponent component={CreatePost} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/post-job" 
        element={
          <ProtectedRoute>
            <SafeComponent component={JobPost} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/my-jobs" 
        element={
          <ProtectedRoute>
            <SafeComponent component={MyJobs} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/jobs" 
        element={
          <ProtectedRoute>
            <SafeComponent component={JobListings} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/settings" 
        element={
          <ProtectedRoute>
            <SafeComponent component={Settings} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/profile" 
        element={
          <ProtectedRoute>
            <SafeComponent component={ProfileDisplay} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/profile-display" 
        element={
          <ProtectedRoute>
            <SafeComponent component={ProfileDisplay} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/get-hired" 
        element={
          <ProtectedRoute>
            <SafeComponent component={GetHired} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/saved-content" 
        element={
          <ProtectedRoute>
            <SafeComponent component={SavedContent} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/apply-job/:jobId" 
        element={
          <ProtectedRoute>
            <SafeComponent component={ApplyJob} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/applications/:jobId" 
        element={
          <ProtectedRoute>
            <SafeComponent component={ApplicationsPage} />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/edit-job/:jobId" 
        element={
          <ProtectedRoute>
            <SafeComponent component={EditJob} />
          </ProtectedRoute>
        } 
      />
      
      {/* Catch all route - redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <UserProvider>
      <Router>
        <div className="App">
          <ErrorBoundary>
            <AppContent /> 
          </ErrorBoundary>
        </div>
      </Router>
    </UserProvider>
  );
}

export default App;