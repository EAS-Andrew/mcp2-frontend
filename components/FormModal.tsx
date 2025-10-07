'use client';

import { ReactNode, FormEvent } from 'react';
import Modal from './Modal';

interface FormModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    onSubmit: (e: FormEvent) => void;
    submitLabel?: string;
    cancelLabel?: string;
    children: ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    isSubmitting?: boolean;
}

export default function FormModal({
    isOpen,
    onClose,
    title,
    onSubmit,
    submitLabel = 'Submit',
    cancelLabel = 'Cancel',
    children,
    size = 'md',
    isSubmitting = false,
}: FormModalProps) {
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onSubmit(e);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size={size}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Form fields */}
                {children}

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Submitting...' : submitLabel}
                    </button>
                </div>
            </form>
        </Modal>
    );
}


