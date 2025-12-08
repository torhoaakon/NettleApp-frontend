import React, {useState, useEffect } from 'react';
import { useAuth0 } from "@auth0/auth0-react";

import './Layout.css';
import AuthButtons from './AuthButton';
import TopBar from './TopBar';

function Layout({ topBarWidget, flash, children }) {
  const title = "The Nettle Index";

  const { user, isAuthenticated } = useAuth0();


  // useEffect(() => {
  //   const msg = sessionStorage.getItem('flash');
  //   if (msg) {
  //     setFlash(msg);
  //     sessionStorage.removeItem('flash');
  //   }
  // }, []);


  // <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css" />
  // <script src="https://kit.fontawesome.com/70a51386c2.js" crossOrigin="anonymous"></script>

  return (
    <div
      style={{
        backgroundColor: '#d9ead3',
        backgroundImage: 'linear-gradient(#d8b9a4 0 64px, #d9ead3 64px 100%)',
        minHeight: '100vh',
      }}
    >
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="icon" href="/imgs/Logo_mini.svg" />
      {/* <link rel="stylesheet" href="/styles.css" /> */}
      <title>{ title }</title>


      { isAuthenticated ?  <TopBar widget={ topBarWidget }/> : <div className="top-bar-placeholder" /> }

      <div className="page-container">


        {children}
      </div>
    </div>
  );
}

export default Layout;
