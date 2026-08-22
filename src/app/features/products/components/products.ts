import { Component, inject, OnInit, signal } from '@angular/core';
import { ProductService } from '../Services/products';
import { Product } from '../model/prodect.model';
import { debounceTime, distinctUntilChanged, finalize, Subject } from 'rxjs';

@Component({
  selector: 'app-products',
  imports: [],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class ProductsComponent implements OnInit {

  products = signal<Product[]>([]);
  filteredProducts = signal<Product[]>([]);

  loading = signal(false);

  searchText = '';
  category = '';
  status = '';

  // Pagination
  limit = 10;
  skip = 0;
  total = 0;
  order = ''
  private searchSubject = new Subject<string>();

  private service = inject(ProductService)

  ngOnInit() {

    this.getProducts();

    this.searchSubject
      .pipe(
        debounceTime(500),
        distinctUntilChanged()
      )
      .subscribe(value => {
        this.searchText = value;
        this.skip = 0;
        this.getProducts();
      });
  }

  getProducts() {
    this.loading.set(true);

    this.service
      .getProducts(
        {
          limit: this.limit,
          skip: this.skip,
        },
        {
          search: this.searchText,
          category: this.category,
          sortBy: 'price',
          order: this.order || '',
        }
      )
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: (res: any) => {
          this.products.set(res.products);
          this.total = res.total;

          this.applyStatusFilter();

          console.log(res);
        },
        error: (error) => {
          console.error(error);
        },
      });
  }

  search(e: Event) {
    this.searchText = (e.target as HTMLInputElement).value;

    this.skip = 0;

    this.searchSubject.next(this.searchText);
  }

  changeCategory(e: Event) {
    this.category = (e.target as HTMLSelectElement).value;

    this.skip = 0;

    this.getProducts();
  }

  changeStatus(e: Event) {
    this.status = (e.target as HTMLSelectElement).value;

    this.applyStatusFilter();
  }

  private applyStatusFilter() {
    const filtered = this.products().filter((product: Product) => {
      return (
        this.status === '' ||
        product.availabilityStatus === this.status
      );
    });

    this.filteredProducts.set(filtered);
  }

  sortProducts() {
    this.order = "desc"

    this.getProducts()
  }

  nextPage() {
    if (this.skip + this.limit >= this.total) {
      return;
    }

    this.skip += this.limit;

    this.getProducts();
  }

  previousPage() {
    if (this.skip === 0) {
      return;
    }

    this.skip -= this.limit;

    this.getProducts();
  }
}