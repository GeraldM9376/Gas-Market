"use client";

import DashboardShell from "@/components/dashboard-shell";
import { useState } from "react";

export default function RiderProfilePage() {
  const [available, setAvailable] = useState(true);
  const [name, setName] = useState("James Kamau");
  const [phone, setPhone] = useState("+254 712 345 678");
  const [vehicle, setVehicle] = useState("Motorcycle");
  const [registration, setRegistration] = useState("KDA 123A");
  const [saved, setSaved] = useState(false);

  function saveProfile() {
    setSaved(true);
  }

  return (
    <DashboardShell
      role="rider"
      title="My Profile"
      description="Manage your rider information and delivery availability."
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">Delivery availability</h2>
              <p className="mt-1 text-sm text-gray-500">
                Control whether you can receive new delivery assignments.
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1.5 text-sm font-medium ${
                available
                  ? "bg-green-50 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {available ? "Available" : "Unavailable"}
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">
            <div>
              <p className="font-medium text-gray-900">
                {available ? "Accepting assignments" : "Not accepting assignments"}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Change this setting when your working status changes.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={available}
              onClick={() => setAvailable(!available)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                available ? "bg-green-600" : "bg-gray-300"
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                  available ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Personal information</h2>
          <p className="mt-1 text-sm text-gray-500">
            Your basic rider account details.
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="rider-name" className="mb-2 block text-sm font-medium text-gray-700">
                Full name
              </label>
              <input
                id="rider-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setSaved(false);
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
              />
            </div>

            <div>
              <label htmlFor="rider-phone" className="mb-2 block text-sm font-medium text-gray-700">
                Phone number
              </label>
              <input
                id="rider-phone"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setSaved(false);
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
              />
            </div>

            <div>
              <label htmlFor="vehicle-type" className="mb-2 block text-sm font-medium text-gray-700">
                Vehicle type
              </label>
              <select
                id="vehicle-type"
                value={vehicle}
                onChange={(event) => {
                  setVehicle(event.target.value);
                  setSaved(false);
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
              >
                <option>Motorcycle</option>
                <option>Car</option>
                <option>Van</option>
                <option>Pickup</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="registration" className="mb-2 block text-sm font-medium text-gray-700">
                Vehicle registration
              </label>
              <input
                id="registration"
                value={registration}
                onChange={(event) => {
                  setRegistration(event.target.value);
                  setSaved(false);
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={saveProfile}
              className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
            >
              Save Changes
            </button>

            {saved && (
              <span className="text-sm font-medium text-green-700">
                Changes saved in this demo.
              </span>
            )}
          </div>

          <p className="mt-4 text-xs leading-5 text-gray-500">
            Profile information and availability are currently stored only in page state.
            Permanent storage and business-side availability updates will be implemented later.
          </p>
        </section>
      </div>
    </DashboardShell>
  );
}