
"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../lib/firebase";

type Order = {
  id: string;
  customerName?: string;
  customerEmail?: string;
  totalAmount?: number;
  status?: string;
  paymentStatus?: string;
  items?: {
    productName: string;
    price: number;
    quantity: number;
  }[];
};

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ordersQuery = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })) as Order[];

        setOrders(data);
        setLoading(false);
      },
      (error) => {
        console.error("Orders error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  async function updateStatus(id: string, status: string) {
    try {
      await updateDoc(doc(db, "orders", id), { status });
      alert("Order status updated!");
    } catch (error) {
      console.error(error);
      alert("Unable to update order.");
    }
  }

  const totalSales = orders.reduce(
    (sum, order) => sum + (order.totalAmount || 0),
    0
  );

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-slate-900">
          AquaPure Admin Dashboard 💧
        </h1>
        <p className="mt-2 text-slate-600">
          Live order management panel
        </p>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow">
            <p className="text-slate-500">Total Orders</p>
            <h2 className="mt-2 text-3xl font-bold">{orders.length}</h2>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <p className="text-slate-500">Total Sales</p>
            <h2 className="mt-2 text-3xl font-bold">
              ₹{totalSales.toLocaleString("en-IN")}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <p className="text-slate-500">Pending Orders</p>
            <h2 className="mt-2 text-3xl font-bold">
              {orders.filter((o) => o.status === "Pending").length}
            </h2>
          </div>
        </section>

        <section className="mt-8 rounded-xl bg-white p-6 shadow">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Recent Orders
          </h2>

          {loading ? (
            <p>Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="text-slate-500">No orders found.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">
                        Order #{order.id}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {order.customerName || order.customerEmail || "Customer"}
                      </p>
                    </div>

                    <p className="text-xl font-bold text-blue-700">
                      ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-700">
                    <p>Status: <strong>{order.status || "Pending"}</strong></p>
                    <p>Payment: {order.paymentStatus || "Pending"}</p>

                    {order.items?.map((item, index) => (
                      <p key={index}>
                        {item.productName} × {item.quantity} — ₹
                        {(item.price * item.quantity).toLocaleString("en-IN")}
                      </p>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => updateStatus(order.id, "Confirmed")}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                    >
                      Confirm
                    </button>

                    <button
                      onClick={() => updateStatus(order.id, "Delivered")}
                      className="rounded-lg bg-green-600 px-4 py-2 text-white"
                    >
                      Delivered
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
