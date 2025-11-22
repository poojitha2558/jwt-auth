import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000';

function App() {
  const [activeTab, setActiveTab] = useState('register'); // 'register' | 'login' | 'profile'

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [token, setToken] = useState('');
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(function () {
    const savedToken = window.localStorage.getItem('jwt_token');
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  function handleTabChange(tabName) {
    setActiveTab(tabName);
    setMessage('');
  }

  function handleRegisterSubmit(event) {
    event.preventDefault();
    setMessage('Loading...');

    fetch(API_URL + '/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: name,
        email: email,
        password: password
      })
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data.message) {
          setMessage(data.message);
        } else {
          setMessage('Unknown response from server');
        }
      })
      .catch(function (error) {
        console.error(error);
        setMessage('Something went wrong while registering');
      });
  }

  function handleLoginSubmit(event) {
    event.preventDefault();
    setMessage('Loading...');

    fetch(API_URL + '/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email,
        password: password
      })
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data.token) {
          setToken(data.token);
          window.localStorage.setItem('jwt_token', data.token);
          setMessage('Login successful! Token stored.');
        } else {
          setMessage(data.message || 'Login failed');
        }
      })
      .catch(function (error) {
        console.error(error);
        setMessage('Something went wrong while logging in');
      });
  }

  function handleFetchProfile() {
    if (!token) {
      setMessage('No token found. Please login first.');
      return;
    }

    setMessage('Loading profile...');

    fetch(API_URL + '/profile', {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + token
      }
    })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data.user) {
          setProfile(data.user);
          setMessage('');
        } else {
          setProfile(null);
          setMessage(data.message || 'Failed to fetch profile');
        }
      })
      .catch(function (error) {
        console.error(error);
        setMessage('Something went wrong while fetching profile');
      });
  }

  function handleLogout() {
    setToken('');
    window.localStorage.removeItem('jwt_token');
    setProfile(null);
    setMessage('Logged out successfully');
  }

  return (
    <div className="app-container">
      <h1>JWT Auth Demo</h1>

      <div className="tabs">
        <button
          className={activeTab === 'register' ? 'tab-button active' : 'tab-button'}
          onClick={function () { handleTabChange('register'); }}
        >
          Register
        </button>
        <button
          className={activeTab === 'login' ? 'tab-button active' : 'tab-button'}
          onClick={function () { handleTabChange('login'); }}
        >
          Login
        </button>
        <button
          className={activeTab === 'profile' ? 'tab-button active' : 'tab-button'}
          onClick={function () { handleTabChange('profile'); }}
        >
          Profile
        </button>
      </div>

      {message && (
        <div className="message-box">
          {message}
        </div>
      )}

      {activeTab === 'register' && (
        <form className="form" onSubmit={handleRegisterSubmit}>
          <h2>Register</h2>
          <label>
            Name
            <input
              type="text"
              value={name}
              onChange={function (e) { setName(e.target.value); }}
              placeholder="Enter your name"
            />
          </label>

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={function (e) { setEmail(e.target.value); }}
              placeholder="Enter your email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={function (e) { setPassword(e.target.value); }}
              placeholder="Enter your password"
            />
          </label>

          <button type="submit" className="primary-button">
            Register
          </button>
        </form>
      )}

      {activeTab === 'login' && (
        <form className="form" onSubmit={handleLoginSubmit}>
          <h2>Login</h2>

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={function (e) { setEmail(e.target.value); }}
              placeholder="Enter your email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={function (e) { setPassword(e.target.value); }}
              placeholder="Enter your password"
            />
          </label>

          <button type="submit" className="primary-button">
            Login
          </button>

          {token && (
            <p className="small-text">
              Current token (stored in localStorage).
            </p>
          )}
        </form>
      )}

      {activeTab === 'profile' && (
        <div className="form">
          <h2>Profile (Protected)</h2>

          <p>
            Token status:{' '}
            {token
              ? <span>✅ Token found</span>
              : <span>❌ No token. Please login.</span>}
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={handleFetchProfile}
            disabled={!token}
          >
            Fetch Profile
          </button>

          {profile && (
            <div className="profile-box">
              <h3>Profile Data from API</h3>
              <pre>
                {JSON.stringify(profile, null, 2)}
              </pre>
            </div>
          )}

          {token && (
            <button
              type="button"
              className="secondary-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
