import axios from 'axios';

// Matches whatever host was used to reach the frontend (localhost, LAN IP,
// or the VMware host IP), instead of hardcoding localhost, which would
// resolve to the wrong machine when accessed from inside a VM.
const api = axios.create({
  baseURL: `${window.location.protocol}//${window.location.hostname}:5000/api`,
  // JWT lives in an httpOnly cookie set by the server, so the browser
  // attaches it automatically — no token is ever read/stored in JS,
  // which is what keeps it safe from theft via an XSS payload.
  withCredentials: true,
});

function readCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

api.interceptors.request.use((config) => {
  const csrfToken = readCookie('csrfToken');
  if (csrfToken) {
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

export default api;
