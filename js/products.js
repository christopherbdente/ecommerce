'use strict';

// Shared catalog for the homepage, shop, search, wishlist, and cart.
const categories = [
  { name: 'Electronics', image: 'electronics', alt: 'Black wireless headphones on a stone pedestal' },
  { name: 'Fashion', image: 'fashion', alt: 'Cream linen blazer on a hanger' },
  { name: 'Home & Living', image: 'home', alt: 'Ceramic vase and bowl on a travertine table' },
  { name: 'Accessories', image: 'accessories', alt: 'Cognac leather handbag and gold jewelry' }
];

const products = [
  {
    id: 'headphones', name: 'Studio Wireless Headphones', category: 'Electronics',
    description: 'Immersive sound in a refined, lightweight silhouette.',
    fullDescription: 'Enjoy your favorite music with cushioned over-ear cups, wireless connectivity, and up to 30 hours of listening on a single charge. The foldable headband makes these headphones easy to take anywhere.',
    price: 129, original: 159, images: ['headphones', 'headphones-detail'],
    keywords: ['audio', 'bluetooth', 'music', 'wireless', 'travel'],
    variants: [
      { id: 'black', color: 'Black', stock: 12 },
      { id: 'sand', color: 'Sand', stock: 6, images: ['headphones-sand', 'headphones-sand-detail'] }
    ],
    rating: 4.8, featured: true, addedAt: '2026-11-02'
  },
  {
    id: 'bag', name: 'The Everyday Leather Tote', category: 'Fashion',
    description: 'A spacious, softly structured tote with a timeless shape.',
    fullDescription: 'Made from supple leather with a roomy interior and reinforced handles, this daily companion comfortably holds your essentials, a notebook, and a small laptop. Its understated profile works from morning to evening.',
    price: 89, images: ['bag', 'bag-detail'],
    keywords: ['handbag', 'work', 'leather', 'carry', 'tote'],
    variants: [
      { id: 'cognac', color: 'Cognac', stock: 9 },
      { id: 'black', color: 'Black', stock: 0 }
    ],
    rating: 4.9, featured: true, addedAt: '2026-11-04'
  },
  {
    id: 'lamp', name: 'Forma Ceramic Table Lamp', category: 'Home & Living',
    description: 'A sculptural ceramic base and soft pleated shade.',
    fullDescription: 'A quietly expressive piece with an ivory ceramic base, brass-tone stem, and pleated fabric shade. Place it on a bedside table or console to create a warm, inviting glow.',
    price: 95, images: ['lamp', 'lamp-detail'], stock: 14,
    keywords: ['lighting', 'interior', 'bedroom', 'ceramic', 'decor'],
    rating: 4.7, featured: true, addedAt: '2026-11-05'
  },
  {
    id: 'watch', name: 'Essential Classic Watch', category: 'Accessories',
    description: 'An ivory dial and black leather strap with a clean profile.',
    fullDescription: 'A timeless quartz watch with a slim stainless-steel case, an easy-to-read dial, and an adjustable black leather strap. A subtle finishing touch for everyday outfits.',
    price: 119, images: ['watch', 'watch-detail'], stock: 11,
    keywords: ['timepiece', 'wristwatch', 'leather', 'gift', 'jewelry'],
    rating: 4.8, featured: true, addedAt: '2026-11-06'
  },
  {
    id: 'speaker', name: 'Compact Wireless Speaker', category: 'Electronics',
    description: 'Rich portable sound in a compact, tactile design.',
    fullDescription: 'A compact Bluetooth speaker with a durable woven grille and convenient top controls. Enjoy clear sound and up to 12 hours of playback around your home or on the move.',
    price: 59, original: 79, images: ['speaker', 'speaker-detail'], stock: 20,
    keywords: ['audio', 'bluetooth', 'music', 'portable', 'wireless'],
    rating: 4.6, featured: false, addedAt: '2026-12-03'
  },
  {
    id: 'blazer', name: 'The Linen Tailored Blazer', category: 'Fashion',
    description: 'Relaxed tailoring in breathable, natural linen.',
    fullDescription: 'A lightweight cream linen blazer with notch lapels, a single-breasted closure, and a relaxed tailored fit. Layer it over a simple tee or dress it up for more polished occasions.',
    price: 109, images: ['blazer', 'blazer-detail'],
    keywords: ['clothing', 'jacket', 'linen', 'formal', 'workwear'],
    variants: [
      { id: 'ivory-s', color: 'Ivory', size: 'S', stock: 3 },
      { id: 'ivory-m', color: 'Ivory', size: 'M', stock: 8 },
      { id: 'ivory-l', color: 'Ivory', size: 'L', stock: 0 },
      { id: 'ivory-xl', color: 'Ivory', size: 'XL', stock: 4 }
    ],
    rating: 4.8, featured: false, addedAt: '2026-12-05'
  },
  {
    id: 'vase', name: 'Sculptural Stoneware Vase', category: 'Home & Living',
    description: 'Hand-finished stoneware with a soft, organic silhouette.',
    fullDescription: 'A rounded stoneware vase with a lightly speckled matte glaze and narrow opening. Subtle variations in texture lend character to dried stems, flowers, or a simple standalone arrangement.',
    price: 49, images: ['vase', 'vase-detail'], stock: 16,
    keywords: ['interior', 'decor', 'ceramic', 'flowers', 'home'],
    rating: 4.7, featured: false, addedAt: '2026-12-08'
  },
  {
    id: 'sunglasses', name: 'The Everyday Sunglasses', category: 'Accessories',
    description: 'Classic black acetate frames with a subtle modern shape.',
    fullDescription: 'A refined rounded-rectangle frame with dark lenses and polished black acetate. Designed as an easy companion to sunny days and pared-back everyday outfits.',
    price: 69, original: 85, images: ['sunglasses', 'sunglasses-detail'], stock: 0,
    keywords: ['eyewear', 'sun', 'travel', 'black', 'frames'],
    rating: 4.5, featured: false, addedAt: '2026-12-10'
  }
].map(product => ({
  ...product,
  stock: product.variants ? product.variants.reduce((total, variant) => total + variant.stock, 0) : product.stock
}));

const findProduct = id => products.find(product => product.id === id);
const findVariant = (product, variantId) => product.variants?.find(variant => variant.id === variantId);
const imagePath = name => 'assets/images/' + name + '.jpg';
