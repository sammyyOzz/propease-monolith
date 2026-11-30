import { config } from '../../src/config/config';
import { DojahProvider } from '../../src/services/identity/dojah.provider';

const mockFetch = (status: number, body: unknown) =>
  jest
    .fn()
    .mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });

const person = { firstName: 'John', lastName: 'Musa', dateOfBirth: '1982-01-01' };

describe('DojahProvider', () => {
  const provider = new DojahProvider();
  const originalFetch = global.fetch;

  beforeAll(() => {
    Object.assign(config.dojah, {
      appId: 'app-id',
      secretKey: 'secret',
      baseUrl: 'https://sandbox.dojah.io',
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('sends the raw secret key and AppId headers', async () => {
    const fetchMock = mockFetch(200, {
      entity: { first_name: 'John', last_name: 'Musa', date_of_birth: '1982-01-01' },
    });
    global.fetch = fetchMock;

    await provider.verify({ idType: 'nin', idNumber: '70123456789', ...person });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://sandbox.dojah.io/api/v1/kyc/nin?nin=70123456789');
    expect(init.headers).toEqual({ Authorization: 'secret', AppId: 'app-id' });
  });

  it('NIN: verified when names (any case) and date of birth match', async () => {
    global.fetch = mockFetch(200, {
      entity: { first_name: 'JOHN', last_name: 'musa ', date_of_birth: '1982-01-01' },
    });

    const result = await provider.verify({ idType: 'nin', idNumber: '70123456789', ...person });

    expect(result).toEqual({
      provider: 'dojah',
      status: 'verified',
      checks: [
        { field: 'first_name', matched: true },
        { field: 'last_name', matched: true },
        { field: 'date_of_birth', matched: true },
      ],
    });
  });

  it('NIN: mismatch when the date of birth differs', async () => {
    global.fetch = mockFetch(200, {
      entity: { first_name: 'John', last_name: 'Musa', date_of_birth: '1990-05-05' },
    });

    const result = await provider.verify({ idType: 'nin', idNumber: '70123456789', ...person });

    expect(result.status).toBe('mismatch');
    expect(result.checks.find((c) => c.field === 'date_of_birth')?.matched).toBe(false);
  });

  it('BVN: sends the fields to match and reads per-field status', async () => {
    const fetchMock = mockFetch(200, {
      entity: {
        bvn: { value: '2*****22222', status: true },
        first_name: { confidence_value: 100, status: true },
        last_name: { confidence_value: 40, status: false },
      },
    });
    global.fetch = fetchMock;

    const result = await provider.verify({ idType: 'bvn', idNumber: '22222222222', ...person });

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://sandbox.dojah.io/api/v1/kyc/bvn?bvn=22222222222&first_name=John&last_name=Musa&dob=1982-01-01',
    );
    // No dob result in the response, so it isn't counted
    expect(result).toEqual({
      provider: 'dojah',
      status: 'mismatch',
      checks: [
        { field: 'first_name', matched: true, confidence: 100 },
        { field: 'last_name', matched: false, confidence: 40 },
      ],
    });
  });

  it('returns not_found when Dojah has no record', async () => {
    global.fetch = mockFetch(400, { error: 'BVN not found' });
    const bvn = await provider.verify({ idType: 'bvn', idNumber: '11111111111', ...person });
    expect(bvn).toEqual({ provider: 'dojah', status: 'not_found', checks: [] });

    global.fetch = mockFetch(404, {});
    const nin = await provider.verify({ idType: 'nin', idNumber: '11111111111', ...person });
    expect(nin.status).toBe('not_found');
  });

  it('throws a 502 for other provider errors (e.g. wallet empty)', async () => {
    global.fetch = mockFetch(402, { error: 'Insufficient balance' });

    await expect(
      provider.verify({ idType: 'nin', idNumber: '70123456789', ...person }),
    ).rejects.toMatchObject({
      statusCode: 502,
      message: 'Identity check failed: Insufficient balance',
    });
  });

  it('refuses to run without keys', async () => {
    Object.assign(config.dojah, { appId: '' });
    await expect(
      provider.verify({ idType: 'nin', idNumber: '70123456789', ...person }),
    ).rejects.toMatchObject({ statusCode: 500 });
    Object.assign(config.dojah, { appId: 'app-id' });
  });
});
