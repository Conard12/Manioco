async function run() {
  try {
    // 1. Login as test client
    const loginRes = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'testclient@afrigari.com', password: 'password' })
    });
    
    if (!loginRes.ok) {
      const err = await loginRes.text();
      throw new Error(`Login failed: ${loginRes.status} - ${err}`);
    }
    
    const { accessToken } = await loginRes.json();
    console.log("✅ Login OK");

    // 2. Get stores to find a valid product
    const storesRes = await fetch('http://localhost:3001/api/stores', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    const stores = await storesRes.json();
    console.log(`Found ${stores.length} stores`);

    // 3. Get products for first store
    const productsRes = await fetch('http://localhost:3001/api/products', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    const products = await productsRes.json();
    const product = (Array.isArray(products) ? products : products.data || []).find(p => p.storeId);
    
    if (!product) {
      console.error("No product with storeId found");
      return;
    }
    console.log(`Using product: ${product.name} (${product.price} FCFA) from store ${product.storeId}`);

    // 4. Place order
    const orderData = {
      customerId: 'test-client-uuid-999',
      storeId: product.storeId,
      totalAmount: Number(product.price),
      items: [{
        productId: product.id,
        productName: product.name,
        quantity: 1,
        price: Number(product.price),
        unit: product.unit || 'Kg'
      }]
    };

    console.log("\n📦 Placing order...");
    const orderRes = await fetch('http://localhost:3001/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify(orderData)
    });

    console.log("Response status:", orderRes.status);
    const data = await orderRes.json();
    
    console.log("\n=== FULL RESPONSE ===");
    console.log(JSON.stringify(data, null, 2));
    
    if (data.paymentUrl) {
      console.log("\n✅ paymentUrl PRESENT:", data.paymentUrl);
    } else {
      console.log("\n❌ paymentUrl MISSING from response!");
      console.log("Keys in response:", Object.keys(data));
    }

  } catch (error) {
    console.error("❌ Error:", error.message || error);
  }
}

run();
