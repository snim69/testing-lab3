import { expect, type Page } from '@playwright/test';
export class ShopPage {
  constructor(readonly page: Page) {}
  async signup() {
    await this.page.goto('/signup');
    await this.page.getByPlaceholder('Name').fill('Test User');
    await this.page.getByPlaceholder('Email').fill('test@example.com');
    await this.page.getByPlaceholder('Password').fill('password123');
    await this.page.getByRole('button', { name: 'Sign Up' }).click();
    await expect(this.page).toHaveURL(/\/login/, { timeout: 8000 });
  }
  async login() {
    await this.page.locator('input[type=email]').fill('test@example.com');
    await this.page.locator('input[type=password]').fill('password123');
    await this.page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(this.page).toHaveURL(/\/$/, { timeout: 8000 });
  }
  async checkout() {
    await this.page.getByRole('navigation').getByRole('link', { name: 'Cart', exact: true }).click();
    await expect(this.page.getByText('Blue Shirt')).toBeVisible();
    await this.page.getByRole('button', { name: /Proceed to Checkout/ }).click();
    for (const [name, value] of Object.entries({ firstName: 'Test', lastName: 'User', email: 'test@example.com', address: 'Main 1', city: 'Moscow', pinCode: '123456' }))
      await this.page.locator(`input[name="${name}"]`).fill(value);
    await this.page.getByRole('button', { name: 'Place Order' }).click();
    await expect(this.page.getByRole('heading', { name: 'Order Placed Successfully!' })).toBeVisible();
  }
}
