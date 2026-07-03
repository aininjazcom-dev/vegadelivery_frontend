-- Fix security warnings by setting search_path for functions
-- This fixes the "Function Search Path Mutable" warnings

-- Update the functions to have proper search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
SECURITY DEFINER 
SET search_path = public
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER 
SET search_path = public
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name'
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TEXT 
SECURITY DEFINER 
SET search_path = public
LANGUAGE plpgsql AS $$
BEGIN
  RETURN 'GW' || TO_CHAR(NOW(), 'YYYYMMDD') || LPAD(nextval('order_number_seq')::TEXT, 4, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.update_product_rating()
RETURNS TRIGGER 
SECURITY DEFINER 
SET search_path = public
LANGUAGE plpgsql AS $$
DECLARE
  avg_rating DECIMAL(3,2);
  review_count INTEGER;
BEGIN
  -- Calculate new average rating and count
  SELECT 
    ROUND(AVG(rating)::numeric, 2),
    COUNT(*)
  INTO avg_rating, review_count
  FROM public.product_reviews 
  WHERE product_id = COALESCE(NEW.product_id, OLD.product_id);
  
  -- Update product table
  UPDATE public.products 
  SET 
    rating = COALESCE(avg_rating, 0),
    review_count = COALESCE(review_count, 0)
  WHERE id = COALESCE(NEW.product_id, OLD.product_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- =====================================================
-- SAMPLE DATA FOR TESTING
-- =====================================================

-- Insert sample categories
INSERT INTO public.categories (name, slug, description, image_url, color_code, icon_name, sort_order) VALUES
('Fresh Fruits', 'fresh-fruits', 'Fresh and juicy fruits delivered to your door', '/src/assets/strawberry.jpg', '#FF6B6B', 'Apple', 1),
('Vegetables', 'vegetables', 'Farm-fresh vegetables for healthy living', '/src/assets/apple.jpg', '#4ECDC4', 'Carrot', 2),
('Citrus', 'citrus', 'Vitamin C rich citrus fruits', '/src/assets/orange.jpg', '#FFE66D', 'Orange', 3),
('Organic', 'organic', 'Certified organic produce', '/src/assets/apple.jpg', '#00C896', 'Leaf', 4);

-- Insert sample products
INSERT INTO public.products (
  name, slug, description, short_description, image_url, category_id, 
  price, discount_percentage, unit, stock_quantity, is_featured, is_organic, rating, review_count
) VALUES
-- Fresh Fruits
('Fresh Strawberries', 'fresh-strawberries', 'Sweet and juicy strawberries, perfect for snacking or desserts. Rich in vitamin C and antioxidants.', 'Sweet and juicy strawberries', '/src/assets/strawberry.jpg', 
  (SELECT id FROM public.categories WHERE slug = 'fresh-fruits'), 
  4.99, 15, 'lb', 50, true, true, 4.8, 24),
  
('Red Apples', 'red-apples', 'Crisp and sweet red apples, great for eating fresh or baking. High in fiber and natural sugars.', 'Crisp and sweet red apples', '/src/assets/apple.jpg',
  (SELECT id FROM public.categories WHERE slug = 'fresh-fruits'),
  3.49, 0, 'lb', 75, true, false, 4.6, 18),

-- Citrus
('Fresh Oranges', 'fresh-oranges', 'Juicy Valencia oranges packed with vitamin C. Perfect for fresh juice or snacking.', 'Juicy Valencia oranges', '/src/assets/orange.jpg',
  (SELECT id FROM public.categories WHERE slug = 'citrus'),
  5.99, 10, 'bag (3 lbs)', 40, true, false, 4.7, 31),

-- Vegetables  
('Green Bell Peppers', 'green-bell-peppers', 'Fresh crisp bell peppers perfect for cooking and salads. Rich in vitamins A and C.', 'Fresh crisp bell peppers', '/src/assets/apple.jpg',
  (SELECT id FROM public.categories WHERE slug = 'vegetables'),
  2.99, 0, 'lb', 60, false, true, 4.4, 12),

('Organic Carrots', 'organic-carrots', 'Sweet and crunchy organic carrots. Great for snacking, cooking, or juicing.', 'Sweet and crunchy organic carrots', '/src/assets/orange.jpg',
  (SELECT id FROM public.categories WHERE slug = 'organic'),
  3.99, 20, 'bunch', 35, false, true, 4.5, 9);

-- Insert sample user addresses (will need actual user_ids after auth is implemented)
-- This is commented out since we need real user IDs
/*
INSERT INTO public.user_addresses (user_id, title, address_line_1, city, state, postal_code, is_default) VALUES
('00000000-0000-0000-0000-000000000000', 'Home', '123 Main St', 'San Francisco', 'CA', '94102', true),
('00000000-0000-0000-0000-000000000000', 'Work', '456 Market St', 'San Francisco', 'CA', '94105', false);
*/