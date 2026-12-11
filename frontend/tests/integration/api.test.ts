import { afterEach, describe, expect, it, vi } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import api, { addToCart, login } from '../../src/api/api';

const mock = new MockAdapter(api);
afterEach(() => { mock.reset(); vi.unstubAllGlobals(); });
describe('API client', () => {
  it('sends login data to the user endpoint', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null });
    mock.onPost('/users/login', { email: 'test@example.com', password: 'password123' }).reply(200, { token: 'token' });
    expect((await login({ email: 'test@example.com', password: 'password123' })).data.token).toBe('token');
  });
  it('sends the token and cart data', async () => {
    vi.stubGlobal('localStorage', { getItem: () => 'token' });
    mock.onPost('/cart/add').reply((config) => {
      expect(config.headers?.Authorization).toBe('Bearer token');
      expect(JSON.parse(config.data)).toEqual({ productId: 'p1', quantity: 1 });
      return [200, { message: 'Added' }];
    });
    expect((await addToCart({ productId: 'p1', quantity: 1 })).data.message).toBe('Added');
  });
});
