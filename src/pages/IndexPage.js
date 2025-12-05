import React, { useEffect, useRef, useState } from 'react';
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
  const [historyStack, setHistoryStack] = useState([initViewState]);
  const stackRef = useRef(historyStack);

  const viewState = historyStack[historyStack.length - 1] || initViewState;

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

  useEffect(() => {
    // Initialize browser history with current stack index
    window.history.replaceState({ stackIndex: 0 }, '', window.location.pathname);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    stackRef.current = historyStack;
  }, [historyStack]);

  useEffect(() => {
    const handlePopState = (event) => {
      const idxRaw = event.state?.stackIndex;
      const idx = Number.isInteger(idxRaw) ? idxRaw : 0;
      if (idx >= 0) {
        setHistoryStack((prev) => {
          const next = prev.slice(0, Math.min(prev.length, idx + 1));
          stackRef.current = next;
          return next;
        });
      } else {
        const reset = [initViewState];
        setHistoryStack(reset);
        stackRef.current = reset;
        window.history.replaceState(
          { stackIndex: 0 },
          '',
          window.location.pathname
        );
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);


  // Show loading spinner while Auth0 is loading
  if (isLoading) {
    return <div>Loading...</div>;
  }

  const viewsEqual = (a, b) => {
    if (!a || !b) return false;
    if (a.type !== b.type) return false;
    if (a.type === 'editEntry') {
      const left = a.entry?.id || a.entry?._id;
      const right = b.entry?.id || b.entry?._id;
      return left && right && left === right;
    }
    return true;
  };

  const navigateTo = (nextView) => {
    const currentStack = stackRef.current;
    const current = currentStack[currentStack.length - 1] || initViewState;
    if (viewsEqual(current, nextView)) {
      return;
    }
    const nextStack = [...currentStack, nextView];
    stackRef.current = nextStack;
    setHistoryStack(nextStack);
    window.history.pushState(
      { stackIndex: nextStack.length - 1 },
      '',
      window.location.pathname
    );
  };

  const goBack = () => {
    if (stackRef.current.length > 1) {
      window.history.back();
    }
  };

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
            onClose={goBack}
            onSuccess={(message) => setFlash(message)}
          />
        </Layout>
      );
    case 'editEntry':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <EditEntryForm
            entry={viewState.entry}
            onClose={goBack}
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
            onClose={goBack}
            onSuccess={(message) => setFlash(message)}
          />
        </Layout>
      );
    case 'list':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <MainPageList
            navigateTo={navigateTo}
            setTopBarWidget={setTopBarWidget}
            isAdmin={!!profile?.is_admin}
          />
        </Layout>
      );
    case 'adminRoles':
      return (
        <Layout topBarWidget={topBarWidget} flash={flash}>
          <AdminRoleManager
            onClose={goBack}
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
