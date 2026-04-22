const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://117.53.144.150:3018';

test.describe('API /sipk/ptn', () => {

  test('TC-PTN-001 - Valid Request', async ({ request }) => {
    const response = await request.get(
      `${BASE_URL}/sipk/ptn?limit=4&page=1&search&jenjang_id&ptn_id=`
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    // Basic validation
    expect(body.isSuccess).toBe(true);
    expect(body.statusCode).toBe(200);
    expect(body.responseMessage).toBe('berhasil');

    // Pagination validation
    expect(body.data.limit).toBe(4);
    expect(body.data.page).toBe(1);
    expect(body.data.total).toBeGreaterThan(0);
    expect(body.data.total_page).toBeGreaterThan(0);

    // Rows validation
    expect(Array.isArray(body.data.rows)).toBe(true);
    expect(body.data.rows.length).toBe(4);
  });

});

test('TC-PTN-002 - Validate Row Schema', async ({ request }) => {
  const response = await request.get(
    `${BASE_URL}/sipk/ptn?limit=4&page=1`
  );

  const body = await response.json();

  body.data.rows.forEach(row => {
    expect(typeof row.univ_id).toBe('number');
    expect(typeof row.univ_ket).toBe('string');
    expect(typeof row.new_feature).toBe('number');
  });
});

test('TC-PTN-003 - Validate First Row Data', async ({ request }) => {
  const response = await request.get(
    `${BASE_URL}/sipk/ptn?limit=4&page=1`
  );

  const body = await response.json();
  const first = body.data.rows[0];

  expect(first.univ_ket).toContain('UNIVERSITAS');
});

test('TC-PTN-004 - Invalid Page', async ({ request }) => {
  const response = await request.get(
    `${BASE_URL}/sipk/ptn?limit=4&page=-1`
  );

  expect(response.status()).not.toBe(500);
});

test('TC-PTN-005 - Large Limit', async ({ request }) => {
  const response = await request.get(
    `${BASE_URL}/sipk/ptn?limit=1000&page=1`
  );

  expect(response.status()).toBe(200);
});

test('TC-PTN-006 - Pagination Consistency', async ({ request }) => {
  const response = await request.get(
    `${BASE_URL}/sipk/ptn?limit=4&page=1`
  );

  const body = await response.json();

  const calculatedTotalPage = Math.ceil(body.data.total / body.data.limit);

  expect(body.data.total_page).toBe(calculatedTotalPage);
});

test('TC-PTN-007 - SQL Injection Attempt', async ({ request }) => {
  const response = await request.get(
    `${BASE_URL}/sipk/ptn?search=' OR 1=1 --`
  );

  expect(response.status()).toBe(200);
});