const { createJWT, isTokenValid, attachCookiesToResponse, renewCookieIfNeeded } = require('./jwt')
const createTokenUser = require('./createTokenUser')
const checkPermissions = require('./checkPermissions')

module.exports = {
    createJWT,
    isTokenValid,
    attachCookiesToResponse,
    renewCookieIfNeeded,
    createTokenUser,
    checkPermissions
}