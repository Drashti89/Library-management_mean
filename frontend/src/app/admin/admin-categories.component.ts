import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../services';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-categories',
  templateUrl: './admin-categories.component.html',
  styleUrls: ['./admin-categories.component.css']
})
export class AdminCategoriesComponent implements OnInit {
  categories: any[] = [];
  categoryForm: FormGroup;
  loading = false;
  showForm = false;
  editingId: string | null = null;
  searchQuery = '';

  get filteredCategories() {
    if (!this.searchQuery.trim()) {
      return this.categories;
    }
    const query = this.searchQuery.toLowerCase().trim();
    return this.categories.filter(category =>
      category.name?.toLowerCase().includes(query) ||
      category.description?.toLowerCase().includes(query)
    );
  }

  popupState = {
    isVisible: false,
    type: 'success',
    title: '',
    message: '',
    isConfirm: false,
    onConfirm: () => {}
  };

  triggerPopup(type: string, title: string, message: string, isConfirm = false, onConfirm = () => {}) {
    this.popupState = { isVisible: true, type, title, message, isConfirm, onConfirm };
  }

  closePopup() {
    this.popupState.isVisible = false;
  }

  constructor(
    private categoryService: CategoryService,
    private formBuilder: FormBuilder
  ) {
    this.categoryForm = this.formBuilder.group({
      name: ['', Validators.required],
      description: ['']
    });
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.categoryService.getAllCategories().subscribe({
      next: (response: any) => {
        this.categories = response;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading categories:', err);
        this.loading = false;
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.categoryForm.reset();
      this.editingId = null;
    }
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) {
      return;
    }

    const formData = this.categoryForm.value;

    if (this.editingId) {
      this.categoryService.updateCategory(this.editingId, formData).subscribe({
        next: (response: any) => {
          this.triggerPopup('success', 'Category Updated', 'The category details have been successfully updated.');
          this.toggleForm();
          this.loadCategories();
        },
        error: (err: any) => {
          this.triggerPopup('error', 'Update Failed', err.error.message || 'There was an error updating the category.');
        }
      });
    } else {
      this.categoryService.addCategory(formData).subscribe({
        next: (response: any) => {
          this.triggerPopup('success', 'Category Added', 'New category has been added to the system.');
          this.toggleForm();
          this.loadCategories();
        },
        error: (err: any) => {
          this.triggerPopup('error', 'Add Failed', err.error.message || 'There was an error adding the category.');
        }
      });
    }
  }

  editCategory(category: any): void {
    this.editingId = category._id;
    this.categoryForm.patchValue({
      name: category.name,
      description: category.description
    });
    this.showForm = true;
  }

  deleteCategory(id: string): void {
    this.triggerPopup(
      'confirm',
      'Delete Category',
      'Are you sure you want to delete this category? This action cannot be undone.',
      true,
      () => {
        this.categoryService.deleteCategory(id).subscribe({
          next: (response: any) => {
            this.triggerPopup('success', 'Category Deleted', 'The category record has been removed.');
            this.loadCategories();
          },
          error: (err: any) => {
            this.triggerPopup('error', 'Delete Failed', err.error.message || 'There was an error deleting the category.');
          }
        });
      }
    );
  }

  get f() {
    return this.categoryForm.controls;
  }
}
