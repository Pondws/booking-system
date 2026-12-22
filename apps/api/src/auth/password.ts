import {
  randomBytes,
  scrypt as scryptCb,
  timingSafeEqual,
  ScryptOptions,
} from 'node:crypto';

const PARAMS = { N: 2 ** 17, r: 8, p: 1 } as const;
const KEY_LEN = 32;
const SALT_EN = 16;
const MAX_MEM = 256 * 1024 * 1024;

function scrypt(
  password: string,
  salt: Buffer,
  opts: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCb(
      password,
      salt,
      KEY_LEN,
      { ...opts, maxmem: MAX_MEM },
      (err, key) => (err ? reject(err) : resolve(key)),
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_EN);
  const key = await scrypt(password.normalize('NFKC'), salt, PARAMS);
  return [
    'scrypt',
    PARAMS.N,
    PARAMS.r,
    PARAMS.p,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$');
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  try {
    const [alg, n, r, p, saltB64, keyB64, ...rest] = stored.split('$');
    if (alg !== 'scrypt' || rest.length > 0 || !saltB64 || !keyB64)
      return false;

    const expected = Buffer.from(keyB64, 'base64url');
    if (expected.length !== KEY_LEN) return false;

    const actual = await scrypt(
      password.normalize('NFKC'),
      Buffer.from(saltB64, 'base64url'),
      {
        N: Number(n),
        r: Number(r),
        p: Number(p),
      },
    );

    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function needsRehash(stored: string): boolean {
  const [alg, n, r, p] = stored.split('$');
  return (
    alg !== 'scrypt' ||
    Number(n) < PARAMS.N ||
    Number(r) < PARAMS.r ||
    Number(p) < PARAMS.p
  );
}
