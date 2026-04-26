const baseLinks = [
  {
    name: "Item Master",
    iconSrc: "/icons/Item Master.svg",
    placeholder_path: "/item-master",
    subLinks: [
      {
        name: "Raw Material",
        path: "/item-master/raw-material",
      },
      {
        name: "Packing Material",
        path: "/item-master/packing-material",
      },
      {
        name: "RM - Finished Goods",
        path: "/item-master/rm-finished-goods",
      },
      {
        name: "Finished Goods",
        path: "/item-master/finished-goods",
      },
      {
        name: "Packed Goods",
        path: "/item-master/packed-goods",
      },
    ],
  },
  {
    name: "Customers",
    iconSrc: "/icons/Customers.svg",
    path: "/customers",
  },
  {
    name: "My Organization",
    iconSrc: "/icons/My Organization.svg",
    subLinks: [
      {
        name: "Locations",
        path: "/my-organization/locations",
      },
    ],
  },
  {
    name: "Rooms",
    iconSrc: "/icons/Rooms.svg", // Assuming an icon exists or will be handled gracefully if missing
    path: "/admin/rooms",
  },
];

export { baseLinks };
