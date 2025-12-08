import React, { useEffect, useState } from 'react';

function FormBox({ onClose, children }) {
    const [isOpen, setIsOpen] = useState(true);
    const handleClose = () => {
        setIsOpen(false);
        onClose();
    };

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                handleClose();
            }
        };
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    if (!isOpen) return null;

    return (
        <div className="flex items-center justify-center">
            <div className="relative w-full max-w-xl rounded-xl bg-surface p-6 shadow-lg ring-1 ring-border/80">
                <button
                  className="absolute -left-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-border/70 focus:outline-none focus:ring-2 focus:ring-primary"
                  onClick={onClose}
                  aria-label="Cancel"
                  type="button"
                >
                    <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ verticalAlign: "middle" }}
                        >
                          <line x1="19" y1="12" x2="5" y2="12" />
                          <polyline points="12 19 5 12 12 5" />
                        </svg>
                </button>

                {children}
            </div>
        </div>
    );
}

export default FormBox;
// Note: Ensure to add appropriate CSS styles for .formbox-container and .form-box in your CSS file.
// This component can be used to wrap forms or other content that needs a close button and modal-like behavior.
// Example usage:
// <FormBox onClose={() => console.log('Form closed')}>
//     <h2>My Form</h2>
//     <form>...</form>
// </FormBox>       
