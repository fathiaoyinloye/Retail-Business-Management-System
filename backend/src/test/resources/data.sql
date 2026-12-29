-- Insert test business
INSERT INTO business (business_id, name, timezone, owner_id, created_at) VALUES (1, 'Test Business', 'UTC', 1, NOW());

-- Insert test product
INSERT INTO product (product_id, business_id, name, created_at) VALUES (1, 1, 'Test Product', NOW());

-- Insert test shop
INSERT INTO shop (shop_id, business_id, name, timezone, created_at) VALUES (1, 1, 'Test Shop', 'UTC', NOW());
