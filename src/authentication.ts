import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { requestGet, requestPost } from './helper';
import { loginUrl, positionsUrl } from './urls';
import { setLoggedIn, updateSessionHeader } from './globals';

export function generateDeviceToken(): string {
    const rands = crypto.randomBytes(16);
    const hex: string[] = [];
    for (let i = 0; i < 256; i++) {
        hex.push((i + 256).toString(16).substring(1));
    }
    let token = '';
    for (let i = 0; i < rands.length; i++) {
        token += hex[rands[i]];
        if ([3, 5, 7, 9].includes(i)) {
            token += '-';
        }
    }
    return token;
}

export interface SessionData {
    access_token: string;
    token_type: string;
    refresh_token: string;
    device_token: string;
}

function getSessionFilePath(tokenDir?: string, tokenName?: string): string {
    const dir = tokenDir
        ? path.isAbsolute(tokenDir)
            ? tokenDir
            : path.resolve(process.cwd(), tokenDir)
        : path.join(os.homedir(), '.tokens');

    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }

    const fileName = `robinhood${tokenName ? tokenName : ''}.json`;
    return path.join(dir, fileName);
}

function loadSession(sessionPath: string): SessionData | null {
    try {
        if (fs.existsSync(sessionPath)) {
            const raw = fs.readFileSync(sessionPath, 'utf8');
            return JSON.parse(raw) as SessionData;
        }
    } catch (e) {
        console.error('Error reading session file:', e);
    }
    return null;
}

function saveSession(sessionPath: string, data: SessionData): void {
    try {
        fs.writeFileSync(sessionPath, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
        console.error('Error saving session file:', e);
    }
}

function clearSession(sessionPath: string): void {
    try {
        if (fs.existsSync(sessionPath)) {
            fs.unlinkSync(sessionPath);
        }
    } catch (e) {
        console.error('Error clearing session file:', e);
    }
}

/**
 * Logs into Robinhood using username/password. If a valid cached session
 * exists at ~/.tokens/robinhood.json (or custom path), it will be used
 * automatically without re-authenticating.
 *
 * @param username    - Robinhood account username / email
 * @param password    - Robinhood account password
 * @param expiresIn   - Token expiry in seconds (default 86400 = 24h)
 * @param scope       - Auth scope (default 'internal')
 * @param storeSession - Whether to persist the session to disk (default true)
 * @param mfaCode     - Optional MFA/TOTP code if 2FA is enabled
 * @param tokenDir    - Custom directory for the session file
 * @param tokenName   - Custom suffix for the session filename
 */
export async function login(
    username?: string,
    password?: string,
    expiresIn = 86400,
    scope = 'internal',
    storeSession = true,
    mfaCode?: string,
    tokenDir?: string,
    tokenName?: string
): Promise<any> {
    const sessionPath = getSessionFilePath(tokenDir, tokenName);

    // ── Try cached session first ─────────────────────────────────────────
    if (storeSession) {
        const cached = loadSession(sessionPath);
        if (cached) {
            try {
                const { access_token, token_type, refresh_token, device_token } = cached;
                updateSessionHeader('Authorization', `${token_type} ${access_token}`);
                setLoggedIn(true);

                // Validate the cached token with a lightweight test request
                const testRes = await requestGet(positionsUrl(), 'pagination', { nonzero: 'true' }, false) as any;
                if (testRes && testRes.status && testRes.status < 400) {
                    console.log(`Logged in using cached session at ${sessionPath}`);
                    return {
                        access_token,
                        token_type,
                        refresh_token,
                        expires_in: expiresIn,
                        scope,
                        detail: `Logged in using cached session at ${sessionPath}`,
                    };
                } else {
                    throw new Error('Cached token returned a bad status, re-authenticating...');
                }
            } catch (e) {
                console.warn('Cached session invalid or expired — logging in normally.');
                setLoggedIn(false);
                updateSessionHeader('Authorization', '');
            }
        }
    }

    // ── Fresh login ──────────────────────────────────────────────────────
    if (!username || !password) {
        throw new Error('Username and password are required for a fresh login.');
    }

    const deviceToken = generateDeviceToken();
    const url = loginUrl();

    const loginPayload: any = {
        client_id: 'c82SH0WZOsabOXGP2sxqcj34FxkvfnWRZBKlBjFS',
        expires_in: expiresIn,
        grant_type: 'password',
        password,
        scope,
        username,
        device_token: deviceToken,
        try_passkeys: false,
        token_request_path: '/login',
        create_read_only_secondary_token: true,
    };

    if (mfaCode) {
        loginPayload.mfa_code = mfaCode;
    }

    const data = await requestPost(url, loginPayload, false, true);

    if (!data) {
        throw new Error('Login failed — no response from Robinhood API.');
    }

    if (data.verification_workflow) {
        throw new Error(
            "MFA verification required. Pass your TOTP code via the 'mfaCode' parameter."
        );
    }

    if (data.access_token) {
        const token = `${data.token_type} ${data.access_token}`;
        updateSessionHeader('Authorization', token);
        setLoggedIn(true);

        // ── Persist session to disk ──────────────────────────────────────
        if (storeSession) {
            saveSession(sessionPath, {
                access_token: data.access_token,
                token_type: data.token_type,
                refresh_token: data.refresh_token,
                device_token: deviceToken,
            });
            console.log(`Session saved to ${sessionPath}`);
        }

        return data;
    }

    throw new Error('Login failed. Response: ' + JSON.stringify(data));
}

/**
 * Logs out of Robinhood, clears the in-memory session state,
 * and optionally deletes the cached session file from disk.
 *
 * @param clearStoredSession - Whether to delete the session file (default true)
 * @param tokenDir           - Custom directory where the session file is stored
 * @param tokenName          - Custom suffix for the session filename
 */
export function logout(
    clearStoredSession = true,
    tokenDir?: string,
    tokenName?: string
): void {
    setLoggedIn(false);
    updateSessionHeader('Authorization', '');

    if (clearStoredSession) {
        const sessionPath = getSessionFilePath(tokenDir, tokenName);
        clearSession(sessionPath);
        console.log(`Session file removed from ${sessionPath}`);
    }

    console.log('Logged out successfully.');
}
