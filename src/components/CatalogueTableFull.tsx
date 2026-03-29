import React from 'react';

interface CatalogueProduct {
  id: string;
  product_code: string;
  main_apn: string;
  brand: string;
  alternate_code: string;
  dept: string;
  flc: string;
  description: string;
  manufact_code: string;
  supplier_alpha: string;
  creditor_alpha: string;
  category: string;
  date_altered: string;
  time_altered: string;
  date_inserted: string;
  time_inserted: string;
  supersede_to_code: string;
  second_supplier: string;
  sortby: string;
  image_code: string;
  buying_group_code: string;
  cost_average: number;
  cost_latest: number;
  cost_buy: number;
  price_retail: number;
  markup_retail: number;
  height: number;
  width: number;
  gst_code: string;
  flag_status_2: string;
  weight: number;
  length: number;
  reorder_level: number;
  flag_rrp_update: string;
  image_width: number;
  image_height: number;
  min_stk_level: number;
  max_stk_level: number;
  uom_sales: string;
  pack_size: number;
  purch_unit: string;
  flag_qty_pricing: string;
  conv_factor: number;
  epc_file: string;
  supp_disc1: number;
  supp_disc2: number;
  supp_disc3: number;
  supp_disc4: number;
  label_shelf_type: string;
  label_shelf_qty: number;
  label_product_type: string;
  label_product_qty: number;
  flag_bench_mark: string;
  flag_core_range: string;
  flag_source: string;
  flag_elect_upd: string;
  date_cost_altered: string;
  flag_drum_muster: string;
  flag_drum_deposit: string;
  cost_bg_deal: number;
  cost_store_deal: number;
  decimals_prices: number;
  decimals_costs: number;
  decimals_qtys: number;
  fob_freight: number;
  stop_retail_rnd: number;
  supp_disc_amnt: number;
  sugg_retail: number;
  priced_shelf_lbl: string;
  priced_item_lbl: string;
  unit_of_measure: string;
  uom_display: string;
  web_price: number;
  box_height: number;
  box_width: number;
  box_length: number;
  product_style: string;
  product_colour: string;
  product_size_order: string;
}

interface Props {
  products: CatalogueProduct[];
}

export function CatalogueTableFull({ products }: Props) {
  const formatNumber = (val: number | null | undefined, decimals = 2) =>
    val != null ? val.toFixed(decimals) : '-';

  const formatValue = (val: any) => val || '-';

  return (
    <table className="border-collapse border border-gray-200" style={{ width: 'auto', tableLayout: 'auto' }}>
      <thead className="bg-gray-50 sticky top-0 z-10">
        <tr>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap sticky left-0 bg-gray-50 z-20">Product Code</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Main APN</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Brand</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Alternate Code</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Dept</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">FLC</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Description</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Manufact Code</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Supplier Alpha</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Creditor Alpha</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Category</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Date Altered</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Time Altered</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Date Inserted</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Time Inserted</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Date Cost Altered</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Supersede To Code</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Second Supplier</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Sort By</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Image Code</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Buying Group Code</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Cost Average</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Cost Latest</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Cost Buy</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Price Retail</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Markup Retail</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Cost BG Deal</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Cost Store Deal</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Sugg Retail</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Web Price</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Height</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Width</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Length</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Weight</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Box Height</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Box Width</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Box Length</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">GST Code</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Flag Status 2</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Flag RRP Update</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Flag Qty Pricing</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Flag Bench Mark</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Flag Core Range</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Flag Source</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Flag Elect Upd</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Flag Drum Muster</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Flag Drum Deposit</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Reorder Level</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Min Stk Level</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Max Stk Level</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Image Width</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Image Height</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">UOM Sales</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Pack Size</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Purch Unit</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Conv Factor</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Unit Of Measure</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">UOM Display</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">EPC File</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Supp Disc 1</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Supp Disc 2</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Supp Disc 3</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Supp Disc 4</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Supp Disc Amnt</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Label Shelf Type</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Label Shelf Qty</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Label Product Type</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Label Product Qty</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Decimals Prices</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Decimals Costs</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Decimals Qtys</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">FOB Freight</th>
          <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Stop Retail Rnd</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Priced Shelf Lbl</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Priced Item Lbl</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Product Style</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-r border-gray-200 whitespace-nowrap">Product Colour</th>
          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase border-b border-gray-200 whitespace-nowrap">Product Size Order</th>
        </tr>
      </thead>
      <tbody className="bg-white">
        {products.map((p) => (
          <tr key={p.id} className="hover:bg-gray-50 border-b border-gray-100">
            <td className="px-3 py-2 text-sm text-gray-900 border-r border-gray-200 whitespace-nowrap sticky left-0 bg-white hover:bg-gray-50">{formatValue(p.product_code)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.main_apn)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 border-r border-gray-200 whitespace-nowrap">{formatValue(p.brand)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.alternate_code)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.dept)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flc)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.description)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.manufact_code)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.supplier_alpha)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.creditor_alpha)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.category)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.date_altered)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.time_altered)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.date_inserted)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.time_inserted)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.date_cost_altered)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.supersede_to_code)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.second_supplier)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.sortby)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.image_code)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.buying_group_code)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.cost_average)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.cost_latest)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.cost_buy)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.price_retail)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.markup_retail)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.cost_bg_deal)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.cost_store_deal)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.sugg_retail)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.web_price)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.height)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.width)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.length)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.weight)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.box_height)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.box_width)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.box_length)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.gst_code)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flag_status_2)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flag_rrp_update)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flag_qty_pricing)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flag_bench_mark)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flag_core_range)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flag_source)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flag_elect_upd)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flag_drum_muster)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.flag_drum_deposit)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.reorder_level, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.min_stk_level, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.max_stk_level, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.image_width, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.image_height, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.uom_sales)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.pack_size, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.purch_unit)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.conv_factor)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.unit_of_measure)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.uom_display)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.epc_file)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.supp_disc1)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.supp_disc2)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.supp_disc3)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.supp_disc4)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.supp_disc_amnt)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.label_shelf_type)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.label_shelf_qty, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.label_product_type)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.label_product_qty, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.decimals_prices, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.decimals_costs, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.decimals_qtys, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.fob_freight)}</td>
            <td className="px-3 py-2 text-sm text-gray-900 text-right border-r border-gray-200 whitespace-nowrap">{formatNumber(p.stop_retail_rnd, 0)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.priced_shelf_lbl)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.priced_item_lbl)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.product_style)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-r border-gray-200 whitespace-nowrap">{formatValue(p.product_colour)}</td>
            <td className="px-3 py-2 text-sm text-gray-600 border-gray-200 whitespace-nowrap">{formatValue(p.product_size_order)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
