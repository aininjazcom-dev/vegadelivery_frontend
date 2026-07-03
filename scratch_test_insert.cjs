const { Client } = require('pg');

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const connectionString = 'postgresql://postgres.gdxwfnnktulujdxahzln:Vedelivery%40123@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres?sslmode=require';

const client = new Client({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function main() {
  try {
    await client.connect();
    
    // We will simulate an insert as the postgres user to see if any constraints fail
    // Fetch a user id from auth.users (linked to profiles)
    const userRes = await client.query('SELECT user_id FROM public.profiles LIMIT 1;');
    const userId = userRes.rows[0].user_id;
    console.log('Using user_id:', userId);

    // Get a product id
    const prodRes = await client.query('SELECT id, name, price FROM public.products LIMIT 1;');
    const product = prodRes.rows[0];
    console.log('Using product:', product);

    // Try inserting into orders
    const orderNumber = 'TEST' + Date.now();
    
    await client.query('BEGIN;');
    
    const insertOrderRes = await client.query(`
      INSERT INTO public.orders (
        user_id, order_number, delivery_address_snapshot, subtotal, delivery_fee, tax_amount, discount_amount, total_amount, delivery_status, payment_status, payment_method
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, 'confirmed', 'completed', 'cash'
      ) RETURNING id;
    `, [
      userId,
      orderNumber,
      JSON.stringify({ address: 'Test address' }),
      product.price,
      2.99,
      0.0,
      0.0,
      Number(product.price) + 2.99
    ]);

    const orderId = insertOrderRes.rows[0].id;
    console.log('Inserted order, got order_id:', orderId);

    // Try inserting into order_items
    const insertItemsRes = await client.query(`
      INSERT INTO public.order_items (
        order_id, product_id, product_snapshot, quantity, unit_price, total_price
      ) VALUES (
        $1, $2, $3, 1, $4, $5
      ) RETURNING id;
    `, [
      orderId,
      product.id,
      JSON.stringify({ name: product.name, price: product.price }),
      product.price,
      product.price
    ]);

    console.log('Inserted order item:', insertItemsRes.rows[0].id);

    await client.query('COMMIT;');
    console.log('Transaction committed successfully!');

  } catch (err) {
    console.error('Error during database insert:', err);
    try {
      await client.query('ROLLBACK;');
    } catch (e) {}
  } finally {
    await client.end();
  }
}

main();
