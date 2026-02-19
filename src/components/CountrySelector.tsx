import { memo } from "react";
import type { CountrySelectorProps } from "../types/countrySelector";
import { COUNTRIES } from "../constants";

const FlagCL = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" className="w-5 h-auto rounded-[2px] shadow-sm">
        <rect width="3" height="2" fill="#d52b1e" />
        <rect width="3" height="1" fill="#fff" />
        <rect width="1" height="1" fill="#0039a6" />
        <polygon points="0.5,0.15 0.61,0.48 0.95,0.48 0.68,0.68 0.78,1 0.5,0.8 0.22,1 0.32,0.68 0.05,0.48 0.39,0.48" fill="#fff" />
    </svg>
);

const FlagCO = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" className="w-5 h-auto rounded-[2px] shadow-sm">
        <rect width="3" height="2" fill="#fcd116" />
        <rect width="3" height="1" y="1" fill="#003893" />
        <rect width="3" height="0.5" y="1.5" fill="#ce1126" />
    </svg>
);

function CountrySelectorInner({ value, onChange }: CountrySelectorProps) {
    return (
        <div className="flex items-center gap-2">
            {COUNTRIES.map((country) => {
                const isSelected = value === country.code;
                return (
                    <button
                        key={country.code}
                        onClick={() => onChange(country.code)}
                        className={`
                            flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                            transition-all duration-200 cursor-pointer border
                            ${isSelected
                                ? "bg-primary-600/20 border-primary-500/50 text-primary-300 shadow-lg shadow-primary-500/10"
                                : "bg-surface-800/50 border-surface-700/50 text-surface-400 hover:bg-surface-700/50 hover:text-surface-200"
                            }
                        `}
                        aria-pressed={isSelected}
                        aria-label={`Seleccionar ${country.name}`}
                    >
                        <div className="flex items-center justify-center shrikh-0">
                            {country.code === "CL" ? <FlagCL /> : <FlagCO />}
                        </div>
                        <span>{country.code}</span>
                    </button>
                );
            })}
        </div>
    );
}

export const CountrySelector = memo(CountrySelectorInner);
