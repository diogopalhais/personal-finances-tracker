"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CategoryForm } from "@/components/categories/category-form";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/actions/categories";
import { DynamicIcon } from "@/lib/icons";
import { toast } from "sonner";
import type { Category } from "@/db/schema";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [defaultType, setDefaultType] = useState<"income" | "expense">(
    "expense"
  );

  const loadCategories = async () => {
    const data = await getCategories();
    setCategories(data);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const expenseCategories = categories.filter((c) => c.type === "expense");
  const incomeCategories = categories.filter((c) => c.type === "income");

  const handleCreate = async (data: {
    name: string;
    type: "income" | "expense";
    color: string;
    icon: string;
  }) => {
    await createCategory(data);
    toast.success("Category created");
    loadCategories();
  };

  const handleUpdate = async (data: {
    name: string;
    type: "income" | "expense";
    color: string;
    icon: string;
  }) => {
    if (!editCategory) return;
    await updateCategory(editCategory.id, data);
    toast.success("Category updated");
    setEditCategory(null);
    loadCategories();
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    await deleteCategory(deleteId);
    toast.success("Category deleted");
    setDeleteId(null);
    loadCategories();
  };

  const openCreate = (type: "income" | "expense") => {
    setDefaultType(type);
    setFormOpen(true);
  };

  const CategoryList = ({
    items,
    type,
  }: {
    items: Category[];
    type: "income" | "expense";
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">
          {type === "expense" ? "Expense" : "Income"} Categories
        </CardTitle>
        <Button size="sm" variant="outline" onClick={() => openCreate(type)}>
          <Plus className="mr-1 h-3.5 w-3.5" />
          Add
        </Button>
      </CardHeader>
      <CardContent className="space-y-1">
        {items.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No categories yet
          </p>
        ) : (
          items.map((cat) => (
            <div
              key={cat.id}
              className="group flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: cat.color + "20" }}
                >
                  <DynamicIcon
                    name={cat.icon}
                    className="h-4 w-4"
                  />
                </div>
                <span className="text-sm font-medium">{cat.name}</span>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setEditCategory(cat)}
                  aria-label={`Edit ${cat.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:text-destructive"
                  onClick={() => setDeleteId(cat.id)}
                  aria-label={`Delete ${cat.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 pt-20 lg:pt-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Categories</h1>
        <p className="text-sm text-muted-foreground">
          Organize your transactions with categories
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryList items={expenseCategories} type="expense" />
        <CategoryList items={incomeCategories} type="income" />
      </div>

      <CategoryForm
        open={formOpen}
        onOpenChange={setFormOpen}
        defaultType={defaultType}
        onSubmit={handleCreate}
      />

      {editCategory && (
        <CategoryForm
          open={true}
          onOpenChange={(open) => !open && setEditCategory(null)}
          category={editCategory}
          onSubmit={handleUpdate}
        />
      )}

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete category?</AlertDialogTitle>
            <AlertDialogDescription>
              Transactions using this category will keep their data but the
              category reference will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
