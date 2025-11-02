"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Image from "next/image";
import { Trash2, Edit } from "lucide-react";

type Category = { id: number; name: string };
type Product = {
  id: number;
  name: string;
  original_price: number;
  price: number;
  discount_label: string | null;
  category_id: number | null;
  img_url: string;
};

const PAGE_SIZE = 5;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({
    name: "",
    originalPrice: "",
    discountPercent: "",
    discountLabel: "",
    price: "",
    categoryId: "",
    image: null as File | null,
    preview: null as string | null,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const BUCKET_NAME = "products-images";

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    const { data } = await supabase.from("categories").select("*");
    if (data) setCategories(data);
  };
  const fetchProducts = async () => {
    const { data } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });
    if (data) setProducts(data);
  };

  const paginatedProducts = products.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const totalPages = Math.ceil(products.length / PAGE_SIZE);

  // Auto fill discount label
  useEffect(() => {
    if (form.discountPercent)
      handleChange("discountLabel", `${form.discountPercent}% OFF`);
  }, [form.discountPercent]);

  // Calculate final price
  useEffect(() => {
    if (form.originalPrice && form.discountPercent) {
      const discounted =
        Number(form.originalPrice) -
        (Number(form.originalPrice) * Number(form.discountPercent)) / 100;
      handleChange("price", discounted.toFixed(2));
    }
  }, [form.originalPrice, form.discountPercent]);

  const handleChange = (key: string, value: any) =>
    setForm((prev) => ({ ...prev, [key]: value }));
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleChange("image", file);
      handleChange("preview", URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let img_url = editingProduct?.img_url || "";
      if (form.image) {
        const ext = form.image.name.split(".").pop();
        const fileName = `${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(fileName, form.image, { upsert: true });
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(fileName);
        img_url = urlData.publicUrl;
      }

      const payload = {
        name: form.name,
        original_price: Number(form.originalPrice),
        price: Number(form.price),
        discount_label: form.discountLabel || null,
        category_id: form.categoryId || null,
        img_url,
      };

      if (editingProduct) {
        const { error } = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingProduct.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("products").insert([payload]);
        if (error) throw error;
      }

      fetchProducts();
      setForm({
        name: "",
        originalPrice: "",
        discountPercent: "",
        discountLabel: "",
        price: "",
        categoryId: "",
        image: null,
        preview: null,
      });
      setEditingProduct(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure?")) return;
    await supabase.from("products").delete().eq("id", id);
    fetchProducts();
  };
  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      originalPrice: product.original_price.toString(),
      discountPercent: "",
      discountLabel: product.discount_label || "",
      price: product.price.toString(),
      categoryId: product.category_id?.toString() || "",
      image: null,
      preview: product.img_url,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Add/Edit */}
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-6 mb-8">
        <h1 className="text-3xl font-bold mb-6 text-center text-black">
          {editingProduct ? "Edit Product" : "Add Product"}
        </h1>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end"
        >
          <input
            type="text"
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="Product Name *"
            className="p-3 border rounded-lg w-full text-black"
          />
          <input
            type="number"
            value={form.originalPrice}
            onChange={(e) => handleChange("originalPrice", e.target.value)}
            placeholder="Original Price *"
            className="p-3 border rounded-lg w-full text-black"
          />
          <input
            type="number"
            value={form.discountPercent}
            onChange={(e) => handleChange("discountPercent", e.target.value)}
            placeholder="Discount %"
            className="p-3 border rounded-lg w-full text-black"
          />
          <input
            type="text"
            value={form.discountLabel}
            readOnly
            placeholder="Discount Label"
            className="p-3 border rounded-lg w-full text-black bg-gray-100 cursor-not-allowed"
          />
          <input
            type="number"
            value={form.price}
            readOnly
            placeholder="Final Price"
            className="p-3 border rounded-lg w-full text-black bg-gray-100 cursor-not-allowed"
          />
          <select
            value={form.categoryId}
            onChange={(e) => handleChange("categoryId", e.target.value)}
            className="p-3 border rounded-lg w-full text-black"
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="p-3 border rounded-lg w-full text-black"
          />
          {form.preview && (
            <div className="col-span-2">
              <Image
                src={form.preview}
                width={400}
                height={300}
                alt="Preview"
                className="rounded-lg border object-cover w-full h-60"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="col-span-2 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            {editingProduct ? "Update Product" : "Add Product"}
          </button>
        </form>
      </div>

      {/* Products Table */}
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg overflow-auto">
        <table className="min-w-full text-left border">
          <thead className="bg-gray-100 text-black">
            <tr>
              <th className="px-4 py-2 border">#</th>
              <th className="px-4 py-2 border">Image</th>
              <th className="px-4 py-2 border">Name</th>
              <th className="px-4 py-2 border">Original Price</th>
              <th className="px-4 py-2 border">Price</th>
              <th className="px-4 py-2 border">Discount</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody className="text-black">
            {paginatedProducts.map((p, i) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 border">
                  {(currentPage - 1) * PAGE_SIZE + i + 1}
                </td>
                <td className="px-4 py-2 border w-24 h-24">
                  <Image
                    src={p.img_url}
                    alt={p.name}
                    width={96}
                    height={96}
                    className="object-cover rounded"
                  />
                </td>
                <td className="px-4 py-2 border">{p.name}</td>
                <td className="px-4 py-2 border">₹{p.original_price}</td>
                <td className="px-4 py-2 border">₹{p.price}</td>
                <td className="px-4 py-2 border">{p.discount_label || "-"}</td>
                <td className="px-4 py-2 border flex justify-center gap-2">
                  <button
                    onClick={() => handleEdit(p)}
                    className="bg-yellow-400 p-2 rounded hover:bg-yellow-500"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="bg-red-500 p-2 rounded hover:bg-red-600"
                  >
                    <Trash2 className="w-4 h-4 text-white" />
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-4 text-gray-500">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 p-4 text-black">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="px-3 py-1 border rounded hover:bg-gray-200"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentPage(idx + 1)}
                className={`px-3 py-1 border rounded ${
                  currentPage === idx + 1
                    ? "bg-blue-600 text-white"
                    : "hover:bg-gray-200"
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="px-3 py-1 border rounded hover:bg-gray-200"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
