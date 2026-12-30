"use client";

interface ShopPaginationProps {
  currentPage: number;
  totalPages: number;
  startItem: number;
  endItem: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function ShopPagination({
  currentPage,
  totalPages,
  startItem,
  endItem,
  totalItems,
  onPageChange,
}: ShopPaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className="shop-pagination" aria-label="Product pagination">
      <p className="shop-page-info">
        Showing{" "}
        <strong>
          {startItem}–{endItem}
        </strong>{" "}
        of <strong>{totalItems}</strong> products · Page{" "}
        <strong>{currentPage}</strong> / {totalPages}
      </p>

      <div className="shop-page-controls">
        <button
          type="button"
          className="circ"
          aria-label="Previous page"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <svg viewBox="0 0 22 22">
            <path d="M19 11H4M10 4l-7 7 7 7" />
          </svg>
        </button>

        <div className="shop-page-nums">
          {pages.map((page) => (
            <button
              key={page}
              type="button"
              className={`pg${currentPage === page ? " on" : ""}`}
              aria-current={currentPage === page ? "page" : undefined}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="circ"
          aria-label="Next page"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <svg viewBox="0 0 22 22">
            <path d="M3 11h15M12 4l7 7-7 7" />
          </svg>
        </button>
      </div>
    </nav>
  );
}

