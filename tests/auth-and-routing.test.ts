import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { UserProfile } from '../src/features/auth/types.ts'
import {
  canAccessRedirectTarget,
  canAccessWorkspace,
  canMechanicOperateDispatch,
  getDefaultRouteForRole,
  getPasswordStrength,
  isDuplicateSignUpUser,
  isSupportedOAuthProvider,
  mapAuthErrorMessage,
  parseOAuthCallbackParams,
  sanitizeRedirectPath,
  validateForgotPasswordInput,
  validateRegisterInput,
  validateResetPasswordInput,
  validateSignInInput,
} from '../src/features/auth/validation.ts'

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'user-1',
    email: 'user@example.com',
    fullName: 'Tariqul Islam',
    phone: '+8801700000000',
    avatarUrl: null,
    role: 'motorist',
    requestedRole: 'motorist',
    mechanicProfile: null,
    createdAt: '2026-12-13T00:00:00Z',
    ...overrides,
  }
}

describe('Phase A authentication validation and role authorization', () => {
  it('validates sign-in email and password inputs', () => {
    const emptyErrors = validateSignInInput({ email: '', password: '' })
    assert.ok(emptyErrors.email)
    assert.ok(emptyErrors.password)

    const badEmailErrors = validateSignInInput({
      email: 'not-an-email',
      password: 'Password1',
    })
    assert.ok(badEmailErrors.email)
    assert.equal(badEmailErrors.password, undefined)

    const validErrors = validateSignInInput({
      email: 'motorist@roadix.example',
      password: 'Password1',
    })
    assert.deepEqual(validErrors, {})
  })

  it('rejects self-registration as admin and enforces workshop name for mechanics', () => {
    const adminAttempt = validateRegisterInput({
      fullName: 'Tariqul Islam',
      email: 'admin-attempt@example.com',
      phone: '',
      password: 'Password1',
      confirmPassword: 'Password1',
      requestedRole: 'admin',
      workshopName: '',
    })
    assert.ok(adminAttempt.requestedRole)

    const missingWorkshop = validateRegisterInput({
      fullName: 'Kamrul Hasan',
      email: 'mech@example.com',
      phone: '',
      password: 'Password1',
      confirmPassword: 'Password1',
      requestedRole: 'mechanic',
      workshopName: '',
    })
    assert.ok(missingWorkshop.workshopName)

    const validMechanic = validateRegisterInput({
      fullName: 'Kamrul Hasan',
      email: 'mech@example.com',
      phone: '+8801711111111',
      password: 'Password1',
      confirmPassword: 'Password1',
      requestedRole: 'mechanic',
      workshopName: 'Tejgaon Rescue Garage',
    })
    assert.deepEqual(validMechanic, {})
  })

  it('routes each role to its authorized workspace and isolates cross-role access', () => {
    const motorist = makeProfile({ role: 'motorist', requestedRole: 'motorist' })
    const pendingMechanic = makeProfile({
      role: 'motorist',
      requestedRole: 'mechanic',
      mechanicProfile: {
        id: 'mech-1',
        userId: 'user-1',
        workshopName: 'Mirpur Auto Unit',
        vehicleSpecializations: [],
        serviceCategories: [],
        verificationStatus: 'pending',
        isOnline: false,
        reviewedAt: null,
        rejectionReason: null,
      },
    })
    const verifiedMechanic = makeProfile({
      role: 'mechanic',
      requestedRole: 'mechanic',
      mechanicProfile: {
        id: 'mech-2',
        userId: 'user-2',
        workshopName: 'Banani Mobile Tech',
        vehicleSpecializations: ['passenger_car'],
        serviceCategories: ['battery_electrical'],
        verificationStatus: 'verified',
        isOnline: true,
        reviewedAt: '2026-12-13T00:00:00Z',
        rejectionReason: null,
      },
    })
    const admin = makeProfile({ role: 'admin', requestedRole: 'motorist' })

    assert.equal(getDefaultRouteForRole(motorist), '/app/motorist')
    assert.equal(getDefaultRouteForRole(pendingMechanic), '/app/mechanic')
    assert.equal(getDefaultRouteForRole(verifiedMechanic), '/app/mechanic')
    assert.equal(getDefaultRouteForRole(admin), '/app/admin')

    assert.equal(canAccessWorkspace(null, ['motorist']), false)
    assert.equal(canAccessWorkspace(motorist, ['motorist']), true)
    assert.equal(canAccessWorkspace(motorist, ['mechanic']), false)
    assert.equal(canAccessWorkspace(motorist, ['admin']), false)

    assert.equal(canAccessWorkspace(pendingMechanic, ['mechanic']), true)
    assert.equal(canAccessWorkspace(pendingMechanic, ['admin']), false)
    assert.equal(canMechanicOperateDispatch(pendingMechanic), false)

    assert.equal(canAccessWorkspace(verifiedMechanic, ['mechanic']), true)
    assert.equal(canAccessWorkspace(verifiedMechanic, ['motorist']), false)
    assert.equal(canAccessWorkspace(verifiedMechanic, ['admin']), false)
    assert.equal(canMechanicOperateDispatch(verifiedMechanic), true)

    assert.equal(canAccessWorkspace(admin, ['admin']), true)
    assert.equal(canAccessWorkspace(admin, ['motorist']), false)
  })

  it('sanitizes redirect query targets to internal /app paths only', () => {
    assert.equal(sanitizeRedirectPath('/app/motorist'), '/app/motorist')
    assert.equal(
      sanitizeRedirectPath('/app/admin/verifications'),
      '/app/admin/verifications',
    )
    assert.equal(sanitizeRedirectPath('https://evil.example/app'), null)
    assert.equal(sanitizeRedirectPath('//evil.example/app'), null)
    assert.equal(sanitizeRedirectPath('/login'), null)
    assert.equal(sanitizeRedirectPath(null), null)
  })

  it('validates password reset flows and OAuth callback parameters', () => {
    assert.ok(validateForgotPasswordInput(''))
    assert.ok(validateForgotPasswordInput('invalid'))
    assert.equal(validateForgotPasswordInput('driver@roadix.example'), null)

    const mismatch = validateResetPasswordInput({
      password: 'Password1',
      confirmPassword: 'Password2',
    })
    assert.ok(mismatch.confirmPassword)
    assert.deepEqual(
      validateResetPasswordInput({
        password: 'Password1',
        confirmPassword: 'Password1',
      }),
      {},
    )

    assert.equal(isSupportedOAuthProvider('google'), true)
    assert.equal(isSupportedOAuthProvider('github'), true)
    assert.equal(isSupportedOAuthProvider('facebook'), true)
    assert.equal(isSupportedOAuthProvider('twitter'), false)

    const pkce = parseOAuthCallbackParams('?code=abc123', '')
    assert.equal(pkce.code, 'abc123')
    assert.equal(pkce.error, null)

    const errCb = parseOAuthCallbackParams(
      '?error=access_denied&error_description=User+cancelled+login',
      '',
    )
    assert.equal(errCb.error, 'access_denied')
    assert.equal(errCb.errorDescription, 'User cancelled login')

    const otpRecovery = parseOAuthCallbackParams(
      '?token_hash=tok_123&type=recovery',
      '',
    )
    assert.equal(otpRecovery.tokenHash, 'tok_123')
    assert.equal(otpRecovery.type, 'recovery')

    const hashCb = parseOAuthCallbackParams(
      '',
      '#access_token=at_1&refresh_token=rt_1&type=signup',
    )
    assert.equal(hashCb.accessToken, 'at_1')
    assert.equal(hashCb.refreshToken, 'rt_1')
    assert.equal(hashCb.hasImplicitTokens, true)

    assert.equal(getPasswordStrength('').score, 0)
    assert.equal(getPasswordStrength('weak').score, 1)
    assert.equal(getPasswordStrength('weakpass1').score, 3)
    assert.equal(getPasswordStrength('StrongPass1!').score, 4)

    const motoristProfile = makeProfile({ role: 'motorist' })
    assert.equal(
      canAccessRedirectTarget(motoristProfile, '/app/motorist/requests?new=1'),
      true,
    )
    assert.equal(canAccessRedirectTarget(motoristProfile, '/app/admin'), false)
  })

  it('detects duplicate obfuscated signups and maps Supabase auth errors cleanly', () => {
    assert.equal(isDuplicateSignUpUser(null), false)
    assert.equal(isDuplicateSignUpUser({ identities: [] }), true)
    assert.equal(isDuplicateSignUpUser({ identities: [{ id: '1' }] }), false)

    assert.match(
      mapAuthErrorMessage('429: email rate limit exceeded'),
      /rate limit/i,
    )
    assert.match(
      mapAuthErrorMessage('Email address "foo@roadix-verify.dev" is invalid'),
      /valid email address/i,
    )
    assert.match(
      mapAuthErrorMessage('User already registered'),
      /already exists/i,
    )
    assert.match(
      mapAuthErrorMessage('Invalid login credentials'),
      /incorrect/i,
    )
  })
})
