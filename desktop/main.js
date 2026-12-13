const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const path = require('path');
const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

let mainWindow = null;

function loadDesktopOAuthConfig() {
  try {
    const cfgPath = path.join(__dirname, 'google-oauth.json');
    if (fs.existsSync(cfgPath)) {
      return JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    }
  } catch {
    // ignore
  }
  return null;
}

function base64UrlEncode(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 840,
    minWidth: 1024,
    minHeight: 680,
    title: 'Lakshyam Typing',
    backgroundColor: '#101827',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  Menu.setApplicationMenu(null);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url) || /^mailto:/i.test(url) || /^tel:/i.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.loadFile(path.join(__dirname, 'web-dist', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('google-oauth-login', async () => {
  const oauth = loadDesktopOAuthConfig();
  if (!oauth?.client_id || !oauth?.client_secret) {
    throw new Error('Desktop Google OAuth is not configured.');
  }

  const state = base64UrlEncode(crypto.randomBytes(24));
  const codeVerifier = base64UrlEncode(crypto.randomBytes(32));
  const codeChallenge = base64UrlEncode(crypto.createHash('sha256').update(codeVerifier).digest());

  return new Promise((resolve, reject) => {
    let settled = false;
    let timeoutId = null;

    const server = http.createServer(async (req, res) => {
      try {
        const reqUrl = new URL(req.url, 'http://127.0.0.1');
        if (reqUrl.pathname !== '/oauth2callback') {
          res.writeHead(404);
          res.end('Not found');
          return;
        }

        const errorParam = reqUrl.searchParams.get('error');
        const code = reqUrl.searchParams.get('code');
        const returnedState = reqUrl.searchParams.get('state');

        if (errorParam || !code || returnedState !== state) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(
            '<html><body style="font-family:sans-serif;text-align:center;padding:40px;background:#0f172a;color:#f8fafc;"><h2>Google Sign-In Cancelled</h2><p>You can close this tab and return to Lakshyam Typing.</p></body></html>'
          );
          if (!settled) {
            settled = true;
            clearTimeout(timeoutId);
            server.close();
            reject(new Error(errorParam || 'Google sign-in was cancelled or invalid.'));
          }
          return;
        }

        const port = server.address().port;
        const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;

        const tokenRes = await fetch(oauth.token_uri || 'https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: oauth.client_id,
            client_secret: oauth.client_secret,
            code,
            code_verifier: codeVerifier,
            grant_type: 'authorization_code',
            redirect_uri: redirectUri,
          }).toString(),
        });

        const tokenData = await tokenRes.json();
        if (!tokenRes.ok || !tokenData.id_token) {
          res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(
            '<html><body style="font-family:sans-serif;text-align:center;padding:40px;background:#0f172a;color:#f8fafc;"><h2>Authentication Failed</h2><p>Could not complete Google Sign-In. Please return to Lakshyam Typing and try again.</p></body></html>'
          );
          if (!settled) {
            settled = true;
            clearTimeout(timeoutId);
            server.close();
            reject(new Error(tokenData.error_description || 'Failed to exchange Google OAuth code.'));
          }
          return;
        }

        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(
          '<html><body style="font-family:sans-serif;text-align:center;padding:48px;background:#0f172a;color:#f8fafc;"><h2 style="color:#22c55e;">Signed in to Lakshyam Typing!</h2><p>You can close this browser tab and return to the desktop app.</p></body></html>'
        );

        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.focus();
        }

        if (!settled) {
          settled = true;
          clearTimeout(timeoutId);
          server.close();
          resolve({ idToken: tokenData.id_token });
        }
      } catch (err) {
        if (!settled) {
          settled = true;
          clearTimeout(timeoutId);
          server.close();
          reject(err);
        }
      }
    });

    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;
      const authUrl = new URL(oauth.auth_uri || 'https://accounts.google.com/o/oauth2/auth');
      authUrl.searchParams.set('client_id', oauth.client_id);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', 'openid email profile');
      authUrl.searchParams.set('code_challenge', codeChallenge);
      authUrl.searchParams.set('code_challenge_method', 'S256');
      authUrl.searchParams.set('state', state);
      authUrl.searchParams.set('prompt', 'select_account');

      shell.openExternal(authUrl.toString());

      timeoutId = setTimeout(() => {
        if (!settled) {
          settled = true;
          server.close();
          reject(new Error('Google Sign-In timed out.'));
        }
      }, 180000);
    });
  });
});

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
