import bcrypt from 'bcryptjs'

const ROUNDS = 11

export const MIN_PASSWORD_LENGTH = 8

export const hashPassword = (plain: string) => bcrypt.hash(plain, ROUNDS)

export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash)

/**
 * A real bcrypt hash to compare against when the email is unknown, so "wrong email" and
 * "wrong password" take the same time (prevents finding valid emails by timing).
 */
let dummyHash: Promise<string> | null = null
export const getDummyHash = () => (dummyHash ??= bcrypt.hash('not-a-real-password', ROUNDS))
