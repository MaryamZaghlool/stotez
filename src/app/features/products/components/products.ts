import { Component, signal, computed } from '@angular/core';
import { ProductService } from '../Services/products';
import { Product, ProductsResponse } from '../model/prodect.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-products',
  imports: [],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class ProductsComponent {

  products = signal<Product[]>([]);
  filteredProducts = signal<Product[]>([]);
  loading = signal(false);
  searchText = '';
  category = '';
  status = '';

  categories = ['beauty', 'fragrances', 'furniture', 'groceries'];
  statuses = ['In Stock', 'Low Stock'];

  // Pagination
  currentPage = signal(1);
  itemsPerPage = signal(5);

  constructor(private service: ProductService) { }

  ngOnInit() {
    this.loading.set(true);
    this.service.getProducts()
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe((res: ProductsResponse) => {
        this.products.set(res.products);
        this.filteredProducts.set(res.products);
      });
  }

  // Computed property for paginated products
  paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.itemsPerPage();
    const end = start + this.itemsPerPage();
    return this.filteredProducts().slice(start, end);
  });

  // Computed property for total pages
  totalPages = computed(() => {
    return Math.ceil(this.filteredProducts().length / this.itemsPerPage());
  });

  search(value: string) {
    this.searchText = value;
    this.currentPage.set(1); // Reset to first page on search
    this.applyFilters();
  }

  changeCategory(category: string) {
    this.category = category;
    this.currentPage.set(1); // Reset to first page on category change
    this.applyFilters();
  }

  changeStatus(status: string) {
    this.status = status;
    this.currentPage.set(1); // Reset to first page on status change
    this.applyFilters();
  }

  private applyFilters(): void {
    this.filteredProducts.set(
      this.products().filter((product: Product) => {
        const matchedSearch = this.searchText === '' ||
          product.title.toLowerCase().includes(this.searchText.toLowerCase());

        const matchedCategory = this.category === '' ||
          product.category === this.category;

        const matchedStatus = this.status === '' ||
          product.availabilityStatus === this.status;

        return matchedSearch && matchedCategory && matchedStatus;
      })
    );
  }

  sortProducts() {
    this.filteredProducts.set(
      [...this.filteredProducts()].sort((a, b) => a.price - b.price)
    );
  }

  sortProductsByTitle(order: 'asc' | 'desc' = 'asc') {
    this.filteredProducts.set(
      [...this.filteredProducts()].sort((a, b) => {
        const comparison = a.title.localeCompare(b.title);
        return order === 'asc' ? comparison : -comparison;
      })
    );
  }

  loadSortedFromAPI() {
    this.loading.set(true);
    this.service.getProductsSorted('title', 'asc')
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe((res: ProductsResponse) => {
        this.products.set(res.products);
        this.filteredProducts.set(res.products);
        this.currentPage.set(1);
      });
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  previousPage() {
    if (this.currentPage() > 1) {
      this.currentPage.set(this.currentPage() - 1);
    }
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.set(this.currentPage() + 1);
    }
  }

  changeItemsPerPage(items: string) {
    this.itemsPerPage.set(Number(items));
    this.currentPage.set(1); // Reset to first page when changing items per page
  }

  getPaginationArray(): number[] {
    const pages: number[] = [];
    const total = this.totalPages();
    for (let i = 1; i <= total; i++) {
      pages.push(i);
    }
    return pages;
  }

  getDisplayRange(): { start: number; end: number } {
    const start = (this.currentPage() - 1) * this.itemsPerPage() + 1;
    const end = Math.min(this.currentPage() * this.itemsPerPage(), this.filteredProducts().length);
    return { start, end };
  }

}