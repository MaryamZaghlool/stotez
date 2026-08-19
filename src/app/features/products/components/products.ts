import { Component, signal, OnInit } from '@angular/core';
import { ProductService } from '../Services/products';
import { Product } from '../model/prodect.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-products',
  imports: [],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class ProductsComponent implements OnInit {

  products = signal<Product[]>([]);
  filteredProducts = signal<Product[]>([]);
  loading = signal(false);

  searchText = '';
  category = '';
  status = '';
  isSorted = false;

  // Pagination Signals
  currentPage = signal(1);
  pageSize = signal(10);
  totalProducts = signal(0);

  categories: string[] = [];
  statuses: string[] = ['In Stock', 'Low Stock'];

  constructor(private service: ProductService) { }

  ngOnInit() {
    this.fetchCategoryList();
    this.loadProducts();
  }

  // جلب الأقسام ديناميكياً من الـ API
  fetchCategoryList() {
    this.service.getCategoryList().subscribe((res: any) => {
      this.categories = res;
    });
  }

  // الدالة الرئيسية لجلب البيانات من الـ Server حسب الفلتر والـ Pagination
  loadProducts() {
    this.loading.set(true);
    const skip = (this.currentPage() - 1) * this.pageSize();

    let request$;

    if (this.searchText.trim() !== '') {
      request$ = this.service.searchProducts(this.searchText);
    } else if (this.category !== '') {
      request$ = this.service.getProductsByCategory(this.category);
    } else if (this.isSorted) {
      request$ = this.service.getSortedProducts('price', 'asc');
    } else {
      request$ = this.service.getProducts(this.pageSize(), skip);
    }

    request$.pipe(
      finalize(() => this.loading.set(false))
    ).subscribe((res: any) => {
      this.products.set(res.products);
      this.totalProducts.set(res.total || res.products.length);
      this.applyClientStatusFilter();
    });
  }

  // فلترة الـ Status محلياً (لأن الـ API لا يوفر Endpoint لها)
  private applyClientStatusFilter() {
    if (this.status !== '') {
      this.filteredProducts.set(
        this.products().filter((p: Product) => p.availabilityStatus === this.status)
      );
    } else {
      this.filteredProducts.set(this.products());
    }
  }

  search(value: string) {
    this.searchText = value;
    this.currentPage.set(1);
    this.loadProducts();
  }

  changeCategory(category: string) {
    this.category = category;
    this.currentPage.set(1);
    this.loadProducts();
  }

  changeStatus(status: string) {
    this.status = status;
    this.applyClientStatusFilter();
  }

  sortProducts() {
    this.isSorted = !this.isSorted;
    this.loadProducts();
  }

  // أزرار الصفحة
  nextPage() {
    if ((this.currentPage() * this.pageSize()) < this.totalProducts()) {
      this.currentPage.update(p => p + 1);
      this.loadProducts();
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
      this.loadProducts();
    }
  }

  // حساب إجمالي الصفحات للـ UI
  get totalPages(): number {
    return Math.ceil(this.totalProducts() / this.pageSize()) || 1;
  }
}