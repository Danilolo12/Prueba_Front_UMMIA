import { useEffect, useCallback, useState } from "react";
import { useOA } from "./hooks/useOA";
import { useToast } from "./hooks/useToast";
import { OAList } from "./components/OAList";
import { OAFiltersPanel } from "./components/OAFilters";
import { OAForm } from "./components/OAForm";
import { ToastContainer } from "./components/Toast";
import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";

function App() {
  const [pais, setPais] = useState("CL");
  const [showForm, setShowForm] = useState(false);

  const {
    items,
    totalActive,
    filterOptions,
    loading,
    initialLoading,
    error,
    hasMore,
    filters,
    fetchInitial,
    loadMore,
    setFilters,
    addOA,
  } = useOA(pais);

  const { toasts, addToast, dismissToast } = useToast();

  useEffect(() => {
    fetchInitial();
  }, [fetchInitial]);

  const handleCountryChange = useCallback((newPais: string) => {
    setPais(newPais);
    setShowForm(false);
  }, []);

  const handleFormSuccess = useCallback(() => {
    addToast("success", "Objetivo de Aprendizaje creado exitosamente");
    setShowForm(false);
  }, [addToast]);

  const handleFormError = useCallback(
    (message: string) => {
      addToast("error", message);
    },
    [addToast]
  );

  const handleToggleForm = useCallback(() => {
    setShowForm((prev) => !prev);
  }, []);

  return (
    <div className="min-h-screen">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <Header
        pais={pais}
        showForm={showForm}
        onCountryChange={handleCountryChange}
        onToggleForm={handleToggleForm}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {showForm && (
          <OAForm
            pais={pais}
            onSubmit={addOA}
            onSuccess={handleFormSuccess}
            onError={handleFormError}
          />
        )}

        {!initialLoading && (
          <OAFiltersPanel
            filters={filters}
            asignaturas={filterOptions.asignaturas}
            niveles={filterOptions.niveles}
            onFilterChange={setFilters}
            totalResults={items.length}
            totalActive={totalActive}
          />
        )}

        <OAList
          items={items}
          loading={loading}
          initialLoading={initialLoading}
          error={error}
          hasMore={hasMore}
          onLoadMore={loadMore}
          onRetry={fetchInitial}
        />
      </main>

      <Footer />
    </div>
  );
}

export default App;
