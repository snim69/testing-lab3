import { test, expect } from '@playwright/test';
import { ShopPage } from './pages';

test('registration, login, search, cart, order and logout', async ({ page }) => {
  const product = { _id: 'p1', title: 'Blue Shirt', price: 20, images: [''], sizes: ['M'], brand: 'Brand', rating: 5, reviews: '1' };
  let cart: object[] = [];
  let order: object | undefined;
  await page.route('https://edgistify-assignment.vercel.app/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.method() === 'OPTIONS') { await route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' } }); return; }
    let response: unknown = {};
    if (path.endsWith('/users/register')) {
      expect(request.postDataJSON()).toMatchObject({ fullName: 'Test User', email: 'test@example.com' });
      response = { message: 'Registered' };
    } else if (path.endsWith('/users/login')) {
      expect(request.postDataJSON()).toMatchObject({ email: 'test@example.com', password: 'password123' });
      response = { token: 'test-token', userId: 'u1', message: 'Logged in' };
    } else if (path.endsWith('/products')) response = [product];
    else if (path.endsWith('/cart/add')) {
      expect(request.headers().authorization).toBe('Bearer test-token');
      expect(request.postDataJSON()).toMatchObject({ productId: 'p1', quantity: 1 });
      cart = [{ ...product, quantity: 1, img1: '' }];
      response = { message: 'Added to cart' };
    } else if (path.endsWith('/cart')) response = cart;
    else if (path.endsWith('/orders/create')) {
      expect(request.postDataJSON()).toMatchObject({ totalPrice: 20, shippingAddress: 'Main 1, Moscow, 123456' });
      order = { ...request.postDataJSON(), _id: 'o1' };
      cart = [];
    } else if (path.endsWith('/orders/get')) response = order ? [order] : [];
    else throw new Error(`Unexpected API request: ${path}`);
    await route.fulfill({ json: response, headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  const shop = new ShopPage(page);
  await shop.signup();
  await shop.login();
  await page.getByLabel('Search products').fill('shirt');
  await expect(page.getByRole('heading', { name: 'Blue Shirt' })).toBeVisible();
  await page.getByLabel('Search products').fill('missing');
  await expect(page.getByRole('heading', { name: 'Blue Shirt' })).toHaveCount(0);
  await page.getByLabel('Search products').fill('shirt');
  await page.getByRole('button', { name: 'Add Cart' }).click();
  await expect(page.getByText('Added to cart')).toBeVisible();
  await shop.checkout();
  await page.getByRole('button', { name: 'Logout' }).click();
  await expect(page).toHaveURL(/\/login/);
  expect(await page.evaluate(() => [localStorage.getItem('token'), localStorage.getItem('userId')])).toEqual([null, null]);
});
