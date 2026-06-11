export function EmptyCart() {
  return (
    <div className="empty-cart">
      <svg
        className="empty-cart__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 3h2l2.4 12.3a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6" />
        <circle cx="9" cy="20" r="1.3" />
        <circle cx="18" cy="20" r="1.3" />
      </svg>
      <p className="empty-cart__title">Your cart is empty</p>
      <p className="muted">Add products from the left to build an order.</p>
    </div>
  );
}
