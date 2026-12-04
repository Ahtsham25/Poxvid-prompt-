import React from 'react';
import { ExternalLink, ShieldCheck, Mail } from 'lucide-react';
import { PrivacyPolicyConfig } from '../types';

interface PrivacyPolicyViewProps {
  policy: PrivacyPolicyConfig;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({ policy }) => {
  const isGoogleSites =
    policy.mode === 'external_url' && Boolean(policy.externalUrl?.trim());

  return (
    <div className="max-w-3xl mx-auto">
      <div className="rounded-3xl bg-[#13151D] border border-white/10 p-5 sm:p-8">
        <div className="flex items-center gap-2.5 text-xs font-medium text-[#E8C589]">
          <ShieldCheck className="w-4 h-4" />
          <span>{policy.appName}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#9BA1B0]">Effective {policy.effectiveDate}</span>
        </div>

        <h2 className="mt-2 text-2xl font-bold text-[#F4F2ED]">Privacy Policy</h2>

        {isGoogleSites && (
          <div className="mt-5 rounded-2xl bg-[#0A0B0F] border border-[#E8C589]/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[#E8C589]">
                Official Hosted Policy Page
              </div>
              <p className="mt-1 text-xs text-[#9BA1B0] break-all">
                {policy.externalUrl}
              </p>
            </div>
            <a
              href={policy.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FF5733] hover:bg-[#FF6D4D] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>Open Privacy Policy</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        <p className="mt-4 text-sm leading-relaxed text-[#9BA1B0]">{policy.intro}</p>

        <div className="mt-6 space-y-5 border-t border-white/10 pt-6">
          {policy.sections.map((section) => (
            <section key={section.id}>
              <h3 className="text-base font-semibold text-[#F4F2ED]">{section.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#9BA1B0] whitespace-pre-line">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        {policy.contactEmail && (
          <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#9BA1B0]">
              Questions or Google Play compliance inquiries
            </span>
            <a
              href={`mailto:${policy.contactEmail}`}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#E8C589] hover:underline"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{policy.contactEmail}</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
