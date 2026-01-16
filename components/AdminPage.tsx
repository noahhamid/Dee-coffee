import React, { useState, useEffect } from "react";
import { auth, db } from "../lib/firebase";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User,
} from "firebase/auth";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
  updateDoc,
  addDoc,
} from "firebase/firestore";
import { Reveal } from "./Reveal";

// Types
type GalleryImage = {
  id: string;
  src: string;
  alt: string;
  createdAt?: any;
};

type Order = {
  id: string;
  contact_person: string;
  email: string;
  phone: string;
  company: string;
  shipping_address: string;
  country: string;
  coffee_requirements: string;
  createdAt?: any;
};

export function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [formData, setFormData] = useState({ src: "", alt: "", id: "" });
  const [isEditing, setIsEditing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  // Modal for order deletion
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchImages();
        fetchOrders();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => setStatus(null), 3200);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const fetchImages = async () => {
    try {
      const q = query(
        collection(db, "gallery_images"),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as GalleryImage[];
      setImages(data);
    } catch (err) {
      console.error("Fetch images error:", err);
    }
  };

  const fetchOrders = async () => {
    try {
      const q = query(
        collection(db, "sample_orders"),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Order[];
      setOrders(data);
    } catch (err) {
      console.error("Fetch orders error:", err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setStatus({ type: "success", msg: "Authentication successful" });
    } catch (err: any) {
      setStatus({
        type: "error",
        msg:
          err.code === "auth/wrong-password"
            ? "Incorrect password"
            : "Login failed. Please check your credentials.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.src || !formData.alt) return;

    setActionLoading(true);
    try {
      if (isEditing && formData.id) {
        const imageRef = doc(db, "gallery_images", formData.id);
        await updateDoc(imageRef, {
          src: formData.src,
          alt: formData.alt,
          updatedAt: serverTimestamp(),
        });
        setStatus({ type: "success", msg: "Image updated successfully" });
      } else {
        await addDoc(collection(db, "gallery_images"), {
          src: formData.src,
          alt: formData.alt,
          createdAt: serverTimestamp(),
        });
        setStatus({ type: "success", msg: "Image added successfully" });
      }

      setFormData({ src: "", alt: "", id: "" });
      setIsEditing(false);
      await fetchImages();
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", msg: "Operation failed" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = (image: GalleryImage) => {
    setFormData({ src: image.src, alt: image.alt, id: image.id });
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setFormData({ src: "", alt: "", id: "" });
    setIsEditing(false);
  };

  const handleDeleteImage = async (id: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;

    setActionLoading(true);
    try {
      await deleteDoc(doc(db, "gallery_images", id));
      await fetchImages();
      setStatus({ type: "success", msg: "Image deleted successfully" });
    } catch (err) {
      setStatus({ type: "error", msg: "Failed to delete image" });
    } finally {
      setActionLoading(false);
    }
  };

  const openDeleteModal = (orderId: string) => {
    setOrderToDelete(orderId);
    setDeleteModalOpen(true);
  };

  const confirmDeleteOrder = async () => {
    if (!orderToDelete) return;

    setActionLoading(true);
    setDeleteModalOpen(false);

    try {
      await deleteDoc(doc(db, "sample_orders", orderToDelete));
      await fetchOrders();
      setStatus({ type: "success", msg: "Order request deleted successfully" });
    } catch (err) {
      console.error("Delete order error:", err);
      setStatus({ type: "error", msg: "Failed to delete order request" });
    } finally {
      setActionLoading(false);
      setOrderToDelete(null);
    }
  };

  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setOrderToDelete(null);
  };

  const Spinner = () => (
    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0f0f17] to-[#0a0a12] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 font-medium">Authenticating...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a12] via-[#0f0f17] to-[#05050a] text-white pb-20 relative">
      {/* Status Notification */}
      {status && (
        <div
          className={`fixed top-6 right-6 z-50 px-6 py-3 rounded-xl shadow-2xl backdrop-blur-md border text-sm font-medium animate-in slide-in-from-right-full duration-300 ${
            status.type === "success"
              ? "bg-emerald-900/80 text-emerald-200 border-emerald-700/50"
              : "bg-red-900/80 text-red-200 border-red-700/50"
          }`}
        >
          {status.msg}
        </div>
      )}

      <div className="container mx-auto max-w-6xl px-5 pt-24">
        {!user ? (
          <Reveal>
            <div className="max-w-md mx-auto">
              <div className="bg-[#11111a]/70 backdrop-blur-xl p-10 rounded-2xl border border-white/5 shadow-2xl">
                <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Admin Panel
                </h2>
                <p className="text-gray-400 mb-8">Restricted Access</p>

                <form onSubmit={handleLogin} className="space-y-5">
                  <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-5 py-3.5 bg-[#1a1a24] border border-white/10 rounded-xl focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                    required
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-5 py-3.5 bg-[#1a1a24] border border-white/10 rounded-xl focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                    required
                  />
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 py-3.5 rounded-xl font-semibold hover:from-purple-500 hover:to-pink-500 transition-all flex items-center justify-center gap-3 shadow-lg shadow-purple-900/30"
                  >
                    {actionLoading ? <Spinner /> : "Enter Admin Area"}
                  </button>
                </form>
              </div>
            </div>
          </Reveal>
        ) : (
          <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12 gap-6">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Gallery & Orders Control
                </h1>
                <p className="text-gray-400 mt-1.5">
                  Logged in as:{" "}
                  <span className="text-purple-300">{user.email}</span>
                </p>
              </div>
              <button
                onClick={() => signOut(auth)}
                className="px-6 py-2.5 bg-red-900/40 hover:bg-red-900/60 border border-red-800/40 rounded-xl text-red-300 hover:text-red-200 transition-all"
              >
                Logout
              </button>
            </div>

            {/* Gallery Management Section */}
            <section className="mb-20">
              <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Gallery Management
              </h2>

              <div className="bg-[#11111a]/60 backdrop-blur-xl p-6 rounded-2xl border border-white/8 mb-12 shadow-xl max-w-3xl mx-auto">
                <h3 className="text-xl font-semibold mb-5 bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
                  {isEditing ? "Edit Image" : "Add New Image"}
                </h3>

                <form
                  onSubmit={handleSubmitImage}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <input
                    type="url"
                    placeholder="Image URL[](https://...)"
                    value={formData.src}
                    onChange={(e) =>
                      setFormData({ ...formData, src: e.target.value })
                    }
                    className="flex-1 px-4 py-2.5 bg-[#1a1a24] border border-white/10 rounded-lg text-sm focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/30 outline-none transition-all placeholder:text-gray-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Description / Alt text"
                    value={formData.alt}
                    onChange={(e) =>
                      setFormData({ ...formData, alt: e.target.value })
                    }
                    className="flex-1 px-4 py-2.5 bg-[#1a1a24] border border-white/10 rounded-lg text-sm focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/30 outline-none transition-all placeholder:text-gray-500"
                    required
                  />
                  <div className="flex gap-2 sm:w-auto w-full">
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="flex-1 sm:flex-none px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-sm font-medium hover:brightness-110 hover:shadow-purple-500/30 transition-all shadow-md flex items-center justify-center min-w-[110px]"
                    >
                      {actionLoading ? (
                        <Spinner />
                      ) : isEditing ? (
                        "Save Changes"
                      ) : (
                        "Add Image"
                      )}
                    </button>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="flex-1 sm:flex-none px-5 py-2.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-sm transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {images.length === 0 ? (
                <div className="text-center py-20 text-gray-500 bg-[#11111a]/40 rounded-2xl">
                  No images yet. Add your first gallery image above.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                  {images.map((img) => (
                    <div
                      key={img.id}
                      className="group relative bg-[#11111a] rounded-xl overflow-hidden border border-white/5 shadow-lg hover:shadow-2xl hover:shadow-purple-900/20 transition-all duration-300 aspect-square"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-300 opacity-0 group-hover:opacity-100">
                        <p className="text-sm text-gray-200 mb-3 line-clamp-2">
                          {img.alt}
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(img)}
                            className="flex-1 bg-purple-600/80 hover:bg-purple-600 text-white text-xs py-2 rounded-lg transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteImage(img.id)}
                            className="flex-1 bg-red-600/80 hover:bg-red-700 text-white text-xs py-2 rounded-lg transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Sample Orders Section */}
            <section className="mt-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Sample Order Requests
              </h2>

              <p className="text-gray-400 mb-10">
                Total requests:{" "}
                <span className="text-purple-300 font-semibold text-lg">
                  {orders.length}
                </span>
              </p>

              {orders.length === 0 ? (
                <div className="bg-[#11111a]/60 backdrop-blur-xl p-12 rounded-2xl border border-white/8 text-center">
                  <div className="text-gray-400 text-lg mb-2">
                    No requests yet
                  </div>
                  <p className="text-gray-500">
                    When someone orders a sample, it will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 md:gap-8">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-[#151521]/80 backdrop-blur-lg p-6 md:p-8 rounded-2xl border border-white/10 shadow-xl hover:shadow-purple-900/30 transition-all duration-300"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-white/10">
                        <div>
                          <h3 className="text-xl md:text-2xl font-semibold text-white">
                            {order.company || "No Company Specified"}
                          </h3>
                          <div className="mt-1.5 text-gray-400 text-sm flex flex-wrap gap-x-4 gap-y-1">
                            <span>{order.contact_person}</span>
                            <span className="text-purple-300/80">•</span>
                            <span>{order.country}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-sm text-gray-500 font-medium">
                            {order.createdAt
                              ? new Date(
                                  order.createdAt.seconds * 1000
                                ).toLocaleString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "No date"}
                          </div>

                          <button
                            onClick={() => openDeleteModal(order.id)}
                            disabled={actionLoading}
                            className="p-2.5 bg-red-900/60 hover:bg-red-800/80 text-red-200 hover:text-white rounded-lg transition-all flex items-center justify-center shadow-sm hover:shadow-red-900/30"
                            title="Delete this order request"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-6 w-6"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                          <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">
                            Email
                          </div>
                          <a
                            href={`mailto:${order.email}`}
                            className="text-purple-300 hover:text-purple-200 transition-colors break-all"
                          >
                            {order.email}
                          </a>
                        </div>

                        <div>
                          <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">
                            Phone
                          </div>
                          <a
                            href={`tel:${order.phone}`}
                            className="text-purple-300 hover:text-purple-200 transition-colors"
                          >
                            {order.phone}
                          </a>
                        </div>

                        <div className="md:col-span-2">
                          <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">
                            Shipping Address
                          </div>
                          <div className="text-gray-200">
                            {order.shipping_address || "—"}
                          </div>
                        </div>
                      </div>

                      <div className="mt-8">
                        <div className="text-xs uppercase tracking-wider text-gray-500 mb-2">
                          Coffee Requirements
                        </div>
                        <div className="bg-black/40 rounded-xl p-5 text-gray-200 leading-relaxed whitespace-pre-line border border-white/5">
                          {order.coffee_requirements?.trim() ||
                            "No requirements provided"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#11111a] rounded-2xl p-8 max-w-md w-full mx-4 border border-red-900/50 shadow-2xl">
            <h3 className="text-2xl font-bold text-red-400 mb-4">
              Delete Order Request
            </h3>

            <p className="text-gray-300 mb-6">
              Are you sure you want to{" "}
              <span className="text-red-400 font-semibold">
                permanently delete
              </span>{" "}
              this sample order request?
            </p>

            <p className="text-sm text-gray-500 mb-8">
              This action cannot be undone. The order information will be lost.
            </p>

            <div className="flex gap-4 justify-end">
              <button
                onClick={cancelDelete}
                disabled={actionLoading}
                className="px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDeleteOrder}
                disabled={actionLoading}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {actionLoading && <Spinner />}
                Delete Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
