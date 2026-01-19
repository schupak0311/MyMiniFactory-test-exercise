import { medusaIntegrationTestRunner } from "@medusajs/test-utils";

jest.setTimeout(60 * 1000);

medusaIntegrationTestRunner({
  inApp: true,
  env: {},
  testSuite: ({ api, getContainer }) => {
    describe("GET /products-summary", () => {
      it("should return an empty list when no products exist", async () => {
        const response = await api.get("/products-summary");

        expect(response.status).toEqual(200);
        expect(response.data).toMatchObject({
          count: 0,
          limit: 20,
          offset: 0,
          products: [],
        });
      });

      it("should return products with variant counts", async () => {
        const container = getContainer();
        const productModuleService = container.resolve("product");

        // Create test products with different numbers of variants
        const product1 = await productModuleService.createProducts({
          title: "Alpha Product",
          handle: "alpha-product",
          options: [{ title: "Size", values: ["S", "M", "L"] }],
          variants: [
            { title: "Small", options: { Size: "S" } },
            { title: "Medium", options: { Size: "M" } },
            { title: "Large", options: { Size: "L" } },
          ],
        });

        const product2 = await productModuleService.createProducts({
          title: "Beta Product",
          handle: "beta-product",
          options: [{ title: "Color", values: ["Red", "Blue"] }],
          variants: [
            { title: "Red", options: { Color: "Red" } },
            { title: "Blue", options: { Color: "Blue" } },
          ],
        });

        const product3 = await productModuleService.createProducts({
          title: "Gamma Product - No Variants",
          handle: "gamma-product",
        });

        const response = await api.get("/products-summary");

        expect(response.status).toEqual(200);
        expect(response.data.count).toEqual(3);
        expect(response.data.products).toHaveLength(3);

        // Find products by id and verify variant counts
        const p1 = response.data.products.find(
          (p: { id: string }) => p.id === product1.id,
        );
        const p2 = response.data.products.find(
          (p: { id: string }) => p.id === product2.id,
        );
        const p3 = response.data.products.find(
          (p: { id: string }) => p.id === product3.id,
        );

        expect(p1).toMatchObject({
          id: product1.id,
          title: "Alpha Product",
          handle: "alpha-product",
          variantCount: 3,
        });

        expect(p2).toMatchObject({
          id: product2.id,
          title: "Beta Product",
          handle: "beta-product",
          variantCount: 2,
        });

        expect(p3).toMatchObject({
          id: product3.id,
          title: "Gamma Product - No Variants",
          handle: "gamma-product",
          variantCount: 0,
        });
      });

      describe("pagination", () => {
        beforeEach(async () => {
          const container = getContainer();
          const productModuleService = container.resolve("product");

          // Create 5 products for pagination tests
          for (let i = 1; i <= 5; i++) {
            await productModuleService.createProducts({
              title: `Product ${String(i).padStart(2, "0")}`,
              handle: `product-${i}`,
            });
          }
        });

        it("should respect limit parameter", async () => {
          const response = await api.get("/products-summary?limit=2");

          expect(response.status).toEqual(200);
          expect(response.data.count).toEqual(5);
          expect(response.data.limit).toEqual(2);
          expect(response.data.products).toHaveLength(2);
        });

        it("should respect offset parameter", async () => {
          const response = await api.get("/products-summary?limit=2&offset=2");

          expect(response.status).toEqual(200);
          expect(response.data.count).toEqual(5);
          expect(response.data.offset).toEqual(2);
          expect(response.data.products).toHaveLength(2);

          // Should be different products than offset=0
          const firstPage = await api.get("/products-summary?limit=2&offset=0");
          expect(response.data.products[0].id).not.toEqual(
            firstPage.data.products[0].id,
          );
        });

        it("should sort by title ascending (default)", async () => {
          const response = await api.get("/products-summary?order=asc");

          expect(response.status).toEqual(200);
          const titles = response.data.products.map(
            (p: { title: string }) => p.title,
          );
          const sortedTitles = [...titles].sort();
          expect(titles).toEqual(sortedTitles);
        });

        it("should sort by title descending", async () => {
          const response = await api.get("/products-summary?order=desc");

          expect(response.status).toEqual(200);
          const titles = response.data.products.map(
            (p: { title: string }) => p.title,
          );
          const sortedTitles = [...titles].sort().reverse();
          expect(titles).toEqual(sortedTitles);
        });
      });

      describe("validation", () => {
        it("should reject invalid limit (too large)", async () => {
          const response = await api
            .get("/products-summary?limit=500")
            .catch((e) => e.response);

          expect(response.status).toEqual(400);
          expect(response.data.error).toEqual("Invalid query parameters");
        });

        it("should reject invalid limit (negative)", async () => {
          const response = await api
            .get("/products-summary?limit=-1")
            .catch((e) => e.response);

          expect(response.status).toEqual(400);
          expect(response.data.error).toEqual("Invalid query parameters");
        });

        it("should reject invalid order value", async () => {
          const response = await api
            .get("/products-summary?order=invalid")
            .catch((e) => e.response);

          expect(response.status).toEqual(400);
          expect(response.data.error).toEqual("Invalid query parameters");
        });
      });

      it("should return correct response shape for each product", async () => {
        const container = getContainer();
        const productModuleService = container.resolve("product");

        await productModuleService.createProducts({
          title: "Shape Test Product",
          handle: "shape-test-product",
          description: "A test product for shape verification",
          options: [{ title: "Size", values: ["One Size"] }],
          variants: [{ title: "Default", options: { Size: "One Size" } }],
        });

        const response = await api.get("/products-summary");

        expect(response.status).toEqual(200);
        expect(response.data).toMatchObject({
          count: expect.any(Number),
          limit: expect.any(Number),
          offset: expect.any(Number),
          products: expect.any(Array),
        });
        expect(response.data.products[0]).toEqual(
          expect.objectContaining({
            id: expect.any(String),
            title: expect.any(String),
            handle: expect.any(String),
            variantCount: expect.any(Number),
          }),
        );
        expect(response.data.products[0]).toHaveProperty("description");
        expect(response.data.products[0]).toHaveProperty("thumbnail");
      });
    });
  },
});
