import React, { useEffect, useState } from 'react';
import { useAuth0 } from "@auth0/auth0-react";
import Layout from '../components/Layout';
import NewEntryForm from '../components/NewEntryForm';
import MainPageList from '../components/MainPageList';
import EditEntryForm from '../components/EditEntryForm';
import AuthButtons from '../components/AuthButton';
import LoginPage from '../components/LoginPage';
import AdminRoleManager from '../components/AdminRoleManager';
import { fetchJson } from '../api/client';

function IndexPage() {
  const { isAuthenticated, isLoading, getAccessTokenSilently } = useAuth0();

  const initViewState = { type: 'list' };
  const [viewState, setViewState] = useState(initViewState);

  const [flash, setFlash] = useState(null);

  const [topBarWidget, setTopBarWidget] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setProfile(null);
      return;
    }
    (async () => {
      try {
        const data = await fetchJson(getAccessTokenSilently, '/user/profile');
        setProfile(data);
        // no-op
      } catch (err) {
        console.error('Failed to load profile', err);
      }
    })();
  }, [isAuthenticated, getAccessTokenSilently]);

  // Show loading spinner while Auth0 is loading
  if (isLoading) {
    return <div>Loading...</div>;
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return (
      <Layout>
        <LoginPage />
      </Layout>
    );
  }

  switch (viewState.type) {
    case 'new':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <NewEntryForm
            onClose={() => setViewState({ type: 'list' })}
            onSuccess={(message) => setFlash(message)}
          />
        </Layout>
      );
    case 'editEntry':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <EditEntryForm
            entry={viewState.entry}
            onClose={() => setViewState({ type: 'list' })}
            onSuccess={(message) => setFlash(message)}
          />
        </Layout>
      );
    case 'login':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <AuthButtons />
        </Layout>
      );
    case 'newEntry':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <NewEntryForm
            onClose={() => setViewState({ type: 'list' })}
            onSuccess={(message) => setFlash(message)}
          />
        </Layout>
      );
    case 'list':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <MainPageList
            setViewState={setViewState}
            setTopBarWidget={setTopBarWidget}
            isAdmin={!!profile?.is_admin}
          />
        </Layout>
      );
    case 'adminRoles':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <AdminRoleManager
            onClose={() => setViewState({ type: 'list' })}
            setTopBarWidget={setTopBarWidget}
          />
        </Layout>
      );


    // Possible additional view states
    case 'welcome':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <div className="welcome-message">
            <h1>Welcome to The Nettle Index</h1>
            <p>Explore and manage your entries.</p>
          </div>
        </Layout>
      );
    case 'auth':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <AuthButtons />
        </Layout>
      );
    case 'logout':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <AuthButtons />
        </Layout>
      );
    case 'error':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <div className="error-message">
            <h1>Error</h1>
            <p>Something went wrong. Please try again later.</p>
          </div>
        </Layout>
      );
    case 'loading':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <div className="loading-message">
            <h1>Loading...</h1>
            <p>Please wait while we load your data.</p>
          </div>
        </Layout>
      );
    case 'notFound':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <div className="not-found-message">
            <h1>Page Not Found</h1>
            <p>The page you are looking for does not exist.</p>
          </div>
        </Layout>
      );
    default:
      return null;
  };

}

export default IndexPage;
