"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

export default function Homepage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get("category");

  // Type fix: id and category_id should be 'number' to match PostgreSQL 'bigint'
  type Category = {
    image: string;
    id: number; // Changed from string to number
    name: string;
    slug: string;
    img_url: string;
  };

  // Type fix: id and category_id should be 'number' to match PostgreSQL 'bigint'
  type Product = {
    id: number; // Changed from string to number
    name: string;
    img_url: string;
    price: number;
    original_price?: number;
    discount_label?: string;
    category_id: number | null; // Changed from string to number | null (due to foreign key 'on delete set null')
  };

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingToCartId, setAddingToCartId] = useState<number | null>(null); // Changed to number

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data: catData, error } = await supabase
          .from("categories")
          .select("*");
        if (error) throw error;
        // The type assertion 'as Category[]' helps TypeScript understand the shape of the data
        if (catData) setCategories(catData as Category[]);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch products on categorySlug change (or all if none)
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        if (categorySlug) {
          // 1. Find the category ID using the slug
          const { data: catData, error: catError } = await supabase
            .from("categories")
            .select("id")
            .eq("slug", categorySlug)
            .single();

          if (catError && catError.code !== "PGRST116") throw catError; // PGRST116 is no rows found

          // 2. Fetch products using the category ID
          if (catData?.id) {
            const { data: prodData, error: prodError } = await supabase
              .from("products")
              .select("*")
              .order("created_at", { ascending: false })
              .eq("category_id", catData.id); // catData.id is a number (bigint)

            if (prodError) throw prodError;

            // Type assertion to ensure the fetched data matches the Product type
            setProducts(prodData ? (prodData as Product[]) : []);
          } else {
            // Category slug exists but no matching category found (or no products)
            setProducts([]);
          }
        } else {
          // Fetch all products
          const { data: prodData, error: prodError } = await supabase
            .from("products")
            .select("*")
            .order("created_at", { ascending: false });
          if (prodError) throw prodError;
          setProducts(prodData ? (prodData as Product[]) : []);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [categorySlug]);

  const handleCategoryClick = (slug: string | null) => {
    const url = new URL(window.location.href);
    if (slug) {
      url.searchParams.set("category", slug);
    } else {
      url.searchParams.delete("category");
    }
    router.push(url.toString());
  };

  const handleAddToCart = async (product: Product) => {
    setAddingToCartId(product.id);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        router.push("/login");
        return;
      }

      // Check if product.category_id is not null before inserting (though product_id is what matters here)
      if (product.id === null) {
        alert("Product ID is invalid.");
        return;
      }

      const { error } = await supabase.from("cart").insert([
        {
          user_id: session.user.id,
          product_id: product.id, // product.id is now a number
          quantity: 1,
        },
      ]);

      if (error) {
        alert("Failed to add to cart: " + error.message);
      } else {
        alert(`Added "${product.name}" to cart!`);
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      alert("Error adding product to cart.");
    } finally {
      setAddingToCartId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen w-screen bg-[#bdb8b8]">
        <div className="text-center">
          <div className="loader mb-4"></div>
          <p className="text-lg font-medium text-gray-800">
            Loading your products...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 font-sans antialiased">
      {/* Categories Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-12">
            Shop by Category
          </h2>

          {/* Scrollable container */}
          <div
            className="
        flex gap-6 
        overflow-x-auto 
        scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-gray-200 
        snap-x snap-mandatory 
        scroll-smooth 
        px-2 py-4
        cursor-grab active:cursor-grabbing
      "
            style={{
              WebkitOverflowScrolling: "touch", // for iOS smooth scroll
            }}
          >
            {/* --- All Categories Button --- */}
            <button
              onClick={() => handleCategoryClick(null)}
              className={`group flex-shrink-0 w-28 sm:w-40 flex flex-col items-center text-center snap-start transition-transform duration-300 
          ${!categorySlug ? "scale-110" : "hover:scale-105"}
        `}
            >
              <div
                className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shadow-lg transition-all duration-300 
            ${
              !categorySlug
                ? "border-4 border-blue-500 shadow-xl"
                : "border-4 border-white group-hover:border-blue-500"
            }
          `}
              >
                <Image
                  height={150}
                  width={150}
                  src="/categories/img.jpg"
                  alt="All Categories"
                  className="object-cover"
                  priority
                />
              </div>

              <p
                className={`mt-3 text-sm sm:text-lg font-semibold transition-colors duration-300 
            ${
              !categorySlug
                ? "text-blue-600"
                : "text-gray-800 group-hover:text-blue-600"
            }
          `}
              >
                All
              </p>
            </button>

            {/* --- Dynamic Category Buttons --- */}
            {categories.map((cat: Category) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat.slug)}
                className={`group flex-shrink-0 w-28 sm:w-40 flex flex-col items-center text-center snap-start transition-transform duration-300 
            ${categorySlug === cat.slug ? "scale-110" : "hover:scale-105"}
          `}
              >
                <div
                  className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shadow-lg transition-all duration-300 
              ${
                categorySlug === cat.slug
                  ? "border-4 border-blue-500 shadow-xl"
                  : "border-4 border-white group-hover:border-blue-500"
              }
            `}
                >
                  <Image
                    src={cat.img_url}
                    alt={cat.name}
                    width={160}
                    height={160}
                    className="object-cover"
                    priority
                  />
                </div>

                <p
                  className={`mt-3 text-sm sm:text-lg font-semibold transition-colors duration-300 
              ${
                categorySlug === cat.slug
                  ? "text-blue-600"
                  : "text-gray-800 group-hover:text-blue-600"
              }
            `}
                >
                  {cat.name}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16 bg-gray-100">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-12">
            {categorySlug
              ? `Products in ${
                  categories.find((c) => c.slug === categorySlug)?.name ||
                  "Category"
                }`
              : "All Products"}
          </h2>

          {products.length === 0 ? (
            <div className="text-center text-gray-500 text-xl">
              No products found for this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {products.map((product: Product) => (
                <div
                  key={product.id}
                  className="relative cursor-pointer bg-white rounded-2xl shadow-md overflow-hidden group border border-gray-100 hover:shadow-xl transition-all"
                >
                  {/* Image Wrapper */}
                  <div className="relative w-full aspect-square overflow-hidden bg-white flex items-center justify-center border-b border-gray-100">
                    <Image
                      src={product.img_url}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-contain w-full h-full p-2 transition-transform duration-500 group-hover:scale-105"
                      priority
                    />

                    {product.discount_label && (
                      <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                        {product.discount_label}% OFF
                      </span>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="p-5 flex flex-col items-center text-center">
                    <p className="text-lg  text-gray-800 mb-1 line-clamp-2">
                      {product.name}
                    </p>

                    <div className="flex justify-center items-baseline gap-2 mb-4">
                      <p className="text-2xl font-bold text-blue-600">
                        ₹{product.price}
                      </p>
                      {product.original_price && (
                        <p className="text-gray-400 line-through text-sm">
                          ₹{product.original_price}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={addingToCartId === product.id}
                      className="w-full py-3 bg-blue-600 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-all duration-300 disabled:opacity-50"
                    >
                      <ShoppingCart size={18} />
                      {addingToCartId === product.id
                        ? "Adding..."
                        : "Add to Cart"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
