"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, isAuthenticated } from "@/lib/auth";
import ListProperties from "../_components/list-properties";
import MyRentals from "../_components/my-rentals";
import MyApplications from "../_components/my-applications";
import LandlordSummary from "../_components/landlord-summary";
import AdminOverview from "../_components/admin-overview";

export default function DashboardPage() {
  const router = useRouter();

  const { user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/auth/login");
      return;
    }
  }, [router]);

  return (
    <div className="">
      <main className="px-4 sm:px-6 lg:px-8 py-8">
        <p className="font-bold text-2xl mb-6 text-white">
          Hello, {user?.firstName} {user?.lastName}!
        </p>
        {user?.role === "admin" ? (
          <>
            <AdminOverview />
            <ListProperties />
          </>
        ) : (
          <>
            <LandlordSummary />
            <ListProperties />
            <MyRentals />
            <MyApplications />
          </>
        )}
      </main>
    </div>
  );
}
