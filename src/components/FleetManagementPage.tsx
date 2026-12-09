import React, { useState } from "react";
import {
  Truck,
  Users,
  Plus,
  Check,
  X,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Power,
  Trash2,
} from "lucide-react";
import { Vehicle, Driver, Trip } from "../types";
import {
  addVehicle,
  updateVehicleStatus,
  addDriver,
  updateDriverStatus,
  deleteVehicle,
  deleteDriver,
} from "../lib/database";

interface FleetManagementPageProps {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  onRefreshData: () => Promise<void>;
}

export const FleetManagementPage: React.FC<FleetManagementPageProps> = ({
  vehicles,
  drivers,
  trips,
  onRefreshData,
}) => {
  const [newVehicleNumber, setNewVehicleNumber] = useState("");
  const [newDriverName, setNewDriverName] = useState("");

  const [vehicleError, setVehicleError] = useState("");
  const [driverError, setDriverError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ type: "vehicle" | "driver"; id: string; name: string; tripCount: number } | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setVehicleError("");
    setSuccessMsg("");

    const clean = newVehicleNumber.trim().toUpperCase();
    if (!clean) {
      setVehicleError("Please enter a vehicle registration number.");
      return;
    }

    if (vehicles.some((v) => v.vehicle_number.toUpperCase() === clean)) {
      setVehicleError("A vehicle with this registration number already exists.");
      return;
    }

    try {
      await addVehicle(clean);
      setNewVehicleNumber("");
      await onRefreshData();
      setSuccessMsg(`Vehicle ${clean} added successfully!`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setVehicleError("Failed to add vehicle.");
    }
  };

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    setDriverError("");
    setSuccessMsg("");

    const clean = newDriverName.trim();
    if (!clean) {
      setDriverError("Please enter driver name.");
      return;
    }

    if (drivers.some((d) => d.driver_name.toLowerCase() === clean.toLowerCase())) {
      setDriverError("A driver with this name already exists.");
      return;
    }

    try {
      await addDriver(clean);
      setNewDriverName("");
      await onRefreshData();
      setSuccessMsg(`Driver ${clean} added successfully!`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setDriverError("Failed to add driver.");
    }
  };

  const handleToggleVehicle = async (id: string, currentStatus: boolean) => {
    try {
      await updateVehicleStatus(id, !currentStatus);
      await onRefreshData();
    } catch (err) {
      console.error("Failed to update vehicle status:", err);
    }
  };

  const handleToggleDriver = async (id: string, currentStatus: boolean) => {
    try {
      await updateDriverStatus(id, !currentStatus);
      await onRefreshData();
    } catch (err) {
      console.error("Failed to update driver status:", err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      if (deleteTarget.type === "vehicle") {
        await deleteVehicle(deleteTarget.id);
      } else {
        await deleteDriver(deleteTarget.id);
      }
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      await onRefreshData();
      setSuccessMsg(`${deleteTarget.type === "vehicle" ? "Vehicle" : "Driver"} ${deletedName} and all related data were deleted permanently.`);
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (err) {
      console.error("Failed to delete record:", err);
      setDeleteError("Delete failed. Your data was not fully removed. Please check your Supabase permissions and try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-10 space-y-6 sm:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
            <Users className="w-6 h-6" />
          </div>
          <span className="min-w-0">Fleet &amp; Driver Master Records</span>
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Manage Sri Vishnu Logistics trucks and company drivers. Inactive entries
          remain preserved in historical reports without altering old trips.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-sm flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8 min-w-0">
        {/* ============================================================ */}
        {/* VEHICLES SECTION */}
        {/* ============================================================ */}
        <div className="min-w-0 h-[620px] flex flex-col bg-white p-4 sm:p-6 lg:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5 sm:space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Fleet Vehicles ({vehicles.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Truck registration numbers
                </p>
              </div>
            </div>
          </div>

          {/* Add Vehicle Form */}
          <form onSubmit={handleAddVehicle} className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Add New Vehicle
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="new-vehicle-input-master"
                type="text"
                placeholder="e.g. TN 25 AK 4061"
                value={newVehicleNumber}
                onChange={(e) => setNewVehicleNumber(e.target.value.toUpperCase())}
                className="w-full min-w-0 sm:flex-1 px-3.5 py-2 rounded-xl border border-slate-300 font-mono text-sm uppercase focus:ring-2 focus:ring-blue-500"
              />
              <button
                id="submit-new-vehicle-master-btn"
                type="submit"
                className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Truck</span>
              </button>
            </div>
            {vehicleError && (
              <p className="text-xs text-red-600">{vehicleError}</p>
            )}
          </form>

          {/* Vehicles List */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-slate-100 border border-slate-100 rounded-2xl">
            {vehicles.map((veh) => {
              const tripCount = trips.filter((t) => t.vehicle_id === veh.id).length;
              return (
                <div
                  key={veh.id}
                  className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50/60 transition"
                >
                  <div className="min-w-0 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 text-sm whitespace-nowrap shrink-0">
                        {veh.vehicle_number}
                      </span>
                      {veh.active ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
                          INACTIVE
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {tripCount} trips recorded
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setDeleteTarget({ type: "vehicle", id: veh.id, name: veh.vehicle_number, tripCount });
                      }}
                      className="flex flex-1 sm:flex-none justify-center items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 transition"
                      title="Delete vehicle and all related data"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleVehicle(veh.id, veh.active)}
                      className={`flex flex-1 sm:flex-none justify-center items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold transition border ${
                        veh.active
                          ? "text-amber-700 border-amber-300 hover:bg-amber-50"
                          : "text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{veh.active ? "Deactivate" : "Activate"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ============================================================ */}
        {/* DRIVERS SECTION */}
        {/* ============================================================ */}
        <div className="min-w-0 h-[620px] flex flex-col bg-white p-4 sm:p-6 lg:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5 sm:space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Drivers ({drivers.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Permanent &amp; contract drivers
                </p>
              </div>
            </div>
          </div>

          {/* Add Driver Form */}
          <form onSubmit={handleAddDriver} className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Add New Driver
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="new-driver-input-master"
                type="text"
                placeholder="e.g. Manikandan"
                value={newDriverName}
                onChange={(e) => setNewDriverName(e.target.value)}
                className="w-full min-w-0 sm:flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
              />
              <button
                id="submit-new-driver-master-btn"
                type="submit"
                className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Driver</span>
              </button>
            </div>
            {driverError && (
              <p className="text-xs text-red-600">{driverError}</p>
            )}
          </form>

          {/* Drivers List */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-slate-100 border border-slate-100 rounded-2xl">
            {drivers.map((drv) => {
              const tripCount = trips.filter((t) => t.driver_id === drv.id).length;
              return (
                <div
                  key={drv.id}
                  className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50/60 transition"
                >
                  <div className="min-w-0 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 text-sm break-words">
                        {drv.driver_name}
                      </span>
                      {drv.active ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
                          INACTIVE
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {tripCount} trips logged
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setDeleteTarget({ type: "driver", id: drv.id, name: drv.driver_name, tripCount });
                      }}
                      className="flex flex-1 sm:flex-none justify-center items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 transition"
                      title="Delete driver and all related data"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleDriver(drv.id, drv.active)}
                      className={`flex flex-1 sm:flex-none justify-center items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold transition border ${
                        drv.active
                          ? "text-amber-700 border-amber-300 hover:bg-amber-50"
                          : "text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{drv.active ? "Deactivate" : "Activate"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          onClick={() => !isDeleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 p-6"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-master-record-title"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 id="delete-master-record-title" className="text-lg font-black text-slate-900">
                  Delete {deleteTarget.type === "vehicle" ? "Vehicle" : "Driver"}?
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  <span className="font-bold text-slate-900">{deleteTarget.name}</span> will be permanently deleted.
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              This will also permanently delete <strong>{deleteTarget.tripCount} related trip{deleteTarget.tripCount === 1 ? "" : "s"}</strong>
              {deleteTarget.type === "vehicle" ? ", plus maintenance, mileage and other vehicle records" : ", including its payment and beta details"}.
              <div className="font-bold mt-1">This action cannot be undone.</div>
            </div>

            {deleteError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {isDeleting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
