const jwt = require('jsonwebtoken')

const DAY_MS = 1000 * 60 * 60 * 24
const REMEMBER_ME_MS = 30 * DAY_MS

// Parse JWT_LIFETIME values like "1d", "12h", "30m", "3600" into milliseconds
// Same unit rules as jsonwebtoken/ms: a bare number is milliseconds, "2 days", "12h", "1w" etc.
const parseLifetimeMs = (value, fallback = DAY_MS) => {
    if (!value) return fallback
    const m = String(value).trim().match(/^(\d+(?:\.\d+)?)\s*(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w)?$/i)
    if (!m) {
        console.warn(`[auth] Unrecognised JWT_LIFETIME "${value}" — falling back to 1 day`)
        return fallback
    }
    const n = parseFloat(m[1])
    const u = (m[2] || 'ms').toLowerCase()
    let mult = 1
    if (u.startsWith('w')) mult = 7 * DAY_MS
    else if (u.startsWith('d')) mult = DAY_MS
    else if (u.startsWith('h')) mult = 3600000
    else if (u === 'm' || u.startsWith('min')) mult = 60000
    else if (u === 's' || u.startsWith('sec')) mult = 1000
    return Math.round(n * mult)
}

const DEFAULT_SESSION_MS = parseLifetimeMs(process.env.JWT_LIFETIME, DAY_MS)

// create token (lifetime in ms; defaults to JWT_LIFETIME)
const createJWT = ({ payload, lifetimeMs }) => {
    const ms = lifetimeMs || DEFAULT_SESSION_MS
    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: Math.floor(ms / 1000)
    })
}
// verify token
const isTokenValid = ({ token }) => jwt.verify(token, process.env.JWT_SECRET)

const setTokenCookie = (res, token, lifetimeMs) => {
    res.cookie('token', token, {
        httpOnly: true,
        expires: new Date(Date.now() + lifetimeMs),
        secure: process.env.NODE_ENV === 'production',
        signed: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    })
}

// attach cookies. `rememberMe` extends the session to 30 days.
const attachCookiesToResponse = ({ res, user, rememberMe = false }) => {
    const lifetimeMs = rememberMe ? REMEMBER_ME_MS : DEFAULT_SESSION_MS
    const token = createJWT({ payload: user, lifetimeMs })
    setTokenCookie(res, token, lifetimeMs)
}

// Sliding session: once a token is past the halfway point of its life, re-issue it
// with the SAME payload and the SAME total lifetime. Active users therefore never
// get logged out; only people idle for a full lifetime do.
const renewCookieIfNeeded = (res, payload) => {
    if (!payload || !payload.exp || !payload.iat) return
    const totalMs = (payload.exp - payload.iat) * 1000
    const remainingMs = payload.exp * 1000 - Date.now()
    if (totalMs <= 0 || remainingMs > totalMs / 2) return

    const { iat, exp, ...claims } = payload
    const token = createJWT({ payload: claims, lifetimeMs: totalMs })
    setTokenCookie(res, token, totalMs)
}

// Build jwt payload from user object — includes schoolId for multi-tenancy
const createTokenUser = (user) => ({
    name: user.name,
    userId: user.id,
    role: user.role,
    schoolId: user.schoolId || null,
})

module.exports = {
    createJWT,
    isTokenValid,
    attachCookiesToResponse,
    renewCookieIfNeeded,
    createTokenUser,
}
