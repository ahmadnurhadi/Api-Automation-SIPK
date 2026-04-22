const { test, expect } = require('@playwright/test');

test.describe('API Testing - Daftar PTN', () => {
  const BASE_URL = 'http://117.53.144.150:3018';
  const ENDPOINT = '/sipk/ptn';

  test('Positive Test: Harus mengembalikan daftar PTN sesuai parameter query', async ({ request }) => {
    // 1. Mengirim request dengan Query Parameters
    const response = await request.get(`${BASE_URL}${ENDPOINT}`, {
      params: {
        limit: 10,
        page: 1,
      }
    });

    // 2. Validasi HTTP Status dan Header
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const responseBody = await response.json();

    // 3. Validasi Root Response Structure
    expect(responseBody).toMatchObject({
      isSuccess: true,
      statusCode: 200,
      responseMessage: 'berhasil'
    });

    // 4. Validasi Metadata Pagination
    const data = responseBody.data;
    expect(data.limit).toBe(10);
    expect(data.page).toBe(1);
    expect(typeof data.total).toBe('number');
    expect(typeof data.total_page).toBe('number');

    // 5. Validasi Integritas Data Rows
    expect(Array.isArray(data.rows)).toBe(true);
    expect(data.rows.length).toBeLessThanOrEqual(10);

    // 6. Schema Validation: Memastikan struktur tiap item di dalam rows benar
    data.rows.forEach((univ) => {
      expect(univ).toMatchObject({
        univ_id: expect.any(Number),
        univ_ket: expect.any(String),
        new_feature: expect.any(Number)
      });
      
      // Memastikan nama universitas tidak kosong
      expect(univ.univ_ket.length).toBeGreaterThan(0);
    });

    // 7. Data Consistency Check (Contoh pengecekan item pertama berdasarkan requirement)
    expect(data.rows[0].univ_ket).toBe('UNIVERSITAS SYIAH KUALA');
  });

  test('Negative Test: Request tanpa parameter ptn_id', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${ENDPOINT}`, {
      params: { limit: 5 }
    });
    
    expect(response.status()).toBe(200);
  });

  test('Performance Test: Response time untuk list PTN harus efisien', async ({ request }) => {
    const start = Date.now();
    const response = await request.get(`${BASE_URL}${ENDPOINT}?limit=10&page=1&ptn_id=1304`);
    const duration = Date.now() - start;

    console.log(`PTN API Response Time: ${duration}ms`);
    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(1200); // Batas toleransi sedikit lebih tinggi untuk data list besar
  });
});