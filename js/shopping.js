'use strict';

// Keep the existing Phase 2 storage keys and compact product/variant records.
const wishlistKey = 'nova-wishlist';
const cartKey = 'nova-cart';
const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Shopping still works for the current page if local storage is unavailable.
  }
}

function getWishlist() {
  const saved = readStorage(wishlistKey, []);
  return new Set(Array.isArray(saved) ? saved.filter(id => findProduct(id)) : []);
}

function getCart() {
  const saved = readStorage(cartKey, []);
  if (!Array.isArray(saved)) return [];
  const items = [];
  saved.forEach(line => {
    if (!line || typeof line !== 'object') return;
    const product = findProduct(line.productId);
    if (!product) return;
    const variant = findVariant(product, line.variantId);
    if (product.variants && !variant) return;
    const variantId = variant?.id ?? null;
    const stock = variant?.stock ?? product.stock;
    const requested = Number(line.quantity);
    if (!Number.isInteger(requested) || requested < 1 || stock < 1) return;
    const existing = items.find(item => item.productId === product.id && item.variantId === variantId);
    if (existing) existing.quantity = Math.min(stock, existing.quantity + requested);
    else items.push({ productId: product.id, variantId, quantity: Math.min(stock, requested) });
  });
  return items;
}

let wishlist = getWishlist();
let cart = getCart();

function saveWishlist() {
  writeStorage(wishlistKey, [...wishlist]);
}

function saveCart() {
  writeStorage(cartKey, cart);
}

function toggleWishlist(id) {
  if (!findProduct(id)) return false;
  if (wishlist.has(id)) wishlist.delete(id);
  else wishlist.add(id);
  saveWishlist();
  return wishlist.has(id);
}

function removeFromWishlist(id) {
  if (!wishlist.delete(id)) return false;
  saveWishlist();
  return true;
}

function cartLineKey(line) {
  return line.productId + ':' + (line.variantId ?? '');
}

function findCartLine(key) {
  return cart.find(line => cartLineKey(line) === key);
}

function getLineStock(line) {
  const product = findProduct(line.productId);
  return findVariant(product, line.variantId)?.stock ?? product.stock;
}

function stockRemaining(product, variant = null) {
  const variantId = variant?.id ?? null;
  const line = cart.find(item => item.productId === product.id && item.variantId === variantId);
  return Math.max(0, (variant?.stock ?? product.stock) - (line?.quantity ?? 0));
}

function productHasAvailableStock(product) {
  return product.variants
    ? product.variants.some(variant => stockRemaining(product, variant) > 0)
    : stockRemaining(product) > 0;
}

function addToCart(product, variant, quantity) {
  const current = findProduct(product.id);
  if (!current) return false;
  const selected = findVariant(current, variant?.id);
  if (current.variants && !selected) return false;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > stockRemaining(current, selected)) return false;
  const variantId = selected?.id ?? null;
  const existing = cart.find(item => item.productId === current.id && item.variantId === variantId);
  if (existing) existing.quantity += quantity;
  else cart.push({ productId: current.id, variantId, quantity });
  saveCart();
  return true;
}

function updateCartQuantity(key, quantity) {
  const line = findCartLine(key);
  if (!line || !Number.isInteger(quantity) || quantity < 1 || quantity > getLineStock(line)) return false;
  line.quantity = quantity;
  saveCart();
  return true;
}

function removeFromCart(key) {
  const index = cart.findIndex(line => cartLineKey(line) === key);
  if (index < 0) return false;
  cart.splice(index, 1);
  saveCart();
  return true;
}

function clearCart() {
  cart = [];
  saveCart();
}

function getCartCount() {
  return cart.reduce((total, line) => total + line.quantity, 0);
}

function calculateCartSubtotal() {
  return cart.reduce((total, line) => total + findProduct(line.productId).price * line.quantity, 0);
}

function calculateCartDiscount() {
  return cart.reduce((total, line) => {
    const product = findProduct(line.productId);
    return total + ((product.original ?? product.price) - product.price) * line.quantity;
  }, 0);
}
