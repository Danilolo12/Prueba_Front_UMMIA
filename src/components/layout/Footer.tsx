import { memo } from "react";

function FooterInner() {
    return (
        <footer className="border-t border-surface-800/50 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
                <p className="text-xs text-surface-600">
                    UMMIA &mdash; Plataforma Educativa Multi-tenant &mdash; TCTP
                </p>
            </div>
        </footer>
    );
}

export const Footer = memo(FooterInner);
