export const CATEGORIES = {
  furniture: {
    label: 'Furniture',
    subcategories: [
      { value: 'beds', label: 'Beds' },
      { value: 'sofas', label: 'Sofas' },
      { value: 'tables', label: 'Tables' },
      { value: 'chairs', label: 'Chairs' },
      { value: 'wardrobes', label: 'Wardrobes' },
    ],
  },
  appliances: {
    label: 'Appliances',
    subcategories: [
      { value: 'refrigerators', label: 'Refrigerators' },
      { value: 'washing_machines', label: 'Washing Machines' },
      { value: 'tvs', label: 'TVs' },
      { value: 'microwaves', label: 'Microwaves' },
      { value: 'air_conditioners', label: 'Air Conditioners' },
    ],
  },
};

export const RENTAL_STATUSES = {
  pending: { label: 'Pending', color: 'badge-pending' },
  confirmed: { label: 'Confirmed', color: 'badge-confirmed' },
  active: { label: 'Active', color: 'badge-active' },
  return_requested: { label: 'Return Requested', color: 'badge-return_requested' },
  returned: { label: 'Returned', color: 'badge-returned' },
  damaged: { label: 'Damaged', color: 'badge-damaged' },
  completed: { label: 'Completed', color: 'badge-completed' },
  cancelled: { label: 'Cancelled', color: 'badge-cancelled' },
};

export const MAINTENANCE_STATUSES = {
  open: { label: 'Open', color: 'badge-open' },
  in_progress: { label: 'In Progress', color: 'badge-pending' },
  resolved: { label: 'Resolved', color: 'badge-resolved' },
};

export const SORT_OPTIONS = [
  { value: 'created_at:DESC', label: 'Newest First' },
  { value: 'created_at:ASC', label: 'Oldest First' },
  { value: 'monthly_rent:ASC', label: 'Price: Low to High' },
  { value: 'monthly_rent:DESC', label: 'Price: High to Low' },
  { value: 'name:ASC', label: 'Name: A-Z' },
];

export const RENTAL_DURATIONS = [1, 3, 6, 9, 12, 18, 24];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
];
