const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://117.53.144.150:3018';

test.describe('API /sipk/prodi', () => {

  test('TC-API-001 - Valid Request', async ({ request }) => {
    const response = await request.get(
      `${BASE_URL}/sipk/prodi?limit=10&page=1&search&jenjang_id=1&ptn_id=942`
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.isSuccess).toBe(true);
    expect(body.statusCode).toBe(200);
    expect(body.responseMessage).toBe('berhasil');

    expect(body.data).toBeDefined();
    expect(body.data.limit).toBe(10);
    expect(body.data.page).toBe(1);
    expect(Array.isArray(body.data.rows)).toBe(true);
  });

});

test('TC-API-002 - Empty Data Handling', async ({ request }) => {
  const response = await request.get(
    `${BASE_URL}/sipk/prodi?limit=10&page=1&search&jenjang_id=1&ptn_id=942`
  );

  const body = await response.json();

  expect(body.data.total).toBe(0);
  expect(body.data.rows.length).toBe(0);
});

test('TC-API-003 - Invalid Page', async ({ request }) => {
  const response = await request.get(
    `${BASE_URL}/sipk/prodi?limit=10&page=-1&jenjang_id=1&ptn_id=942`
  );

  expect(response.status()).not.toBe(500); // API tidak boleh crash
});

test('TC-API-004 - SQL Injection Attempt', async ({ request }) => {
  const response = await request.get(
    `${BASE_URL}/sipk/prodi?limit=10&page=1&search=' OR 1=1 --&jenjang_id=1&ptn_id=942`
  );

  const body = await response.json();

  expect(response.status()).toBe(200);
  expect(body.isSuccess).toBe(true);
});