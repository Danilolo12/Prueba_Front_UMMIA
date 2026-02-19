import { memo } from "react";
import { CountrySelector } from "../CountrySelector";

type HeaderProps = {
    pais: string;
    showForm: boolean;
    onCountryChange: (pais: string) => void;
    onToggleForm: () => void;
};

function HeaderInner({ pais, showForm, onCountryChange, onToggleForm }: HeaderProps) {
    return (
        <header className="sticky top-0 z-40 bg-surface-950/80 backdrop-blur-xl border-b border-surface-700/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20">
                            <span className="text-white font-bold text-sm">U</span>
                        </div>
                        <div>
                            <h1 className="text-base font-bold text-surface-100 leading-none">
                                UMMIA
                            </h1>
                            <p className="text-[10px] text-surface-500 font-medium tracking-wider uppercase">
                                Objetivos de Aprendizaje
                            </p>
                        </div>
                    </div>

                    
                    <div className="flex items-center gap-3">
                        <CountrySelector value={pais} onChange={onCountryChange} />
                        <button
                            onClick={onToggleForm}
                            className={`
                                px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer
                                transition-all duration-200 flex items-center gap-2
                                ${showForm
                                    ? "bg-surface-700/60 text-surface-300 border border-surface-600/40"
                                    : "bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-lg shadow-primary-500/20 hover:shadow-primary-500/30"
                                }
                            `}
                        >
                            {showForm ? (
                                "Cancelar"
                            ) : (
                                <>
                                    <span className="text-lg leading-none">+</span>
                                    Nuevo OA
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}

export const Header = memo(HeaderInner);
