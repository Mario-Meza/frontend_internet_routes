// src/components/customers/CustomersManager.tsx
import { useMemo, useState } from "react";
import { useCustomers } from "../../hooks/useCustomers";
import type { Customer } from "../../types/customer";
import { getAvatarColor, getInitials } from "../../utils/format";
import { DeleteCustomerModal } from "./DeleteCustomerModal";

type StatusFilter = "all" | "active" | "inactive";
const PAGE_SIZE = 5;

export default function CustomersManager() {
    const {
        customers,
        loading,
        error,
        busyId,
        reload,
        toggleActive,
        removeCustomer,
    } = useCustomers();

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [page, setPage] = useState(1);
    const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(
        null,
    );


    const stats = useMemo(() => {
        const active = customers.filter((c) => c.active).length;
        return {
            total: customers.length,
            active,
            inactive: customers.length - active,
        };
    }, [customers]);

    const filteredCustomers = useMemo(() => {
        const term = search.trim().toLowerCase();
        return customers.filter((customer) => {
            if (statusFilter === "active" && !customer.active) return false;
            if (statusFilter === "inactive" && customer.active) return false;

            if (!term) return true;
            return (
                customer.name.toLowerCase().includes(term) ||
                (customer.phone ?? "").toLowerCase().includes(term) ||
                (customer.location ?? "").toLowerCase().includes(term) ||
                (customer.reference ?? "").toLowerCase().includes(term)
            );
        });
    }, [customers, search, statusFilter]);

    const totalItems = filteredCustomers.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const startIndex = (safePage - 1) * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, totalItems);

    const paginatedCustomers = useMemo(() => {
        return filteredCustomers.slice(startIndex, endIndex);
    }, [filteredCustomers, startIndex, endIndex]);

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleFilterChange = (value: StatusFilter) => {
        setStatusFilter(value);
        setPage(1);
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleClearFilters = () => {
        setSearch("");
        setStatusFilter("all");
        setPage(1);
    };

    const handleConfirmDelete = async () => {
        if (!customerToDelete) return;
        const deleted = await removeCustomer(customerToDelete);
        if (deleted) {
            setCustomerToDelete(null);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50/50 pb-16">
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                {/* CABECERA */}
                <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <span className="relative flex h-3 w-3">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
                                <span className="relative inline-flex h-3 w-3 rounded-full bg-violet-500" />
                            </span>
                            <span className="text-xs font-bold uppercase tracking-widest text-violet-600">
                                Directorio de Clientes
                            </span>
                        </div>
                        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                            Clientes registrados
                        </h1>
                        <p className="mt-2 max-w-xl text-base text-slate-500">
                            Administra y monitorea a los suscriptores y sus direcciones de instalación.
                        </p>
                    </div>

                    <a
                        href="/customers/new"
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/30 transition-all hover:bg-orange-700 hover:shadow-lg hover:shadow-orange-500/40 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                    >
                        <svg
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                            />
                        </svg>
                        <span>Nuevo cliente</span>
                    </a>
                </header>

                {/* TARJETAS RÁPIDAS DE RESUMEN (MÉTRICAS) */}
                <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
                    {/* Tarjeta: Total */}
                    <div className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/60 transition-all hover:-translate-y-1 hover:shadow-md hover:ring-indigo-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                Total Clientes
                            </span>
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-100 transition-transform group-hover:scale-110 group-hover:bg-indigo-100">
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-4 text-4xl font-black text-slate-900">
                            {stats.total}
                        </div>
                    </div>

                    {/* Tarjeta: Activos */}
                    <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] ring-1 ring-slate-200/50 transition-all hover:shadow-lg hover:ring-emerald-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                Activos
                            </span>
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100">
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                    />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-4 text-4xl font-black text-slate-900">
                            {stats.active}
                        </div>
                    </div>

                    {/* Tarjeta: Inactivos */}
                    <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] ring-1 ring-slate-200/50 transition-all hover:shadow-lg hover:ring-slate-300">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                Bajas
                            </span>
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-200">
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                                    />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-4 text-4xl font-black text-slate-900">
                            {stats.inactive}
                        </div>
                    </div>
                </div>

                {/* BUSCADOR Y FILTROS */}
                <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
                    <div className="relative flex-1">
                        <label htmlFor="customer-search" className="sr-only">
                            Buscar clientes
                        </label>
                        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                            <svg
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                        </span>
                        <input
                            id="customer-search"
                            type="search"
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Buscar cliente por nombre, teléfono, ubicación o referencia..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/20"
                        />
                    </div>

                    <div
                        className="flex shrink-0 rounded-xl bg-slate-100 p-1"
                        role="group"
                        aria-label="Filtrar por estado"
                    >
                        {(
                            [
                                { key: "all", label: "Todos" },
                                { key: "active", label: "Activos" },
                                { key: "inactive", label: "Inactivos" },
                            ] as const
                        ).map((option) => (
                            <button
                                key={option.key}
                                type="button"
                                onClick={() => handleFilterChange(option.key)}
                                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                                    statusFilter === option.key
                                        ? "bg-white text-slate-900 shadow-sm"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* CONTENIDO PRINCIPAL */}
                {loading ? (
                    <div className="space-y-3 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/50">
                        {[1, 2, 3, 4].map((n) => (
                            <div
                                key={n}
                                className="h-16 animate-pulse rounded-xl bg-slate-100"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center shadow-sm">
                        <p className="text-sm font-bold text-red-700">{error}</p>
                        <button
                            type="button"
                            onClick={reload}
                            className="mt-4 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 active:scale-95"
                        >
                            Reintentar
                        </button>
                    </div>
                ) : paginatedCustomers.length === 0 ? (
                    /* VACÍO */
                    <div className="mt-8 rounded-2xl border-2 border-dashed border-slate-200 bg-white p-16 text-center shadow-sm">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 ring-8 ring-slate-50/50">
                            <svg
                                className="h-10 w-10 text-slate-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                />
                            </svg>
                        </div>
                        <h3 className="mt-6 text-xl font-bold text-slate-900">
                            No se encontraron clientes
                        </h3>
                        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                            Intenta cambiar los términos de búsqueda o registra a tu primer cliente en el sistema.
                        </p>
                        {(search || statusFilter !== "all") && (
                            <button
                                type="button"
                                onClick={handleClearFilters}
                                className="mt-6 inline-flex items-center text-sm font-semibold text-orange-600 hover:text-orange-700"
                            >
                                Limpiar búsqueda{" "}
                                <span aria-hidden="true" className="ml-1">
                                    →
                                </span>
                            </button>
                        )}
                    </div>
                ) : (
                    /* TABLA Y PAGINACIÓN */
                    <div className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] ring-1 ring-slate-200/50">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="border-b border-slate-200 bg-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-slate-500 backdrop-blur-sm">
                                        Cliente
                                    </th>
                                    <th className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-slate-500 backdrop-blur-sm">
                                        Teléfono
                                    </th>
                                    <th className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-slate-500 backdrop-blur-sm">
                                        Ubicación
                                    </th>
                                    <th className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-slate-500 backdrop-blur-sm">
                                        Estado
                                    </th>
                                    <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-500 backdrop-blur-sm">
                                        Acciones
                                    </th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                {paginatedCustomers.map((customer) => {
                                    const isBusy = busyId === customer.id;
                                    return (
                                        <tr
                                            key={customer.id}
                                            className="group transition-colors hover:bg-slate-50"
                                        >
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-4">
                                                        <span
                                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black shadow-sm ring-2 ring-white ${getAvatarColor(customer.name)}`}
                                                        >
                                                            {getInitials(customer.name)}
                                                        </span>
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-slate-800">
                                                            {customer.name}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                                                    <svg
                                                        className="h-4 w-4 shrink-0 text-slate-400"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        stroke="currentColor"
                                                        aria-hidden="true"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth={2}
                                                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                                        />
                                                    </svg>
                                                    {customer.phone ? (
                                                        <a
                                                            href={`tel:${customer.phone}`}
                                                            className="tabular-nums hover:text-blue-600 hover:underline"
                                                        >
                                                            {customer.phone}
                                                        </a>
                                                    ) : (
                                                        <span className="text-slate-400">
                                                                Sin teléfono
                                                            </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-4 py-5">
                                                <div className="max-w-[200px]">
                                                    <div className="truncate text-sm font-semibold text-slate-800">
                                                        {customer.location}
                                                    </div>
                                                    {customer.reference && (
                                                        <div
                                                            title={customer.reference}
                                                            className="mt-0.5 truncate text-xs text-slate-500"
                                                        >
                                                            Ref: {customer.reference}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        role="switch"
                                                        aria-checked={customer.active}
                                                        aria-label={`${customer.active ? "Desactivar" : "Activar"} a ${customer.name}`}
                                                        disabled={isBusy}
                                                        onClick={() => toggleActive(customer)}
                                                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-50 ${
                                                            customer.active
                                                                ? "bg-emerald-500"
                                                                : "bg-slate-300"
                                                        }`}
                                                    >
                                                            <span
                                                                aria-hidden="true"
                                                                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-200 ease-in-out ${
                                                                    customer.active
                                                                        ? "translate-x-5"
                                                                        : "translate-x-0.5"
                                                                }`}
                                                            />
                                                    </button>
                                                    <span
                                                        className={`w-16 whitespace-nowrap text-xs font-bold ${
                                                            customer.active
                                                                ? "text-emerald-700"
                                                                : "text-slate-500"
                                                        }`}
                                                    >
                                                            {customer.active ? "Activo" : "Inactivo"}
                                                        </span>
                                                </div>
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex items-center justify-end gap-2 opacity-80 transition-opacity group-hover:opacity-100">
                                                    <a
                                                        href={`/customers/edit?id=${encodeURIComponent(customer.id)}`}
                                                        title="Editar cliente"
                                                        aria-label={`Editar a ${customer.name}`}
                                                        className="inline-flex items-center justify-center rounded-xl bg-white p-2 text-slate-400 shadow-sm ring-1 ring-inset ring-slate-200 transition-all hover:bg-slate-50 hover:text-blue-600 active:scale-95"
                                                    >
                                                        <svg
                                                            className="h-5 w-5"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                            aria-hidden="true"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                            />
                                                        </svg>
                                                    </a>

                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => setCustomerToDelete(customer)}
                                                        title="Eliminar cliente"
                                                        aria-label={`Eliminar a ${customer.name}`}
                                                        className="inline-flex items-center justify-center rounded-xl bg-white p-2 text-slate-400 shadow-sm ring-1 ring-inset ring-slate-200 transition-all hover:bg-red-50 hover:text-red-600 hover:ring-red-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        <svg
                                                            className="h-5 w-5"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                            aria-hidden="true"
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
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>

                        {/* CONTROLES DE PAGINACIÓN */}
                        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-6 py-4">
                            <div className="hidden sm:block">
                                <p className="text-sm text-slate-500">
                                    Mostrando{" "}
                                    <span className="font-bold text-slate-900">
                                        {startIndex + 1}
                                    </span>{" "}
                                    a{" "}
                                    <span className="font-bold text-slate-900">
                                        {endIndex}
                                    </span>{" "}
                                    de{" "}
                                    <span className="font-bold text-slate-900">
                                        {totalItems}
                                    </span>{" "}
                                    clientes
                                </p>
                            </div>
                            <div className="flex flex-1 justify-between gap-3 sm:justify-end">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => handlePageChange(Math.max(1, safePage - 1))}
                                    className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 transition-all hover:bg-slate-50 hover:text-slate-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Anterior
                                </button>
                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() =>
                                        handlePageChange(Math.min(totalPages, safePage + 1))
                                    }
                                    className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 transition-all hover:bg-slate-50 hover:text-slate-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Siguiente
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <DeleteCustomerModal
                    customer={customerToDelete}
                    isDeleting={busyId !== null && busyId === customerToDelete?.id}
                    onCancel={() => setCustomerToDelete(null)}
                    onConfirm={handleConfirmDelete}
                />
            </section>
        </main>
    );
}