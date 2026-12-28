const product = {
  id: 1,
  title: 'Wireless Headphones',
  price: 49.99,
  description: 'Premium headphones',
  category: 'electronics',
  image: '/headphones.png',
  rating: {
    rate: 4.8,
    count: 120,
  },
};

const products = [
  product,
  {
    ...product,
    id: 2,
    title: 'Black Jacket',
    category: 'clothing',
    price: 75,
  },
];

export function mockProducts() {
  return {
    ok: true,
    json: () => Promise.resolve(products),
  };
}
