export interface ReportObject {
  id: string;
  name: string;
  endpoint: string;
}

export const reports = [
  {
    id: "bar-making",
    name: "Bar Making",
    endpoint: "/reports/bar-making",
    table: "report_bar_making",
  },
  {
    id: "bar-packing",
    name: "Bar Packing",
    endpoint: "/reports/bar-packing",
    table: "report_bar_packing",
  },
  {
    id: "blending",
    name: "Blending",
    endpoint: "/reports/blending",
    table: "report_blending",
  },
  {
    id: "customer-complaint",
    name: "Customer Complaint",
    endpoint: "/reports/customer-complaint",
    table: "report_customer_complaint",
  },
  {
    id: "dispatch",
    name: "Dispatch",
    endpoint: "/reports/dispatch",
    table: "report_dispatch",
  },
  {
    id: "inward-inspection",
    name: "Inward Inspection",
    endpoint: "/reports/inward-inspection",
    table: "report_inward_inspection",
  },
  {
    id: "mixing",
    name: "Mixing",
    endpoint: "/reports/mixing",
    table: "report_mixing",
  },
  {
    id: "packing",
    name: "Packing",
    endpoint: "/reports/packing",
    table: "report_packing",
  },
  {
    id: "pouch-packing",
    name: "Pouch Packing",
    endpoint: "/reports/pouch-packing",
    table: "report_pouch_packing",
  },
  {
    id: "pouch-packing-repack",
    name: "Pouch Packing Repack",
    endpoint: "/reports/pouch-packing-repack",
    table: "report_pouch_packing_repack",
  },
  {
    id: "product-return",
    name: "Product Return",
    endpoint: "/reports/product-return",
    table: "report_product_return",
  },
  {
    id: "pulverizer",
    name: "Pulverizer",
    endpoint: "/reports/pulverizer",
    table: "report_pulverizer",
  },
  {
    id: "purchase-requisition",
    name: "Purchase Requisition",
    endpoint: "/reports/purchase-requisition",
    table: "report_purchase_requisition",
  },
  {
    id: "soaking-germination-dehydration",
    name: "Soaking Germination Dehydration",
    endpoint: "/reports/soaking-germination-dehydration",
    table: "report_soaking_germination_dehydration",
  },
  {
    id: "store-requisition",
    name: "Store Requisition",
    endpoint: "/reports/store-requisition",
    table: "report_store_requisition",
  },
];
