'use client';

import { CompanyInfo as CompanyInfoType } from '@/lib/types';
import Image from 'next/image';

interface CompanyInfoProps {
    company: CompanyInfoType;
    showInSidebar?: boolean;
}

export default function CompanyInfo({ company, showInSidebar = false }: CompanyInfoProps) {
    if (showInSidebar) {
        return (
            <div className="px-4 py-3 bg-indigo-50 border-y border-indigo-100">
                <div className="flex items-center gap-3">
                    {company.logoUrl ? (
                        <div className="h-8 w-8 rounded overflow-hidden flex-shrink-0 relative">
                            <Image
                                src={company.logoUrl}
                                alt={company.name}
                                fill
                                className="object-cover"
                            />
                        </div>
                    ) : (
                        <div className="h-8 w-8 rounded bg-indigo-600 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">
                                {company.name.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-600">Company</p>
                        <p className="text-sm font-semibold text-gray-900 truncate">{company.name}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-3 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
            {company.logoUrl ? (
                <div className="h-12 w-12 rounded overflow-hidden flex-shrink-0 relative">
                    <Image
                        src={company.logoUrl}
                        alt={company.name}
                        fill
                        className="object-cover"
                    />
                </div>
            ) : (
                <div className="h-12 w-12 rounded bg-indigo-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-lg">
                        {company.name.charAt(0).toUpperCase()}
                    </span>
                </div>
            )}
            <div className="flex-1">
                <p className="text-xs font-medium text-gray-600">Company</p>
                <p className="text-base font-semibold text-gray-900">{company.name}</p>
            </div>
        </div>
    );
}

