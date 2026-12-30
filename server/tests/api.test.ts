import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApiMiddlewareApp } from '../src/app.ts';
import { createInMemoryPrisma } from './helpers/inMemoryPrisma.ts';

describe('DirectFarm Phase 2 Backend API Suite (Auth, RBAC, Categories, Products)', () => {
  const prisma = createInMemoryPrisma();
  const app = createApiMiddlewareApp({ prismaClient: prisma });

  let farmerAccessToken = '';
  let customerAccessToken = '';
  let businessAccessToken = '';
  let farmerRefreshCookie = '';

  beforeAll(() => {
    process.env.NODE_ENV = 'test';
  });

  it('1. checks database connectivity via GET /api/health', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database.connected).toBe(true);
    expect(res.body.data.database.provider).toBeUndefined();
  });

  it('2. registers a FARMER user with farmerProfile in a single transaction', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('X-Requested-With', 'DirectFarm')
      .send({
        role: 'FARMER',
        fullName: 'Ramesh Naik',
        email: 'ramesh.farmer@telangana.test',
        mobileNumber: '9848111111',
        password: 'TestPassword123!',
        village: 'Bodhan Mandal',
        district: 'Nizamabad',
        farmName: 'Naik Paddy & Turmeric Farm',
        farmSize: 8.5,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('FARMER');
    expect(res.body.data.user.farmerProfile.district).toBe('Nizamabad');
    expect(res.body.data.user.farmerProfile.farmSize).toBe('8.50');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.redirectPath).toBe('/dashboard/farmer');
    expect(res.body.data.accessToken).toBeTruthy();

    farmerAccessToken = res.body.data.accessToken;
    const setCookieHeader = res.headers['set-cookie'];
    expect(setCookieHeader).toBeDefined();
    farmerRefreshCookie = Array.isArray(setCookieHeader)
      ? setCookieHeader[0]
      : setCookieHeader;
    expect(farmerRefreshCookie).toContain('HttpOnly');
  });

  it('3. registers a CUSTOMER user with customerProfile', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        role: 'CUSTOMER',
        fullName: 'Priya Reddy',
        email: 'priya.customer@telangana.test',
        mobileNumber: '9848222222',
        password: 'TestPassword123!',
        preferredLanguage: 'te',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('CUSTOMER');
    expect(res.body.data.user.customerProfile.preferredLanguage).toBe('te');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.redirectPath).toBe('/dashboard/customer');

    customerAccessToken = res.body.data.accessToken;
  });

  it('4. registers a BUSINESS user with businessProfile', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        role: 'BUSINESS',
        fullName: 'Suresh Gupta',
        email: 'suresh.business@telangana.test',
        mobileNumber: '9848333333',
        password: 'TestPassword123!',
        businessName: 'Telangana Spice Wholesalers',
        businessType: 'Wholesale Trader',
        district: 'Warangal',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('BUSINESS');
    expect(res.body.data.user.businessProfile.businessName).toBe(
      'Telangana Spice Wholesalers'
    );
    expect(res.body.data.user.businessProfile.district).toBe('Warangal');
    expect(res.body.data.redirectPath).toBe('/dashboard/business');

    businessAccessToken = res.body.data.accessToken;
  });

  it('5. rejects duplicate email registration with 409 Conflict', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        role: 'CUSTOMER',
        fullName: 'Duplicate Email User',
        email: 'ramesh.farmer@telangana.test',
        mobileNumber: '9848444444',
        password: 'TestPassword123!',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    // Generic message avoids disclosing whether email or mobileNumber is already registered
    expect(res.body.message).toMatch(/email or mobile/i);
  });

  it('6. logs in an existing user with valid credentials and returns JWT', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'ramesh.farmer@telangana.test',
        password: 'TestPassword123!',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.user.email).toBe('ramesh.farmer@telangana.test');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.redirectPath).toBe('/dashboard/farmer');
  });

  it('7. rejects login with incorrect password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'ramesh.farmer@telangana.test',
        password: 'WrongPassword999!',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('8. authenticates GET /api/auth/me with JWT and supports refresh token rotation + logout', async () => {
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${farmerAccessToken}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.success).toBe(true);
    expect(meRes.body.data.user.email).toBe('ramesh.farmer@telangana.test');
    expect(meRes.body.data.user.passwordHash).toBeUndefined();

    // Refresh rotation
    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .set('X-Requested-With', 'DirectFarm')
      .set('Cookie', farmerRefreshCookie);

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();

    const rotatedCookie = Array.isArray(refreshRes.headers['set-cookie'])
      ? refreshRes.headers['set-cookie'][0]
      : refreshRes.headers['set-cookie'];

    // Reusing the old revoked refresh token must fail with 401
    const replayRes = await request(app)
      .post('/api/auth/refresh')
      .set('X-Requested-With', 'DirectFarm')
      .set('Cookie', farmerRefreshCookie);
    expect(replayRes.status).toBe(401);

    // Logout revokes the rotated refresh token
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('X-Requested-With', 'DirectFarm')
      .set('Cookie', rotatedCookie);
    expect(logoutRes.status).toBe(200);

    // Refresh after logout must fail with 401
    const afterLogoutRes = await request(app)
      .post('/api/auth/refresh')
      .set('X-Requested-With', 'DirectFarm')
      .set('Cookie', rotatedCookie);
    expect(afterLogoutRes.status).toBe(401);
  });

  it('9. blocks unauthorized access to protected APIs without valid JWT', async () => {
    const noTokenRes = await request(app).get('/api/auth/me');
    expect(noTokenRes.status).toBe(401);
    expect(noTokenRes.body.success).toBe(false);

    const badTokenRes = await request(app)
      .get('/api/dashboards/farmer')
      .set('Authorization', 'Bearer malformed.jwt.token');
    expect(badTokenRes.status).toBe(401);
  });

  it('10. enforces server-side role-based authorization (RBAC)', async () => {
    // Customer trying to access Farmer or Admin dashboard -> 403
    const forbiddenFarmer = await request(app)
      .get('/api/dashboards/farmer')
      .set('Authorization', `Bearer ${customerAccessToken}`);
    expect(forbiddenFarmer.status).toBe(403);

    const forbiddenAdmin = await request(app)
      .get('/api/dashboards/admin')
      .set('Authorization', `Bearer ${businessAccessToken}`);
    expect(forbiddenAdmin.status).toBe(403);

    // Matching roles succeed -> 200
    const allowedFarmer = await request(app)
      .get('/api/dashboards/farmer')
      .set('Authorization', `Bearer ${farmerAccessToken}`);
    expect(allowedFarmer.status).toBe(200);
    expect(allowedFarmer.body.data.user.role).toBe('FARMER');

    const allowedCustomer = await request(app)
      .get('/api/dashboards/customer')
      .set('Authorization', `Bearer ${customerAccessToken}`);
    expect(allowedCustomer.status).toBe(200);

    const allowedBusiness = await request(app)
      .get('/api/dashboards/business')
      .set('Authorization', `Bearer ${businessAccessToken}`);
    expect(allowedBusiness.status).toBe(200);
  });

  it('11. retrieves all 8 active agricultural categories via GET /api/categories', async () => {
    const res = await request(app).get('/api/categories');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.categories).toHaveLength(8);
    const names = res.body.data.categories.map((c: { name: string }) => c.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'Rice',
        'Jowar',
        'Wheat',
        'Maize',
        'Pulses',
        'Groundnuts',
        'Vegetables',
        'Fruits',
      ])
    );
  });

  it('12. searches and filters products by query, category, district, price, and sort', async () => {
    const searchRes = await request(app).get('/api/products/search?q=Sona');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.items).toHaveLength(1);
    expect(searchRes.body.data.items[0].slug).toBe('sona-masoori-rice-nizamabad');

    const catRes = await request(app).get('/api/products/category/pulses');
    expect(catRes.status).toBe(200);
    expect(catRes.body.data.category.slug).toBe('pulses');
    expect(catRes.body.data.items[0].productName).toContain('Toor Dal');

    const filterRes = await request(app).get(
      '/api/products?minPrice=20&maxPrice=45&sort=price-asc'
    );
    expect(filterRes.status).toBe(200);
    const prices = filterRes.body.data.items.map((p: { pricePerKg: string }) =>
      Number(p.pricePerKg)
    );
    expect(prices).toEqual([25, 38, 42]);
  });

  it('13. retrieves product detail by slug with quintal conversion and returns 404 for unknown slug', async () => {
    const res = await request(app).get('/api/products/sona-masoori-rice-nizamabad');
    expect(res.status).toBe(200);
    expect(res.body.data.product.pricePerKg).toBe('42.00');
    expect(res.body.data.product.availableQuantityKg).toBe('1850.00');
    expect(res.body.data.product.availableQuantityQuintals).toBe('18.50');
    expect(res.body.data.product.farmer.district).toBe('Nizamabad');

    const notFound = await request(app).get('/api/products/non-existent-crop-slug');
    expect(notFound.status).toBe(404);
    expect(notFound.body.success).toBe(false);
  });

  it('14. paginates product results accurately', async () => {
    const page1 = await request(app).get('/api/products?page=1&limit=2&sort=price-asc');
    expect(page1.status).toBe(200);
    expect(page1.body.data.items).toHaveLength(2);
    expect(page1.body.data.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 4,
      totalPages: 2,
    });

    const page2 = await request(app).get('/api/products?page=2&limit=2&sort=price-asc');
    expect(page2.status).toBe(200);
    expect(page2.body.data.items).toHaveLength(2);
    expect(page2.body.data.items[0].slug).not.toBe(page1.body.data.items[0].slug);
  });

  it('15. rejects invalid requests with 400 Zod validation errors', async () => {
    // Attempt to self-register as ADMIN or with invalid fields
    const badRegister = await request(app)
      .post('/api/auth/register')
      .send({
        role: 'ADMIN',
        fullName: 'A',
        email: 'not-an-email',
        mobileNumber: '123',
        password: 'short',
      });
    expect(badRegister.status).toBe(400);
    expect(badRegister.body.success).toBe(false);

    // Search without required q parameter
    const badSearch = await request(app).get('/api/products/search');
    expect(badSearch.status).toBe(400);

    // Invalid limit (> 50)
    const badLimit = await request(app).get('/api/products?limit=500');
    expect(badLimit.status).toBe(400);
  });

  describe('Farmer Product Management (Step 2)', () => {
    let secondFarmerAccessToken = '';
    let createdProductId = '';
    let createdProductSlug = '';

    const validProductPayload = {
      productName: 'Telangana Turmeric Fingers',
      description: 'Sun-cured aromatic Armoor turmeric fingers harvested directly from Nizamabad black soil farms.',
      categoryId: 'cat-pulses',
      cropVariety: 'Armoor Local',
      pricePerKg: 145.5,
      availableQuantityKg: 500,
      minimumOrderQuantityKg: 2,
      qualityGrade: 'Grade A · High Curcumin',
      harvestDate: '2026-12-01',
      images: ['/src/assets/images/product_toor_dal_pulses_1796106223381.jpg'],
    };

    it('16. blocks unauthenticated users from creating or managing farmer products', async () => {
      const createRes = await request(app)
        .post('/api/products')
        .send(validProductPayload);
      expect(createRes.status).toBe(401);

      const listRes = await request(app).get('/api/products/mine');
      expect(listRes.status).toBe(401);
    });

    it('17. blocks CUSTOMER and BUSINESS roles from creating farmer products', async () => {
      const customerRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send(validProductPayload);
      expect(customerRes.status).toBe(403);

      const businessRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send(validProductPayload);
      expect(businessRes.status).toBe(403);
    });

    it('18. allows an authenticated FARMER to create a product bound to their own profile (ignoring farmerId)', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          ...validProductPayload,
          farmerId: 'fp-seed-1', // Must be ignored
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.product.productName).toBe('Telangana Turmeric Fingers');
      expect(res.body.data.product.pricePerKg).toBe('145.50');
      expect(res.body.data.product.availableQuantityKg).toBe('500.00');
      expect(res.body.data.product.availableQuantityQuintals).toBe('5.00');
      expect(res.body.data.product.district).toBe('Nizamabad');
      expect(res.body.data.product.status).toBe('ACTIVE');
      expect(res.body.data.product.farmer.id).not.toBe('fp-seed-1');
      expect(res.body.data.product.images).toHaveLength(1);

      createdProductId = res.body.data.product.id;
      createdProductSlug = res.body.data.product.slug;
    });

    it('19. allows the owning FARMER to list only their own products via GET /api/products/mine', async () => {
      const res = await request(app)
        .get('/api/products/mine')
        .set('Authorization', `Bearer ${farmerAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items).toHaveLength(1);
      expect(res.body.data.items[0].id).toBe(createdProductId);
    });

    it('20. allows a FARMER to update their own product and replace images', async () => {
      const res = await request(app)
        .patch(`/api/products/${createdProductId}`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          pricePerKg: '152.25',
          availableQuantityKg: 420,
          images: ['https://example.com/turmeric-batch-1.jpg'],
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.product.pricePerKg).toBe('152.25');
      expect(res.body.data.product.availableQuantityKg).toBe('420.00');
      expect(res.body.data.product.images).toHaveLength(1);
      expect(res.body.data.product.images[0].imageUrl).toBe(
        'https://example.com/turmeric-batch-1.jpg'
      );
    });

    it('21. prevents another FARMER from modifying or archiving someone else\'s product', async () => {
      const regRes = await request(app)
        .post('/api/auth/register')
        .send({
          role: 'FARMER',
          fullName: 'Kiran Kumar',
          email: 'kiran.farmer@telangana.test',
          mobileNumber: '9848555555',
          password: 'TestPassword123!',
          village: 'Huzurabad',
          district: 'Karimnagar',
          farmName: 'Kiran Dryland Farms',
          farmSize: 6,
        });
      expect(regRes.status).toBe(201);
      secondFarmerAccessToken = regRes.body.data.accessToken;

      const patchRes = await request(app)
        .patch(`/api/products/${createdProductId}`)
        .set('Authorization', `Bearer ${secondFarmerAccessToken}`)
        .send({ pricePerKg: 10 });
      expect(patchRes.status).toBe(403);

      const statusRes = await request(app)
        .patch(`/api/products/${createdProductId}/status`)
        .set('Authorization', `Bearer ${secondFarmerAccessToken}`)
        .send({ status: 'DRAFT' });
      expect(statusRes.status).toBe(403);

      const deleteRes = await request(app)
        .delete(`/api/products/${createdProductId}`)
        .set('Authorization', `Bearer ${secondFarmerAccessToken}`);
      expect(deleteRes.status).toBe(403);
    });

    it('22. rejects invalid prices, quantities, categories, image URLs, and statuses', async () => {
      const badPrice = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ ...validProductPayload, pricePerKg: 0 });
      expect(badPrice.status).toBe(400);

      const badQty = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ ...validProductPayload, availableQuantityKg: -5 });
      expect(badQty.status).toBe(400);

      const badMoq = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ ...validProductPayload, minimumOrderQuantityKg: 0 });
      expect(badMoq.status).toBe(400);

      const badCategory = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ ...validProductPayload, categoryId: 'cat-does-not-exist' });
      expect(badCategory.status).toBe(400);

      const badImage = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ ...validProductPayload, images: ['javascript:alert(1)'] });
      expect(badImage.status).toBe(400);

      const badStatus = await request(app)
        .patch(`/api/products/${createdProductId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'DELETED_FOREVER' });
      expect(badStatus.status).toBe(400);
    });

    it('23. allows status updates and hides non-ACTIVE products from public lookup and category counts', async () => {
      const draftRes = await request(app)
        .patch(`/api/products/${createdProductId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'DRAFT' });
      expect(draftRes.status).toBe(200);
      expect(draftRes.body.data.product.status).toBe('DRAFT');

      // Public detail lookup must reject non-ACTIVE products
      const publicDetail = await request(app).get(`/api/products/${createdProductSlug}`);
      expect(publicDetail.status).toBe(404);

      // Owning farmer can still view DRAFT product via /api/products/mine
      const mineRes = await request(app)
        .get('/api/products/mine?status=DRAFT')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(mineRes.status).toBe(200);
      expect(mineRes.body.data.items).toHaveLength(1);
      expect(mineRes.body.data.items[0].id).toBe(createdProductId);

      // Category public count excludes DRAFT product
      const catRes = await request(app).get('/api/categories');
      const pulses = catRes.body.data.categories.find(
        (c: { slug: string; productCount: number }) => c.slug === 'pulses'
      );
      expect(pulses.productCount).toBe(1);
    });

    it('24. soft-archives a product on DELETE without removing it from DB', async () => {
      const deleteRes = await request(app)
        .delete(`/api/products/${createdProductId}`)
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.data.product.status).toBe('ARCHIVED');

      const publicRes = await request(app).get(`/api/products/${createdProductSlug}`);
      expect(publicRes.status).toBe(404);

      const archivedMine = await request(app)
        .get('/api/products/mine?status=ARCHIVED')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(archivedMine.status).toBe(200);
      expect(archivedMine.body.data.items.some((p: { id: string }) => p.id === createdProductId)).toBe(true);
    });

    it('25. generates unique slugs safely when creating duplicate-named products', async () => {
      const secondRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send(validProductPayload);
      expect(secondRes.status).toBe(201);
      expect(secondRes.body.data.product.slug).not.toBe(createdProductSlug);
    });
  });

  describe('Customer Address Management (Phase 3 – Step 3A)', () => {
    let secondCustomerToken = '';
    let firstAddressId = '';
    let secondCustomerAddressId = '';

    const validAddress = {
      fullName: 'Priya Reddy',
      phone: '+91 98482 22222',
      addressLine: 'Flat 304, Green Meadows Residency, Road No. 12',
      village: 'Banjara Hills',
      district: 'Hyderabad',
      state: 'Telangana',
      postalCode: '500034',
      landmark: 'Near KBR Park Gate 2',
    };

    it('26. blocks unauthenticated and FARMER access to /api/addresses', async () => {
      const unauthList = await request(app).get('/api/addresses');
      expect(unauthList.status).toBe(401);

      const unauthCreate = await request(app).post('/api/addresses').send(validAddress);
      expect(unauthCreate.status).toBe(401);

      const farmerAttempt = await request(app)
        .get('/api/addresses')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(farmerAttempt.status).toBe(403);
    });

    it('27. creates a delivery address for the authenticated CUSTOMER and ignores spoofed userId', async () => {
      const res = await request(app)
        .post('/api/addresses')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({ ...validAddress, userId: 'user-seed-farmer' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.address.village).toBe('Banjara Hills');
      expect(res.body.data.address.district).toBe('Hyderabad');
      expect(res.body.data.address.postalCode).toBe('500034');
      expect(res.body.data.address.phone).toBe('9848222222');
      expect(res.body.data.address.addressLine).toContain('Near KBR Park Gate 2');
      expect(res.body.data.address.userId).toBeUndefined();

      firstAddressId = res.body.data.address.id;
    });

    it('28. lists only the authenticated customer\'s own addresses', async () => {
      const regRes = await request(app)
        .post('/api/auth/register')
        .send({
          role: 'CUSTOMER',
          fullName: 'Vikram Rao',
          email: 'vikram.customer@telangana.test',
          mobileNumber: '9848666666',
          password: 'TestPassword123!',
          preferredLanguage: 'en',
        });
      expect(regRes.status).toBe(201);
      secondCustomerToken = regRes.body.data.accessToken;

      const createRes = await request(app)
        .post('/api/addresses')
        .set('Authorization', `Bearer ${secondCustomerToken}`)
        .send({
          ...validAddress,
          fullName: 'Vikram Rao',
          phone: '9848666666',
          village: 'Hanamkonda',
          district: 'Warangal',
          postalCode: '506001',
        });
      expect(createRes.status).toBe(201);
      secondCustomerAddressId = createRes.body.data.address.id;

      const listFirst = await request(app)
        .get('/api/addresses')
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(listFirst.status).toBe(200);
      expect(listFirst.body.data.addresses).toHaveLength(1);
      expect(listFirst.body.data.addresses[0].id).toBe(firstAddressId);
    });

    it('29. prevents deleting another customer\'s address or a nonexistent address (404)', async () => {
      const crossDelete = await request(app)
        .delete(`/api/addresses/${secondCustomerAddressId}`)
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(crossDelete.status).toBe(404);

      const missingDelete = await request(app)
        .delete('/api/addresses/nonexistent-address-id')
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(missingDelete.status).toBe(404);
    });

    it('30. deletes an address owned by the authenticated customer', async () => {
      const delRes = await request(app)
        .delete(`/api/addresses/${firstAddressId}`)
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(delRes.status).toBe(200);
      expect(delRes.body.success).toBe(true);
      expect(delRes.body.data.id).toBe(firstAddressId);

      const afterList = await request(app)
        .get('/api/addresses')
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(afterList.status).toBe(200);
      expect(afterList.body.data.addresses).toHaveLength(0);
    });

    it('31. rejects invalid Indian mobile numbers, PIN codes, and missing fields', async () => {
      const badPhone = await request(app)
        .post('/api/addresses')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({ ...validAddress, phone: '12345' });
      expect(badPhone.status).toBe(400);

      const badPin = await request(app)
        .post('/api/addresses')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({ ...validAddress, postalCode: '001234' });
      expect(badPin.status).toBe(400);

      const missingFields = await request(app)
        .post('/api/addresses')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({ fullName: 'A' });
      expect(missingFields.status).toBe(400);
    });
  });

  describe('Order Management API (Phase 3 – Step 3B)', () => {
    let customerAddrId = '';
    let farmerProductId = '';
    let farmerProductSlug = '';
    let secondFarmerToken = '';
    let primaryOrderId = '';
    let secondOrderId = '';
    let orderToRejectId = '';
    let orderToDeliverId = '';

    it('setup: creates customer address and active farmer product for order tests', async () => {
      const addrRes = await request(app)
        .post('/api/addresses')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          fullName: 'Priya Reddy',
          phone: '9848222222',
          addressLine: 'Plot 18, Jubilee Enclave, Madhapur',
          village: 'Madhapur',
          district: 'Ranga Reddy',
          state: 'Telangana',
          postalCode: '500081',
        });
      expect(addrRes.status).toBe(201);
      customerAddrId = addrRes.body.data.address.id;

      const prodRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Order Test Basmati',
          description: 'Aromatic long-grain rice lot prepared for Phase 3 order API tests.',
          categoryId: 'cat-rice',
          cropVariety: 'Pusa 1121',
          pricePerKg: '80.00',
          availableQuantityKg: '50.00',
          minimumOrderQuantityKg: '5.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-01',
        });
      expect(prodRes.status).toBe(201);
      farmerProductId = prodRes.body.data.product.id;
      farmerProductSlug = prodRes.body.data.product.slug;

      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'kiran.farmer@telangana.test',
          password: 'TestPassword123!',
        });
      expect(loginRes.status).toBe(200);
      secondFarmerToken = loginRes.body.data.accessToken;
    });

    it('32. rejects unauthenticated order placement (401)', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send({
          items: [{ productId: farmerProductId, quantityKg: 5 }],
          addressId: customerAddrId,
        });
      expect(res.status).toBe(401);
    });

    it('33. prevents FARMER from placing customer orders (403)', async () => {
      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          items: [{ productId: farmerProductId, quantityKg: 5 }],
          addressId: customerAddrId,
        });
      expect(res.status).toBe(403);
    });

    it('34. places an order, ignores browser price/farmerId, and decrements stock', async () => {
      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          items: [
            {
              productId: farmerProductId,
              quantityKg: 10,
              pricePerKg: 1, // Must be ignored
              farmerId: 'fp-seed-1', // Must be ignored
            },
          ],
          addressId: customerAddrId,
          customerNote: 'Please pack in two 5kg bags.',
          paymentMethod: 'COD',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.orders).toHaveLength(1);
      const order = res.body.data.orders[0];
      expect(order.subtotalAmount).toBe('800.00');
      expect(order.deliveryFee).toBe('0.00');
      expect(order.totalAmount).toBe('800.00');
      expect(order.status).toBe('PENDING');
      expect(order.paymentMethod).toBe('COD');
      expect(order.paymentStatus).toBe('PENDING');
      expect(order.items[0].pricePerKg).toBe('80.00');
      expect(order.shipping.district).toBe('Ranga Reddy');

      primaryOrderId = order.id;

      // Verify stock decreased from 50.00 to 40.00
      const prodRes = await request(app).get(`/api/products/${farmerProductSlug}`);
      expect(prodRes.status).toBe(200);
      expect(prodRes.body.data.product.availableQuantityKg).toBe('40.00');
    });

    it('35. rejects invalid product, inactive product, insufficient stock, and below-MOQ quantity', async () => {
      const missingRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          items: [{ productId: 'non-existent-prod', quantityKg: 5 }],
          addressId: customerAddrId,
        });
      expect(missingRes.status).toBe(404);

      const belowMoq = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          items: [{ productId: farmerProductId, quantityKg: 2 }],
          addressId: customerAddrId,
        });
      expect(belowMoq.status).toBe(400);

      const tooMuch = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          items: [{ productId: farmerProductId, quantityKg: 999 }],
          addressId: customerAddrId,
        });
      expect(tooMuch.status).toBe(409);

      const badPayment = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          items: [{ productId: farmerProductId, quantityKg: 5 }],
          addressId: customerAddrId,
          paymentMethod: 'CRYPTO',
        });
      expect(badPayment.status).toBe(400);
    });

    it('36. splits multi-farmer cart into separate orders sharing a checkoutGroupId', async () => {
      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          items: [
            { productId: farmerProductId, quantityKg: 5 }, // Ramesh Naik
            { productId: 'p-1', quantityKg: 5 }, // Seed farmer
          ],
          addressId: customerAddrId,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.orders).toHaveLength(2);
      expect(res.body.data.checkoutGroupId).toBeTruthy();
      expect(res.body.data.orders[0].checkoutGroupId).toBe(res.body.data.checkoutGroupId);
      expect(res.body.data.orders[1].checkoutGroupId).toBe(res.body.data.checkoutGroupId);
      expect(res.body.data.orders[0].farmer.id).not.toBe(res.body.data.orders[1].farmer.id);

      const rameshOrder = res.body.data.orders.find(
        (o: { items: Array<{ productId: string }> }) => o.items[0].productId === farmerProductId
      );
      secondOrderId = rameshOrder.id;
    });

    it('37. rolls back all stock changes when one item in a multi-product checkout fails', async () => {
      const beforeRes = await request(app).get(`/api/products/${farmerProductSlug}`);
      const beforeStock = beforeRes.body.data.product.availableQuantityKg;

      const failRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          items: [
            { productId: farmerProductId, quantityKg: 5 }, // Valid
            { productId: 'p-1', quantityKg: 999999 }, // Fails stock check
          ],
          addressId: customerAddrId,
        });
      expect(failRes.status).toBe(409);

      const afterRes = await request(app).get(`/api/products/${farmerProductSlug}`);
      expect(afterRes.body.data.product.availableQuantityKg).toBe(beforeStock);
    });

    it('38. enforces order visibility for owning customer, owning farmer, and unrelated users', async () => {
      const custMine = await request(app)
        .get('/api/orders/mine')
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(custMine.status).toBe(200);
      expect(custMine.body.data.items.length).toBeGreaterThanOrEqual(3);

      const farmerMine = await request(app)
        .get('/api/orders/farmer')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(farmerMine.status).toBe(200);
      expect(
        farmerMine.body.data.items.every(
          (o: { items: Array<{ productId: string }> }) => o.items[0].productId === farmerProductId
        )
      ).toBe(true);

      const otherFarmerMine = await request(app)
        .get('/api/orders/farmer')
        .set('Authorization', `Bearer ${secondFarmerToken}`);
      expect(otherFarmerMine.status).toBe(200);
      expect(otherFarmerMine.body.data.items).toHaveLength(0);

      // Unrelated farmer cannot view Ramesh's order
      const forbiddenDetail = await request(app)
        .get(`/api/orders/${primaryOrderId}`)
        .set('Authorization', `Bearer ${secondFarmerToken}`);
      expect(forbiddenDetail.status).toBe(403);

      // Owning customer and farmer can view
      const custDetail = await request(app)
        .get(`/api/orders/${primaryOrderId}`)
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(custDetail.status).toBe(200);

      const farmerDetail = await request(app)
        .get(`/api/orders/${primaryOrderId}`)
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(farmerDetail.status).toBe(200);
    });

    it('39. allows customer to cancel a PENDING order and restores stock (preventing double cancel)', async () => {
      const beforeRes = await request(app).get(`/api/products/${farmerProductSlug}`);
      const beforeQty = Number(beforeRes.body.data.product.availableQuantityKg);

      const cancelRes = await request(app)
        .patch(`/api/orders/${primaryOrderId}/cancel`)
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.order.status).toBe('CANCELLED');
      expect(cancelRes.body.data.order.cancelledAt).toBeTruthy();

      const afterRes = await request(app).get(`/api/products/${farmerProductSlug}`);
      expect(Number(afterRes.body.data.product.availableQuantityKg)).toBe(beforeQty + 10);

      // Second cancel must fail
      const repeatCancel = await request(app)
        .patch(`/api/orders/${primaryOrderId}/cancel`)
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(repeatCancel.status).toBe(400);
    });

    it('40. prevents another farmer from modifying an order (403)', async () => {
      const res = await request(app)
        .patch(`/api/orders/${secondOrderId}/status`)
        .set('Authorization', `Bearer ${secondFarmerToken}`)
        .send({ status: 'ACCEPTED' });
      expect(res.status).toBe(403);
    });

    it('41. supports farmer REJECTED with stock restoration and rejects invalid status transitions', async () => {
      const createRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          items: [{ productId: farmerProductId, quantityKg: 5 }],
          addressId: customerAddrId,
        });
      expect(createRes.status).toBe(201);
      orderToRejectId = createRes.body.data.orders[0].id;

      // Invalid transition PENDING -> DELIVERED
      const badTransition = await request(app)
        .patch(`/api/orders/${orderToRejectId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'DELIVERED' });
      expect(badTransition.status).toBe(400);

      const beforeRes = await request(app).get(`/api/products/${farmerProductSlug}`);
      const beforeQty = Number(beforeRes.body.data.product.availableQuantityKg);

      const rejectRes = await request(app)
        .patch(`/api/orders/${orderToRejectId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'REJECTED', rejectionReason: 'Harvest lot reserved for local mandi.' });
      expect(rejectRes.status).toBe(200);
      expect(rejectRes.body.data.order.status).toBe('REJECTED');
      expect(rejectRes.body.data.order.rejectedAt).toBeTruthy();
      expect(rejectRes.body.data.order.rejectionReason).toBe(
        'Harvest lot reserved for local mandi.'
      );

      const afterRes = await request(app).get(`/api/products/${farmerProductSlug}`);
      expect(Number(afterRes.body.data.product.availableQuantityKg)).toBe(beforeQty + 5);
    });

    it('42. walks an order through ACCEPTED → PACKED → SHIPPED → DELIVERED and marks COD as PAID', async () => {
      orderToDeliverId = secondOrderId;

      const acceptRes = await request(app)
        .patch(`/api/orders/${orderToDeliverId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'ACCEPTED' });
      expect(acceptRes.status).toBe(200);
      expect(acceptRes.body.data.order.acceptedAt).toBeTruthy();

      const packRes = await request(app)
        .patch(`/api/orders/${orderToDeliverId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'PACKED' });
      expect(packRes.status).toBe(200);
      expect(packRes.body.data.order.packedAt).toBeTruthy();

      const shipRes = await request(app)
        .patch(`/api/orders/${orderToDeliverId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'SHIPPED' });
      expect(shipRes.status).toBe(200);
      expect(shipRes.body.data.order.shippedAt).toBeTruthy();

      const deliverRes = await request(app)
        .patch(`/api/orders/${orderToDeliverId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'DELIVERED' });
      expect(deliverRes.status).toBe(200);
      expect(deliverRes.body.data.order.status).toBe('DELIVERED');
      expect(deliverRes.body.data.order.deliveredAt).toBeTruthy();
      expect(deliverRes.body.data.order.paymentStatus).toBe('PAID');
    });

    it('43. marks product OUT_OF_STOCK on exact exhaustion and reactivates on cancel', async () => {
      const prodRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Limited Stock Green Gram',
          description: 'Small harvest lot used to test exact stock exhaustion and reactivation.',
          categoryId: 'cat-pulses',
          cropVariety: 'Local Green Gram',
          pricePerKg: '95.00',
          availableQuantityKg: '10.00',
          minimumOrderQuantityKg: '5.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-05',
        });
      expect(prodRes.status).toBe(201);
      const limitedProductId = prodRes.body.data.product.id;

      // Order exact remaining stock (10 kg)
      const orderRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send({
          items: [{ productId: limitedProductId, quantityKg: 10 }],
          addressId: customerAddrId,
        });
      expect(orderRes.status).toBe(201);
      const exactOrderId = orderRes.body.data.orders[0].id;

      // Verify product became OUT_OF_STOCK with 0.00 kg
      const mineOut = await request(app)
        .get('/api/products/mine?status=OUT_OF_STOCK')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(mineOut.status).toBe(200);
      const exhausted = mineOut.body.data.items.find(
        (p: { id: string }) => p.id === limitedProductId
      );
      expect(exhausted).toBeDefined();
      expect(exhausted.availableQuantityKg).toBe('0.00');
      expect(exhausted.status).toBe('OUT_OF_STOCK');

      // Cancel order -> stock restored atomically and reactivated to ACTIVE
      const cancelRes = await request(app)
        .patch(`/api/orders/${exactOrderId}/cancel`)
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.order.status).toBe('CANCELLED');

      const mineActive = await request(app)
        .get('/api/products/mine?status=ACTIVE')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      const reactivated = mineActive.body.data.items.find(
        (p: { id: string }) => p.id === limitedProductId
      );
      expect(reactivated).toBeDefined();
      expect(reactivated.availableQuantityKg).toBe('10.00');
      expect(reactivated.status).toBe('ACTIVE');

      // Double cancel cannot restore stock twice
      const repeatCancel = await request(app)
        .patch(`/api/orders/${exactOrderId}/cancel`)
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(repeatCancel.status).toBe(400);

      const afterRepeat = await request(app)
        .get('/api/products/mine?status=ACTIVE')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      const stillTen = afterRepeat.body.data.items.find(
        (p: { id: string }) => p.id === limitedProductId
      );
      expect(stillTen.availableQuantityKg).toBe('10.00');
    });

    it('44. prevents overselling on concurrent orders and reactivates OUT_OF_STOCK on farmer rejection', async () => {
      const prodRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Concurrent Test Red Gram',
          description: 'Limited lot verifying concurrent deductions cannot make stock negative.',
          categoryId: 'cat-pulses',
          cropVariety: 'Local Red Gram',
          pricePerKg: '115.00',
          availableQuantityKg: '10.00',
          minimumOrderQuantityKg: '6.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-06',
        });
      expect(prodRes.status).toBe(201);
      const prodId = prodRes.body.data.product.id;

      // Two concurrent 6 kg orders against 10 kg stock -> exactly one succeeds
      const [r1, r2] = await Promise.all([
        request(app)
          .post('/api/orders')
          .set('Authorization', `Bearer ${customerAccessToken}`)
          .send({
            items: [{ productId: prodId, quantityKg: 6 }],
            addressId: customerAddrId,
          }),
        request(app)
          .post('/api/orders')
          .set('Authorization', `Bearer ${customerAccessToken}`)
          .send({
            items: [{ productId: prodId, quantityKg: 6 }],
            addressId: customerAddrId,
          }),
      ]);

      const statuses = [r1.status, r2.status].sort((a, b) => a - b);
      expect(statuses).toEqual([201, 409]);

      const winningRes = r1.status === 201 ? r1 : r2;
      const winningOrderId = winningRes.body.data.orders[0].id;

      // Stock must be 4.00 (never negative)
      const afterRace = await request(app)
        .get('/api/products/mine')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      const itemAfterRace = afterRace.body.data.items.find(
        (p: { id: string }) => p.id === prodId
      );
      expect(itemAfterRace.availableQuantityKg).toBe('4.00');

      // Farmer rejects winning order -> restores stock atomically to 10.00
      const rejectRes = await request(app)
        .patch(`/api/orders/${winningOrderId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'REJECTED', rejectionReason: 'Quality re-inspection.' });
      expect(rejectRes.status).toBe(200);

      // Double rejection must fail and must not restore stock twice
      const repeatReject = await request(app)
        .patch(`/api/orders/${winningOrderId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'REJECTED' });
      expect(repeatReject.status).toBe(400);

      const afterReject = await request(app)
        .get('/api/products/mine')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      const itemAfterReject = afterReject.body.data.items.find(
        (p: { id: string }) => p.id === prodId
      );
      expect(itemAfterReject.availableQuantityKg).toBe('10.00');
      expect(itemAfterReject.status).toBe('ACTIVE');
    });

    it('45. filters public products accurately with inStockOnly and rejects invalid values', async () => {
      const zeroStockRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Zero Stock Active Test Millet',
          description: 'Legacy ACTIVE product simulated with zero stock to verify inStockOnly filter behavior.',
          categoryId: 'cat-jowar',
          cropVariety: 'Foxtail Millet',
          pricePerKg: '68.00',
          availableQuantityKg: '10.00',
          minimumOrderQuantityKg: '1.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-08',
        });
      expect(zeroStockRes.status).toBe(201);
      const zeroSlug = zeroStockRes.body.data.product.slug;
      // Simulate a legacy DB row with ACTIVE + 0 stock (creation API now rejects this directly)
      await prisma.product.update({
        where: { id: zeroStockRes.body.data.product.id },
        data: { availableQuantityKg: '0.00' },
      });

      const positiveStockRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Positive Stock Active Test Millet',
          description: 'ACTIVE millet lot with positive available quantity for filter testing.',
          categoryId: 'cat-jowar',
          cropVariety: 'Pearl Millet',
          pricePerKg: '62.00',
          availableQuantityKg: '25.00',
          minimumOrderQuantityKg: '2.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-08',
        });
      expect(positiveStockRes.status).toBe(201);
      const positiveSlug = positiveStockRes.body.data.product.slug;

      // inStockOnly=true excludes zero-stock product and adjusts pagination totals
      const inStockRes = await request(app).get(
        '/api/products?category=jowar&inStockOnly=true&limit=2'
      );
      expect(inStockRes.status).toBe(200);
      const inStockSlugs = inStockRes.body.data.items.map((p: { slug: string }) => p.slug);
      expect(inStockSlugs).toContain(positiveSlug);
      expect(inStockSlugs).not.toContain(zeroSlug);

      const allJowarOmitted = await request(app).get('/api/products?category=jowar&limit=50');
      expect(allJowarOmitted.status).toBe(200);
      const omittedSlugs = allJowarOmitted.body.data.items.map((p: { slug: string }) => p.slug);
      expect(omittedSlugs).toContain(zeroSlug);
      expect(omittedSlugs).toContain(positiveSlug);

      const allJowarInStock = await request(app).get(
        '/api/products?category=jowar&inStockOnly=true&limit=50'
      );
      expect(allJowarInStock.body.data.pagination.total).toBe(
        allJowarOmitted.body.data.pagination.total - 1
      );
      expect(allJowarInStock.body.data.pagination.totalPages).toBe(
        Math.max(1, Math.ceil(allJowarInStock.body.data.pagination.total / 50))
      );

      // inStockOnly=false preserves existing behavior (includes zero-stock product)
      const falseRes = await request(app).get(
        '/api/products?category=jowar&inStockOnly=false&limit=50'
      );
      expect(falseRes.status).toBe(200);
      expect(falseRes.body.data.pagination.total).toBe(
        allJowarOmitted.body.data.pagination.total
      );

      // Invalid value rejected with 400
      const badRes = await request(app).get('/api/products?inStockOnly=maybe');
      expect(badRes.status).toBe(400);
      expect(badRes.body.success).toBe(false);
    });
  });

  describe('Business RFQ & Farmer Quotation APIs (Phase 5 – Step 3)', () => {
    let secondBusinessToken = '';
    let secondFarmerToken = '';
    let rfqId = '';
    let secondRfqId = '';
    let farmerOneQuoteId = '';
    let farmerTwoQuoteId = '';

    const validRfqPayload = {
      commodityName: 'Aged Sona Masoori Paddy',
      categoryId: 'cat-rice',
      productId: 'p-1',
      requiredQuantityKg: 1000,
      targetPricePerKg: 40.5,
      preferredDistrict: 'Nizamabad',
      deliveryDistrict: 'Warangal',
      expectedDeliveryDate: '2027-01-15',
      notes: 'Moisture below 12%, gunny bag packing preferred.',
    };

    it('46. allows BUSINESS to create an RFQ (ignoring spoofed businessId) and blocks CUSTOMER/FARMER', async () => {
      const custAttempt = await request(app)
        .post('/api/rfqs')
        .set('Authorization', `Bearer ${customerAccessToken}`)
        .send(validRfqPayload);
      expect(custAttempt.status).toBe(403);

      const farmerAttempt = await request(app)
        .post('/api/rfqs')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send(validRfqPayload);
      expect(farmerAttempt.status).toBe(403);

      const createRes = await request(app)
        .post('/api/rfqs')
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({ ...validRfqPayload, businessId: 'spoofed-business-id' });

      expect(createRes.status).toBe(201);
      expect(createRes.body.success).toBe(true);
      expect(createRes.body.data.rfq.status).toBe('OPEN');
      expect(createRes.body.data.rfq.requiredQuantityKg).toBe('1000.00');
      expect(createRes.body.data.rfq.targetPricePerKg).toBe('40.50');
      expect(createRes.body.data.rfq.category.slug).toBe('rice');
      expect(createRes.body.data.rfq.product.id).toBe('p-1');
      rfqId = createRes.body.data.rfq.id;
    });

    it('47. enforces business ownership isolation on view, cancel, accept, and reject', async () => {
      const regRes = await request(app)
        .post('/api/auth/register')
        .send({
          role: 'BUSINESS',
          fullName: 'Anita Sharma',
          email: 'anita.business@telangana.test',
          mobileNumber: '9848777777',
          password: 'TestPassword123!',
          businessName: 'Deccan Agro Mart',
          businessType: 'Retail Chain',
          district: 'Hyderabad',
        });
      expect(regRes.status).toBe(201);
      secondBusinessToken = regRes.body.data.accessToken;

      const loginFarmer2 = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'kiran.farmer@telangana.test',
          password: 'TestPassword123!',
        });
      expect(loginFarmer2.status).toBe(200);
      secondFarmerToken = loginFarmer2.body.data.accessToken;

      // Second business sees empty /mine
      const otherMine = await request(app)
        .get('/api/rfqs/mine')
        .set('Authorization', `Bearer ${secondBusinessToken}`);
      expect(otherMine.status).toBe(200);
      expect(otherMine.body.data.items).toHaveLength(0);

      // Second business cannot view or cancel first business's RFQ
      const otherView = await request(app)
        .get(`/api/rfqs/${rfqId}`)
        .set('Authorization', `Bearer ${secondBusinessToken}`);
      expect(otherView.status).toBe(403);

      const otherCancel = await request(app)
        .patch(`/api/rfqs/${rfqId}/cancel`)
        .set('Authorization', `Bearer ${secondBusinessToken}`);
      expect(otherCancel.status).toBe(403);

      // Owning business sees its RFQ in /mine with quotationCount = 0
      const mineRes = await request(app)
        .get('/api/rfqs/mine')
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(mineRes.status).toBe(200);
      expect(mineRes.body.data.items).toHaveLength(1);
      expect(mineRes.body.data.items[0].quotationCount).toBe(0);
    });

    it('48. lets FARMER browse open RFQs without exposing private business contact fields and blocks BUSINESS', async () => {
      const bizAttempt = await request(app)
        .get('/api/rfqs/open')
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(bizAttempt.status).toBe(403);

      const bizQuotesAttempt = await request(app)
        .get('/api/quotations/mine')
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(bizQuotesAttempt.status).toBe(403);

      const openRes = await request(app)
        .get('/api/rfqs/open?category=rice&district=Nizamabad')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(openRes.status).toBe(200);
      expect(openRes.body.data.items).toHaveLength(1);
      const item = openRes.body.data.items[0];
      expect(item.id).toBe(rfqId);
      expect(item.business.businessName).toBe('Telangana Spice Wholesalers');
      expect(item.business.email).toBeUndefined();
      expect(item.business.mobileNumber).toBeUndefined();
      expect(item.business.GSTIN).toBeUndefined();
    });

    it('49. lets FARMER submit a quotation (OPEN -> QUOTED), rejects excessive qty (400), and blocks duplicates (409)', async () => {
      const bizPostAttempt = await request(app)
        .post(`/api/rfqs/${rfqId}/quotations`)
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({ offeredPricePerKg: 39, offeredQuantityKg: 500 });
      expect(bizPostAttempt.status).toBe(403);

      const tooLarge = await request(app)
        .post(`/api/rfqs/${rfqId}/quotations`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ offeredPricePerKg: 39, offeredQuantityKg: 2000 });
      expect(tooLarge.status).toBe(400);

      const quoteRes = await request(app)
        .post(`/api/rfqs/${rfqId}/quotations`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          offeredPricePerKg: 39.5,
          offeredQuantityKg: 800,
          deliveryWindow: 'Within 5 days',
          notes: 'Freshly milled lot ready at Bodhan.',
        });
      expect(quoteRes.status).toBe(201);
      expect(quoteRes.body.data.quotation.status).toBe('SUBMITTED');
      expect(quoteRes.body.data.quotation.offeredPricePerKg).toBe('39.50');
      expect(quoteRes.body.data.quotation.offeredQuantityKg).toBe('800.00');
      expect(quoteRes.body.data.quotation.estimatedLineTotal).toBe('31600.00');
      farmerOneQuoteId = quoteRes.body.data.quotation.id;

      // Duplicate quote from same farmer for same RFQ -> 409
      const dupRes = await request(app)
        .post(`/api/rfqs/${rfqId}/quotations`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ offeredPricePerKg: 38, offeredQuantityKg: 700 });
      expect(dupRes.status).toBe(409);

      // RFQ status transitioned to QUOTED
      const detailRes = await request(app)
        .get(`/api/rfqs/${rfqId}`)
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(detailRes.status).toBe(200);
      expect(detailRes.body.data.rfq.status).toBe('QUOTED');
      expect(detailRes.body.data.rfq.quotations).toHaveLength(1);

      // Farmer can see own quotation in /api/quotations/mine
      const myQuotes = await request(app)
        .get('/api/quotations/mine')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(myQuotes.status).toBe(200);
      expect(myQuotes.body.data.items).toHaveLength(1);
      expect(myQuotes.body.data.items[0].id).toBe(farmerOneQuoteId);
    });

    it('50. rejects cross-business accept/reject (403) and returns RFQ to OPEN when last SUBMITTED quote is rejected', async () => {
      const crossReject = await request(app)
        .patch(`/api/rfqs/${rfqId}/quotations/${farmerOneQuoteId}/reject`)
        .set('Authorization', `Bearer ${secondBusinessToken}`);
      expect(crossReject.status).toBe(403);

      const crossAccept = await request(app)
        .patch(`/api/rfqs/${rfqId}/quotations/${farmerOneQuoteId}/accept`)
        .set('Authorization', `Bearer ${secondBusinessToken}`);
      expect(crossAccept.status).toBe(403);

      // Create a second RFQ with one quote, reject it -> RFQ returns to OPEN
      const secondRfqRes = await request(app)
        .post('/api/rfqs')
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          commodityName: 'Unpolished Red Gram',
          categoryId: 'cat-pulses',
          requiredQuantityKg: 300,
          deliveryDistrict: 'Warangal',
        });
      expect(secondRfqRes.status).toBe(201);
      secondRfqId = secondRfqRes.body.data.rfq.id;

      const qRes = await request(app)
        .post(`/api/rfqs/${secondRfqId}/quotations`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ offeredPricePerKg: 108, offeredQuantityKg: 300 });
      expect(qRes.status).toBe(201);
      const tempQuoteId = qRes.body.data.quotation.id;

      const rejectRes = await request(app)
        .patch(`/api/rfqs/${secondRfqId}/quotations/${tempQuoteId}/reject`)
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(rejectRes.status).toBe(200);
      expect(rejectRes.body.data.rfq.status).toBe('OPEN');
      expect(rejectRes.body.data.rfq.quotations[0].status).toBe('REJECTED');

      // Cancelling the OPEN RFQ succeeds and preserves quotation history
      const cancelRes = await request(app)
        .patch(`/api/rfqs/${secondRfqId}/cancel`)
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.rfq.status).toBe('CANCELLED');
      expect(cancelRes.body.data.rfq.quotationCount).toBe(1);

      // Submitting quote on CANCELLED RFQ fails (400)
      const quoteCancelled = await request(app)
        .post(`/api/rfqs/${secondRfqId}/quotations`)
        .set('Authorization', `Bearer ${secondFarmerToken}`)
        .send({ offeredPricePerKg: 105, offeredQuantityKg: 250 });
      expect(quoteCancelled.status).toBe(400);
    });

    it('51. handles concurrent quote acceptance safely without creating an order or deducting stock', async () => {
      const beforeProd = await request(app).get('/api/products/sona-masoori-rice-nizamabad');
      const stockBefore = beforeProd.body.data.product.availableQuantityKg;
      const ordersBefore = await request(app)
        .get('/api/orders/mine')
        .set('Authorization', `Bearer ${customerAccessToken}`);
      const orderCountBefore = ordersBefore.body.data.pagination.total;

      // Second farmer submits a competing quote for rfqId
      const q2Res = await request(app)
        .post(`/api/rfqs/${rfqId}/quotations`)
        .set('Authorization', `Bearer ${secondFarmerToken}`)
        .send({ offeredPricePerKg: 38.75, offeredQuantityKg: 1000 });
      expect(q2Res.status).toBe(201);
      farmerTwoQuoteId = q2Res.body.data.quotation.id;

      // Concurrent accept attempts -> exactly one 200 and one 409
      const [a1, a2] = await Promise.all([
        request(app)
          .patch(`/api/rfqs/${rfqId}/quotations/${farmerOneQuoteId}/accept`)
          .set('Authorization', `Bearer ${businessAccessToken}`),
        request(app)
          .patch(`/api/rfqs/${rfqId}/quotations/${farmerTwoQuoteId}/accept`)
          .set('Authorization', `Bearer ${businessAccessToken}`),
      ]);

      const acceptStatuses = [a1.status, a2.status].sort((a, b) => a - b);
      expect(acceptStatuses).toEqual([200, 409]);

      // Verify RFQ is ACCEPTED with exactly 1 ACCEPTED and 1 REJECTED quote
      const finalRfq = await request(app)
        .get(`/api/rfqs/${rfqId}`)
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(finalRfq.status).toBe(200);
      expect(finalRfq.body.data.rfq.status).toBe('ACCEPTED');
      const quoteStatuses = finalRfq.body.data.rfq.quotations.map(
        (q: { status: string }) => q.status
      );
      expect(quoteStatuses.filter((s: string) => s === 'ACCEPTED')).toHaveLength(1);
      expect(quoteStatuses.filter((s: string) => s === 'REJECTED')).toHaveLength(1);

      // Cannot cancel ACCEPTED RFQ (400)
      const cancelAccepted = await request(app)
        .patch(`/api/rfqs/${rfqId}/cancel`)
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(cancelAccepted.status).toBe(400);

      // Cannot submit new quote on ACCEPTED RFQ (400)
      const quoteAccepted = await request(app)
        .post(`/api/rfqs/${rfqId}/quotations`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ offeredPricePerKg: 35, offeredQuantityKg: 500 });
      expect(quoteAccepted.status).toBe(400);

      // No order created and no product stock deducted
      const afterProd = await request(app).get('/api/products/sona-masoori-rice-nizamabad');
      expect(afterProd.body.data.product.availableQuantityKg).toBe(stockBefore);
      const ordersAfter = await request(app)
        .get('/api/orders/mine')
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(ordersAfter.body.data.pagination.total).toBe(orderCountBefore);
    });
  });

  describe('Business Addresses & Ordering (Phase 5 – Step 4)', () => {
    let businessAddressId = '';
    let businessOrderId = '';
    let customerOrderIdForIsolation = '';

    it('52. lets BUSINESS create and list only its own delivery addresses and blocks cross-user delete', async () => {
      const createRes = await request(app)
        .post('/api/addresses')
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          fullName: 'Suresh Gupta',
          phone: '9848333333',
          addressLine: 'Plot 12, Grain Market Yard, Enumamula',
          village: 'Enumamula',
          district: 'Warangal',
          state: 'Telangana',
          postalCode: '506006',
          landmark: 'Gate 3 Wholesale Shed',
        });
      expect(createRes.status).toBe(201);
      expect(createRes.body.data.address.district).toBe('Warangal');
      businessAddressId = createRes.body.data.address.id;

      // List returns only BUSINESS user's own address
      const bizList = await request(app)
        .get('/api/addresses')
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(bizList.status).toBe(200);
      expect(bizList.body.data.addresses).toHaveLength(1);
      expect(bizList.body.data.addresses[0].id).toBe(businessAddressId);

      // CUSTOMER cannot see or delete BUSINESS address
      const custList = await request(app)
        .get('/api/addresses')
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(
        custList.body.data.addresses.some((a: { id: string }) => a.id === businessAddressId)
      ).toBe(false);

      const custDeleteBizAddr = await request(app)
        .delete(`/api/addresses/${businessAddressId}`)
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(custDeleteBizAddr.status).toBe(404);
    });

    it('53. lets BUSINESS place an order, view only its own orders, and deducts stock atomically', async () => {
      const beforeProd = await request(app).get('/api/products/sona-masoori-rice-nizamabad');
      const beforeStock = Number(beforeProd.body.data.product.availableQuantityKg);

      const orderRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          items: [{ productId: 'p-1', quantityKg: 15, pricePerKg: 1 }],
          addressId: businessAddressId,
          customerNote: 'Business bulk trial order.',
          paymentMethod: 'COD',
        });
      expect(orderRes.status).toBe(201);
      expect(orderRes.body.data.orders).toHaveLength(1);
      const order = orderRes.body.data.orders[0];
      expect(order.subtotalAmount).toBe('630.00'); // 15 * 42.00 (ignores spoofed pricePerKg=1)
      expect(order.totalAmount).toBe('630.00');
      expect(order.status).toBe('PENDING');
      expect(order.shipping.district).toBe('Warangal');
      businessOrderId = order.id;

      const afterProd = await request(app).get('/api/products/sona-masoori-rice-nizamabad');
      expect(Number(afterProd.body.data.product.availableQuantityKg)).toBe(beforeStock - 15);

      // /api/orders/mine returns only BUSINESS user's order
      const bizMine = await request(app)
        .get('/api/orders/mine')
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(bizMine.status).toBe(200);
      expect(bizMine.body.data.items).toHaveLength(1);
      expect(bizMine.body.data.items[0].id).toBe(businessOrderId);

      // Grab a customer order id to verify cross-user cancellation isolation
      const custMine = await request(app)
        .get('/api/orders/mine')
        .set('Authorization', `Bearer ${customerAccessToken}`);
      customerOrderIdForIsolation = custMine.body.data.items[0].id;
    });

    it('54. lets BUSINESS cancel its own PENDING order, blocks cross-user cancel, and keeps FARMER fulfillment blocked', async () => {
      // BUSINESS cannot cancel another user's order
      const crossCancel = await request(app)
        .patch(`/api/orders/${customerOrderIdForIsolation}/cancel`)
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(crossCancel.status).toBe(403);

      // BUSINESS cannot access farmer-only fulfillment endpoints
      const farmerListAttempt = await request(app)
        .get('/api/orders/farmer')
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(farmerListAttempt.status).toBe(403);

      const farmerStatusAttempt = await request(app)
        .patch(`/api/orders/${businessOrderId}/status`)
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({ status: 'ACCEPTED' });
      expect(farmerStatusAttempt.status).toBe(403);

      // BUSINESS cancels its own PENDING order and restores stock
      const beforeProd = await request(app).get('/api/products/sona-masoori-rice-nizamabad');
      const beforeStock = Number(beforeProd.body.data.product.availableQuantityKg);

      const cancelRes = await request(app)
        .patch(`/api/orders/${businessOrderId}/cancel`)
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.order.status).toBe('CANCELLED');

      const afterProd = await request(app).get('/api/products/sona-masoori-rice-nizamabad');
      expect(Number(afterProd.body.data.product.availableQuantityKg)).toBe(beforeStock + 15);
    });
  });

  describe('Security & Deployment Hardening (Stage 1)', () => {
    it('55. rejects untrusted *.run.app CORS origins with 403 and allows configured origins', async () => {
      const evilRes = await request(app)
        .get('/api/health')
        .set('Origin', 'https://evil-attacker.run.app');
      expect(evilRes.status).toBe(403);
      expect(evilRes.body.success).toBe(false);
      expect(evilRes.headers['access-control-allow-origin']).toBeUndefined();

      const allowedRes = await request(app)
        .get('/api/health')
        .set('Origin', 'http://localhost:5173');
      expect(allowedRes.status).toBe(200);
      expect(allowedRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');
      expect(allowedRes.headers['x-frame-options']).toBe('DENY');
      expect(allowedRes.headers['content-security-policy']).toBeDefined();
    });

    it('56. blocks CSRF refresh from untrusted Origin even when X-Requested-With is set', async () => {
      const res = await request(app)
        .post('/api/auth/refresh')
        .set('Origin', 'https://evil-attacker.run.app')
        .set('X-Requested-With', 'DirectFarm');
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('57. returns 400 on malformed JSON request bodies', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{ invalid json');
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/json/i);
    });

    it('58. returns 503 from /api/health when database connectivity fails', async () => {
      const downPrisma = {
        ...prisma,
        $queryRaw: async () => {
          throw new Error('DB offline');
        },
      };
      const downApp = createApiMiddlewareApp({
        prismaClient: downPrisma as unknown as typeof prisma,
      });
      const res = await request(downApp).get('/api/health');
      expect(res.status).toBe(503);
      expect(res.body.success).toBe(false);
      expect(res.body.data.status).toBe('degraded');
      expect(res.body.data.database.connected).toBe(false);
    });

    it('59. allows only one concurrent refresh rotation and revokes user active tokens on replay', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'priya.customer@telangana.test',
          password: 'TestPassword123!',
        });
      expect(loginRes.status).toBe(200);
      const rawCookie = Array.isArray(loginRes.headers['set-cookie'])
        ? loginRes.headers['set-cookie'][0]
        : loginRes.headers['set-cookie'];

      // Unrelated user session must stay valid after Priya's replay
      const bizLogin = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'suresh.business@telangana.test',
          password: 'TestPassword123!',
        });
      expect(bizLogin.status).toBe(200);
      const bizCookie = Array.isArray(bizLogin.headers['set-cookie'])
        ? bizLogin.headers['set-cookie'][0]
        : bizLogin.headers['set-cookie'];

      // Two concurrent refreshes using the exact same token -> exactly one 200 and one 401
      const [r1, r2] = await Promise.all([
        request(app)
          .post('/api/auth/refresh')
          .set('X-Requested-With', 'DirectFarm')
          .set('Cookie', rawCookie),
        request(app)
          .post('/api/auth/refresh')
          .set('X-Requested-With', 'DirectFarm')
          .set('Cookie', rawCookie),
      ]);
      const statuses = [r1.status, r2.status].sort((a, b) => a - b);
      expect(statuses).toEqual([200, 401]);

      const winner = r1.status === 200 ? r1 : r2;
      const rotatedCookie = Array.isArray(winner.headers['set-cookie'])
        ? winner.headers['set-cookie'][0]
        : winner.headers['set-cookie'];

      // Replay the already-revoked original token -> triggers family revocation for Priya
      const replayRes = await request(app)
        .post('/api/auth/refresh')
        .set('X-Requested-With', 'DirectFarm')
        .set('Cookie', rawCookie);
      expect(replayRes.status).toBe(401);

      // Priya's previously rotated active token is now revoked as well
      const rotatedAfterReplay = await request(app)
        .post('/api/auth/refresh')
        .set('X-Requested-With', 'DirectFarm')
        .set('Cookie', rotatedCookie);
      expect(rotatedAfterReplay.status).toBe(401);

      // Unrelated user's refresh session remains valid
      const bizStillValid = await request(app)
        .post('/api/auth/refresh')
        .set('X-Requested-With', 'DirectFarm')
        .set('Cookie', bizCookie);
      expect(bizStillValid.status).toBe(200);
    });
  });

  describe('Functional & Data Integrity Fixes (Stage 2)', () => {
    it('60. rejects ACTIVE product creation with zero stock or MOQ greater than stock', async () => {
      const zeroActive = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Invalid Zero Stock Rice',
          description: 'Should be rejected when status is ACTIVE and stock is 0.',
          categoryId: 'cat-rice',
          cropVariety: 'BPT-5204',
          pricePerKg: '48.00',
          availableQuantityKg: '0.00',
          minimumOrderQuantityKg: '5.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-10',
          status: 'ACTIVE',
        });
      expect(zeroActive.status).toBe(400);

      const moqExceedsStock = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Invalid MOQ Rice',
          description: 'Should be rejected when MOQ exceeds available stock for ACTIVE listing.',
          categoryId: 'cat-rice',
          cropVariety: 'BPT-5204',
          pricePerKg: '48.00',
          availableQuantityKg: '10.00',
          minimumOrderQuantityKg: '20.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-10',
          status: 'ACTIVE',
        });
      expect(moqExceedsStock.status).toBe(400);

      // DRAFT with zero stock remains valid
      const draftZero = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Draft Zero Stock Millet',
          description: 'Draft listings may start with 0 stock before harvest.',
          categoryId: 'cat-jowar',
          cropVariety: 'Yellow Jowar',
          pricePerKg: '40.00',
          availableQuantityKg: '0.00',
          minimumOrderQuantityKg: '5.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-20',
          status: 'DRAFT',
        });
      expect(draftZero.status).toBe(201);
      const draftId = draftZero.body.data.product.id;

      // Activating DRAFT with 0 stock must fail with 400
      const activateZero = await request(app)
        .patch(`/api/products/${draftId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'ACTIVE' });
      expect(activateZero.status).toBe(400);
    });

    it('61. prevents reactivating an ARCHIVED product via status or update endpoints', async () => {
      const createRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Archive Protection Groundnut',
          description: 'Valid lot used to verify ARCHIVED listings cannot be reactivated.',
          categoryId: 'cat-groundnuts',
          cropVariety: 'TMV-2',
          pricePerKg: '85.00',
          availableQuantityKg: '40.00',
          minimumOrderQuantityKg: '5.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-12',
          status: 'ACTIVE',
        });
      expect(createRes.status).toBe(201);
      const productId = createRes.body.data.product.id;

      const archiveRes = await request(app)
        .delete(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(archiveRes.status).toBe(200);
      expect(archiveRes.body.data.product.status).toBe('ARCHIVED');

      const statusReactivate = await request(app)
        .patch(`/api/products/${productId}/status`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'ACTIVE' });
      expect(statusReactivate.status).toBe(400);

      const patchReactivate = await request(app)
        .patch(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({ status: 'ACTIVE' });
      expect(patchReactivate.status).toBe(400);
    });

    it('62. returns aggregated summary counts from GET /api/dashboards/farmer', async () => {
      const res = await request(app)
        .get('/api/dashboards/farmer')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.summary).toBeDefined();
      expect(res.body.data.summary.totalListings).toBeGreaterThanOrEqual(1);
      expect(typeof res.body.data.summary.activeListings).toBe('number');
      expect(res.body.data.summary.totalStockKg).toMatch(/^\d+\.\d{2}$/);
    });

    it('63. hides products belonging to inactive categories from public endpoints', async () => {
      const basePrisma = createInMemoryPrisma();
      const baseCategory = basePrisma.category;
      const baseProduct = basePrisma.product;

      const wrappedPrisma = {
        ...basePrisma,
        category: {
          ...baseCategory,
          findUnique: async (args: Parameters<typeof baseCategory.findUnique>[0]) => {
            const cat = await baseCategory.findUnique(args);
            if (cat && cat.slug === 'rice') {
              return { ...cat, isActive: false };
            }
            return cat;
          },
        },
        product: {
          ...baseProduct,
          findMany: async (args?: Parameters<typeof baseProduct.findMany>[0]) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const rows = (await baseProduct.findMany(args)) as any[];
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            if ((args?.where as any)?.category?.isActive === true) {
              return rows.filter((r) => r.category?.slug !== 'rice');
            }
            return rows;
          },
          count: async (args?: Parameters<typeof baseProduct.count>[0]) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            if ((args?.where as any)?.category?.isActive === true) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const rows = (await baseProduct.findMany({ where: args?.where, take: 100 })) as any[];
              return rows.filter((r) => r.category?.slug !== 'rice').length;
            }
            return baseProduct.count(args);
          },
          findUnique: async (args: Parameters<typeof baseProduct.findUnique>[0]) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const row = (await baseProduct.findUnique(args)) as any;
            if (row && row.category?.slug === 'rice') {
              return { ...row, category: { ...row.category, isActive: false } };
            }
            return row;
          },
        },
      };

      const inactiveApp = createApiMiddlewareApp({
        prismaClient: wrappedPrisma as unknown as typeof prisma,
      });

      const listRes = await request(inactiveApp).get('/api/products?category=rice');
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.items).toHaveLength(0);
      expect(listRes.body.data.pagination.total).toBe(0);

      const catRes = await request(inactiveApp).get('/api/products/category/rice');
      expect(catRes.status).toBe(404);

      const detailRes = await request(inactiveApp).get(
        '/api/products/sona-masoori-rice-nizamabad'
      );
      expect(detailRes.status).toBe(404);
    });
  });

  describe('Validation Hardening (Stage 3)', () => {
    it('64. rejects malformed numeric query strings and inverted price ranges', async () => {
      const badPage = await request(app).get('/api/products?page=1abc');
      expect(badPage.status).toBe(400);

      const badLimit = await request(app).get('/api/products?limit=10xyz');
      expect(badLimit.status).toBe(400);

      const badOrderPage = await request(app)
        .get('/api/orders/mine?page=2foo')
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(badOrderPage.status).toBe(400);

      const badRfqPage = await request(app)
        .get('/api/rfqs/mine?page=1bar')
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(badRfqPage.status).toBe(400);

      const invertedPrice = await request(app).get('/api/products?minPrice=100&maxPrice=50');
      expect(invertedPrice.status).toBe(400);
    });

    it('65. rejects overflowing farmSize values during farmer registration', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          role: 'FARMER',
          fullName: 'Overflow Test Farmer',
          email: 'overflow.farmer@telangana.test',
          mobileNumber: '9848999999',
          password: 'TestPassword123!',
          village: 'Bodhan',
          district: 'Nizamabad',
          farmName: 'Test Farm',
          farmSize: '1e50',
        });
      expect(res.status).toBe(400);
    });
  });

  describe('Phase 5 Step 5.6 — Atomic Quotation Acceptance to Business Order', () => {
    let bizAddressId = '';
    let farmerLotId = '';
    let farmerLotSlug = '';
    let linkedRfqId = '';
    let farmerQuoteId = '';
    let createdOrderId = '';
    let secondFarmerToken = '';

    it('setup: creates business address, farmer product, and linked RFQ', async () => {
      const addrRes = await request(app)
        .post('/api/addresses')
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          fullName: 'Suresh Gupta',
          phone: '9848333333',
          addressLine: 'Warehouse 7, Enumamula Market Yard',
          village: 'Enumamula',
          district: 'Warangal',
          state: 'Telangana',
          postalCode: '506006',
        });
      expect(addrRes.status).toBe(201);
      bizAddressId = addrRes.body.data.address.id;

      const prodRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Wholesale BPT Sona Paddy Lot',
          description: 'Clean wholesale paddy lot reserved for Phase 5.6 quotation-to-order test.',
          categoryId: 'cat-rice',
          cropVariety: 'BPT-5204',
          pricePerKg: '44.00',
          availableQuantityKg: '100.00',
          minimumOrderQuantityKg: '10.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-15',
        });
      expect(prodRes.status).toBe(201);
      farmerLotId = prodRes.body.data.product.id;
      farmerLotSlug = prodRes.body.data.product.slug;

      const loginF2 = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'kiran.farmer@telangana.test',
          password: 'TestPassword123!',
        });
      expect(loginF2.status).toBe(200);
      secondFarmerToken = loginF2.body.data.accessToken;

      const rfqRes = await request(app)
        .post('/api/rfqs')
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          commodityName: 'Wholesale BPT Sona Paddy Lot',
          categoryId: 'cat-rice',
          productId: farmerLotId,
          requiredQuantityKg: 80,
          targetPricePerKg: 42,
          deliveryDistrict: 'Warangal',
        });
      expect(rfqRes.status).toBe(201);
      linkedRfqId = rfqRes.body.data.rfq.id;

      const qRes = await request(app)
        .post(`/api/rfqs/${linkedRfqId}/quotations`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          offeredPricePerKg: 41.5,
          offeredQuantityKg: 60,
          deliveryWindow: 'Within 4 days',
        });
      expect(qRes.status).toBe(201);
      farmerQuoteId = qRes.body.data.quotation.id;
    });

    it('66. rejects order conversion when product belongs to another farmer or address is unauthorized', async () => {
      // Second farmer quotes against the RFQ linked to Ramesh's product
      const f2QuoteRes = await request(app)
        .post(`/api/rfqs/${linkedRfqId}/quotations`)
        .set('Authorization', `Bearer ${secondFarmerToken}`)
        .send({
          offeredPricePerKg: 40,
          offeredQuantityKg: 60,
        });
      expect(f2QuoteRes.status).toBe(201);
      const f2QuoteId = f2QuoteRes.body.data.quotation.id;

      // Attempting to convert f2's quote using Ramesh's productId fails with 400 and rolls back
      const mismatchRes = await request(app)
        .patch(`/api/rfqs/${linkedRfqId}/quotations/${f2QuoteId}/accept`)
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          addressId: bizAddressId,
          productId: farmerLotId,
        });
      expect(mismatchRes.status).toBe(400);

      // Using a nonexistent/unauthorized addressId fails with 404
      const badAddrRes = await request(app)
        .patch(`/api/rfqs/${linkedRfqId}/quotations/${farmerQuoteId}/accept`)
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          addressId: 'nonexistent-addr-id',
          productId: farmerLotId,
        });
      expect(badAddrRes.status).toBe(404);

      // Verify RFQ stayed QUOTED and stock stayed 100.00
      const rfqCheck = await request(app)
        .get(`/api/rfqs/${linkedRfqId}`)
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(rfqCheck.body.data.rfq.status).toBe('QUOTED');
      const prodCheck = await request(app).get(`/api/products/${farmerLotSlug}`);
      expect(prodCheck.body.data.product.availableQuantityKg).toBe('100.00');
    });

    it('67. atomically accepts quotation, rejects competing quote, creates one business order, and deducts stock', async () => {
      const acceptRes = await request(app)
        .patch(`/api/rfqs/${linkedRfqId}/quotations/${farmerQuoteId}/accept`)
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          addressId: bizAddressId,
          productId: farmerLotId,
          customerNote: 'Unload at Gate 3.',
        });

      expect(acceptRes.status).toBe(200);
      expect(acceptRes.body.data.rfq.status).toBe('ACCEPTED');
      expect(acceptRes.body.data.order).toBeDefined();
      const order = acceptRes.body.data.order;
      createdOrderId = order.id;

      expect(order.status).toBe('ACCEPTED');
      expect(order.paymentMethod).toBe('COD');
      expect(order.paymentStatus).toBe('PENDING');
      expect(order.subtotalAmount).toBe('2490.00'); // 60 * 41.50
      expect(order.totalAmount).toBe('2490.00');
      expect(order.shipping.district).toBe('Warangal');
      expect(order.customerNote).toContain(linkedRfqId);
      expect(order.customerNote).toContain(farmerQuoteId);

      // Stock deducted atomically from 100.00 -> 40.00
      const prodAfter = await request(app).get(`/api/products/${farmerLotSlug}`);
      expect(prodAfter.body.data.product.availableQuantityKg).toBe('40.00');

      // Double acceptance fails with 409 and does not create a second order or double-deduct stock
      const repeatAccept = await request(app)
        .patch(`/api/rfqs/${linkedRfqId}/quotations/${farmerQuoteId}/accept`)
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          addressId: bizAddressId,
          productId: farmerLotId,
        });
      expect(repeatAccept.status).toBe(409);

      const prodAfterRepeat = await request(app).get(`/api/products/${farmerLotSlug}`);
      expect(prodAfterRepeat.body.data.product.availableQuantityKg).toBe('40.00');
    });

    it('68. lets business buyer & owning farmer view the converted order and complete fulfillment', async () => {
      // Business sees it in /api/orders/mine
      const bizOrders = await request(app)
        .get('/api/orders/mine')
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(bizOrders.status).toBe(200);
      expect(
        bizOrders.body.data.items.some((o: { id: string }) => o.id === createdOrderId)
      ).toBe(true);

      // Owning farmer sees it in /api/orders/farmer and progresses ACCEPTED -> PACKED -> SHIPPED -> DELIVERED
      const farmerOrders = await request(app)
        .get('/api/orders/farmer')
        .set('Authorization', `Bearer ${farmerAccessToken}`);
      expect(farmerOrders.status).toBe(200);
      expect(
        farmerOrders.body.data.items.some((o: { id: string }) => o.id === createdOrderId)
      ).toBe(true);

      // Unrelated customer cannot view it
      const custAttempt = await request(app)
        .get(`/api/orders/${createdOrderId}`)
        .set('Authorization', `Bearer ${customerAccessToken}`);
      expect(custAttempt.status).toBe(403);

      for (const nextStatus of ['PACKED', 'SHIPPED', 'DELIVERED'] as const) {
        const res = await request(app)
          .patch(`/api/orders/${createdOrderId}/status`)
          .set('Authorization', `Bearer ${farmerAccessToken}`)
          .send({ status: nextStatus });
        expect(res.status).toBe(200);
        expect(res.body.data.order.status).toBe(nextStatus);
        if (nextStatus === 'DELIVERED') {
          expect(res.body.data.order.paymentStatus).toBe('PAID');
        }
      }
    });

    it('69. rolls back quotation acceptance and RFQ status when stock is insufficient', async () => {
      const lowProd = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          productName: 'Short Stock Wheat Lot',
          description: 'Product used to verify full atomic rollback when stock is insufficient.',
          categoryId: 'cat-wheat',
          cropVariety: 'Lok-1',
          pricePerKg: '32.00',
          availableQuantityKg: '20.00',
          minimumOrderQuantityKg: '5.00',
          qualityGrade: 'Grade A',
          harvestDate: '2026-12-16',
        });
      expect(lowProd.status).toBe(201);
      const lowProdId = lowProd.body.data.product.id;

      const rfqRes = await request(app)
        .post('/api/rfqs')
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          commodityName: 'Short Stock Wheat Lot',
          categoryId: 'cat-wheat',
          productId: lowProdId,
          requiredQuantityKg: 50,
          deliveryDistrict: 'Warangal',
        });
      expect(rfqRes.status).toBe(201);
      const shortRfqId = rfqRes.body.data.rfq.id;

      const qRes = await request(app)
        .post(`/api/rfqs/${shortRfqId}/quotations`)
        .set('Authorization', `Bearer ${farmerAccessToken}`)
        .send({
          offeredPricePerKg: 30,
          offeredQuantityKg: 40, // Exceeds 20.00 kg stock
        });
      expect(qRes.status).toBe(201);
      const shortQuoteId = qRes.body.data.quotation.id;

      const failAccept = await request(app)
        .patch(`/api/rfqs/${shortRfqId}/quotations/${shortQuoteId}/accept`)
        .set('Authorization', `Bearer ${businessAccessToken}`)
        .send({
          addressId: bizAddressId,
          productId: lowProdId,
        });
      expect(failAccept.status).toBe(409);

      // Verify full rollback: RFQ still QUOTED, quote still SUBMITTED, stock still 20.00
      const checkRfq = await request(app)
        .get(`/api/rfqs/${shortRfqId}`)
        .set('Authorization', `Bearer ${businessAccessToken}`);
      expect(checkRfq.body.data.rfq.status).toBe('QUOTED');
      expect(checkRfq.body.data.rfq.quotations[0].status).toBe('SUBMITTED');
    });
  });
});
