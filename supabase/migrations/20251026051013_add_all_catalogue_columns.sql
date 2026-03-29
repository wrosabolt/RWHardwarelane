/*
  # Add All 78 Columns to Supplier Catalogues

  1. Changes
    - Adds 67 new columns to supplier_catalogues table to support full product data
    - All new columns are nullable to allow gradual data population
    - Uses appropriate data types for each field
    
  2. New Columns Added
    - Product identification: alternate_code, dept, flc, manufact_code, supplier_alpha, creditor_alpha
    - Dates and times: date_altered, time_altered, date_inserted, time_inserted, date_cost_altered
    - Product details: supersede_to_code, second_supplier, sortby, image_code, buying_group_code
    - Pricing: cost_bg_deal, cost_store_deal, sugg_retail, web_price
    - Dimensions: height, width, length, weight, box_height, box_width, box_length
    - Inventory: reorder_level, min_stk_level, max_stk_level, pack_size, conv_factor
    - Flags: gst_code, flag_status_2, flag_rrp_update, flag_qty_pricing, flag_bench_mark, flag_core_range, 
             flag_source, flag_elect_upd, flag_drum_muster, flag_drum_deposit, stop_retail_rnd, priced_shelf_lbl, priced_item_lbl
    - Image dimensions: image_width, image_height
    - Units: uom_sales, purch_unit, unit_of_measure, uom_display
    - Labels: label_shelf_type, label_shelf_qty, label_product_type, label_product_qty
    - Discounts: supp_disc1, supp_disc2, supp_disc3, supp_disc4, supp_disc_amnt
    - Decimals: decimals_prices, decimals_costs, decimals_qtys
    - Other: epc_file, fob_freight
    - Product attributes: product_style, product_colour, product_size_order
    
  3. Notes
    - All numeric fields use appropriate precision
    - Text fields are unlimited length (text type)
    - Date fields stored as text to preserve original format
    - Time fields stored as text to preserve original format
    - Boolean flags stored as text to match CSV format (Y/N, D/A/W, etc)
*/

-- Add all new columns to supplier_catalogues table
DO $$
BEGIN
  -- Product identification columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'alternate_code') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN alternate_code text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'dept') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN dept text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flc') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flc text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'manufact_code') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN manufact_code text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'supplier_alpha') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN supplier_alpha text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'creditor_alpha') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN creditor_alpha text;
  END IF;
  
  -- Date and time columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'date_altered') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN date_altered text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'time_altered') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN time_altered text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'date_inserted') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN date_inserted text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'time_inserted') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN time_inserted text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'date_cost_altered') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN date_cost_altered text;
  END IF;
  
  -- Product reference columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'supersede_to_code') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN supersede_to_code text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'second_supplier') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN second_supplier text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'sortby') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN sortby text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'image_code') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN image_code text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'buying_group_code') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN buying_group_code text;
  END IF;
  
  -- Dimension columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'height') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN height numeric(12,5);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'width') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN width numeric(12,5);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'length') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN length numeric(12,5);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'weight') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN weight numeric(12,5);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'box_height') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN box_height numeric(12,5);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'box_width') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN box_width numeric(12,5);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'box_length') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN box_length numeric(12,5);
  END IF;
  
  -- Flag and status columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'gst_code') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN gst_code text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flag_status_2') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flag_status_2 text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flag_rrp_update') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flag_rrp_update text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flag_qty_pricing') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flag_qty_pricing text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flag_bench_mark') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flag_bench_mark text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flag_core_range') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flag_core_range text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flag_source') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flag_source text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flag_elect_upd') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flag_elect_upd text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flag_drum_muster') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flag_drum_muster text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'flag_drum_deposit') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN flag_drum_deposit text;
  END IF;
  
  -- Inventory columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'reorder_level') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN reorder_level numeric(12,3);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'min_stk_level') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN min_stk_level numeric(12,3);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'max_stk_level') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN max_stk_level numeric(12,3);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'pack_size') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN pack_size numeric(12,0);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'conv_factor') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN conv_factor numeric(12,3);
  END IF;
  
  -- Image dimension columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'image_width') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN image_width numeric(12,0);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'image_height') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN image_height numeric(12,0);
  END IF;
  
  -- Unit of measure columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'uom_sales') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN uom_sales text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'purch_unit') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN purch_unit text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'unit_of_measure') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN unit_of_measure text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'uom_display') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN uom_display text;
  END IF;
  
  -- Label columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'label_shelf_type') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN label_shelf_type text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'label_shelf_qty') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN label_shelf_qty numeric(12,0);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'label_product_type') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN label_product_type text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'label_product_qty') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN label_product_qty numeric(12,0);
  END IF;
  
  -- Discount columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'supp_disc1') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN supp_disc1 numeric(12,3);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'supp_disc2') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN supp_disc2 numeric(12,3);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'supp_disc3') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN supp_disc3 numeric(12,3);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'supp_disc4') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN supp_disc4 numeric(12,3);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'supp_disc_amnt') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN supp_disc_amnt numeric(12,3);
  END IF;
  
  -- Pricing columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'cost_bg_deal') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN cost_bg_deal numeric(12,3);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'cost_store_deal') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN cost_store_deal numeric(12,3);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'sugg_retail') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN sugg_retail numeric(12,5);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'web_price') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN web_price numeric(12,5);
  END IF;
  
  -- Decimal precision columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'decimals_prices') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN decimals_prices numeric(2,0);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'decimals_costs') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN decimals_costs numeric(2,0);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'decimals_qtys') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN decimals_qtys numeric(2,0);
  END IF;
  
  -- Other columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'epc_file') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN epc_file text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'fob_freight') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN fob_freight numeric(12,2);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'stop_retail_rnd') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN stop_retail_rnd numeric(12,0);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'priced_shelf_lbl') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN priced_shelf_lbl text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'priced_item_lbl') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN priced_item_lbl text;
  END IF;
  
  -- Product attribute columns
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'product_style') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN product_style text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'product_colour') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN product_colour text;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'supplier_catalogues' AND column_name = 'product_size_order') THEN
    ALTER TABLE supplier_catalogues ADD COLUMN product_size_order text;
  END IF;
END $$;