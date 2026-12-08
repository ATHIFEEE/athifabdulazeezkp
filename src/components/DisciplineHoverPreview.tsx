import {
  Cloud,
  Cpu,
  Globe,
  HardDrive,
  Lock,
  Network,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { DisciplineItem } from '../types/siteContent';

interface DisciplinePreviewArtworkProps {
  discipline: DisciplineItem;
}

function resolveVisualKey(discipline: DisciplineItem): string {
  const title = discipline.title.toLowerCase();
  if (title.includes('mobile') || discipline.id === '01') return 'mobile';
  if (title.includes('web') || discipline.id === '02') return 'web';
  if (title.includes('cloud') || discipline.id === '03') return 'cloud';
  if (title.includes('ethical') || discipline.id === '04') return 'ethical';
  if (title.includes('forensic') || discipline.id === '05') return 'forensic';
  return 'network';
}

export function DisciplinePreviewArtwork({
  discipline,
}: DisciplinePreviewArtworkProps) {
  const kind = resolveVisualKey(discipline);

  if (kind === 'mobile') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[10px] font-mono text-cyber">
          <span className="inline-flex items-center gap-1.5">
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            APK / IPA SANDBOX
          </span>
          <span className="text-[#8BA395]">RUNTIME TRACE</span>
        </div>
        <div className="grid grid-cols-[74px_1fr] gap-3 rounded-xl border border-cyber/25 bg-[#040805] p-3">
          {/* Phone Wireframe */}
          <div className="flex flex-col justify-between rounded-lg border border-cyber/45 bg-[#08120B] p-2">
            <div className="mx-auto h-1 w-6 rounded-full bg-cyber/40" />
            <div className="my-2 space-y-1.5">
              <div className="h-2 rounded bg-cyber/70" />
              <div className="h-2 w-4/5 rounded bg-cyber/35" />
              <div className="flex items-center justify-center pt-1">
                <Lock className="h-3.5 w-3.5 text-cyber" aria-hidden="true" />
              </div>
            </div>
            <div className="mx-auto h-1 w-4 rounded-full bg-cyber/30" />
          </div>
          {/* Permission & Binary Audit */}
          <div className="space-y-1.5 font-mono text-[10px]">
            <div className="flex items-center justify-between rounded bg-cyber/10 px-2 py-1 text-cyber">
              <span>SSL_PINNING</span>
              <span>VERIFIED</span>
            </div>
            <div className="flex items-center justify-between rounded bg-white/5 px-2 py-1 text-[#E6F4EA]/85">
              <span>KEYSTORE_API</span>
              <span className="text-cyber-soft">LOCKED</span>
            </div>
            <div className="flex items-center justify-between rounded bg-white/5 px-2 py-1 text-[#8BA395]">
              <span>PERMISSIONS</span>
              <span>AUDITED</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'web') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[10px] font-mono text-cyber">
          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            HTTP / OWASP INSPECTOR
          </span>
          <span className="text-[#8BA395]">TLS 1.3</span>
        </div>
        <div className="rounded-xl border border-cyber/25 bg-[#040805] p-3 font-mono text-[10px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-white">GET /api/v1/session</span>
            <span className="rounded bg-cyber/15 px-1.5 py-0.5 text-cyber">200 OK</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <div className="rounded border border-cyber/20 bg-cyber/5 p-2">
              <p className="text-[9px] text-[#8BA395]">CSP HEADER</p>
              <p className="mt-0.5 text-cyber">STRICT</p>
            </div>
            <div className="rounded border border-cyber/20 bg-cyber/5 p-2">
              <p className="text-[9px] text-[#8BA395]">INJECTION</p>
              <p className="mt-0.5 text-cyber-soft">BLOCKED</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-end gap-1">
            {[42, 68, 55, 84, 72, 94, 63, 88].map((h, idx) => (
              <span
                key={idx}
                style={{ height: `${Math.round(h * 0.24)}px` }}
                className="flex-1 rounded-t bg-cyber/65"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'cloud') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[10px] font-mono text-cyber">
          <span className="inline-flex items-center gap-1.5">
            <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
            CLOUD IAM &amp; VPC TOPOLOGY
          </span>
          <span className="text-[#8BA395]">ZERO TRUST</span>
        </div>
        <div className="rounded-xl border border-cyber/25 bg-[#040805] p-3 font-mono text-[10px]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 rounded-lg border border-cyber/35 bg-cyber/10 p-2 text-center">
              <p className="text-[9px] text-[#8BA395]">EDGE</p>
              <p className="mt-0.5 text-cyber">WAF</p>
            </div>
            <span className="h-px w-4 bg-cyber/60" aria-hidden="true" />
            <div className="flex-1 rounded-lg border border-cyber/35 bg-cyber/10 p-2 text-center">
              <p className="text-[9px] text-[#8BA395]">AUTH</p>
              <p className="mt-0.5 text-white">IAM</p>
            </div>
            <span className="h-px w-4 bg-cyber/60" aria-hidden="true" />
            <div className="flex-1 rounded-lg border border-cyber/35 bg-cyber/10 p-2 text-center">
              <p className="text-[9px] text-[#8BA395]">VAULT</p>
              <p className="mt-0.5 text-cyber-soft">KMS</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between rounded bg-white/5 px-2.5 py-1.5 text-[#8BA395]">
            <span>BUCKET_ACL: PRIVATE</span>
            <span className="text-cyber">ENCRYPTED</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ethical') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[10px] font-mono text-cyber">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ETHICAL AUDIT PIPELINE
          </span>
          <span className="text-[#8BA395]">AUTHORIZED</span>
        </div>
        <div className="rounded-xl border border-cyber/25 bg-[#040805] p-3 font-mono text-[10px]">
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded border border-cyber/25 bg-cyber/10 py-1.5 text-cyber">
              01 RECON
            </div>
            <div className="rounded border border-cyber/25 bg-cyber/10 py-1.5 text-white">
              02 AUDIT
            </div>
            <div className="rounded border border-cyber/45 bg-cyber/20 py-1.5 text-cyber-soft">
              03 PATCH
            </div>
          </div>
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-[9px] text-[#8BA395]">
              <span>SYSTEM HARDENING SCORE</span>
              <span className="text-cyber">98%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[98%] rounded-full bg-cyber" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'forensic') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[10px] font-mono text-cyber">
          <span className="inline-flex items-center gap-1.5">
            <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
            MEMORY &amp; HEX ARTIFACTS
          </span>
          <span className="text-[#8BA395]">SHA-256</span>
        </div>
        <div className="rounded-xl border border-cyber/25 bg-[#040805] p-3 font-mono text-[10px]">
          <div className="space-y-1 text-[#8BA395]">
            <p>
              <span className="text-cyber">0x00A4:</span> 4F 9A 1C E2 7B 00{' '}
              <span className="text-white">EVIDENCE.BIN</span>
            </p>
            <p>
              <span className="text-cyber">0x00B8:</span> 8D 33 F1 A0 92 4E{' '}
              <span className="text-cyber-soft">VERIFIED</span>
            </p>
          </div>
          <div className="mt-2.5 flex items-center gap-1">
            {[28, 70, 48, 92, 36, 82, 54, 68, 40, 86, 62, 74].map((h, idx) => (
              <span
                key={idx}
                style={{ height: `${Math.round(h * 0.22)}px` }}
                className="flex-1 rounded-sm bg-cyber/70"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Network Hacking
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[10px] font-mono text-cyber">
        <span className="inline-flex items-center gap-1.5">
          <Network className="h-3.5 w-3.5" aria-hidden="true" />
          PACKET &amp; PERIMETER TRACE
        </span>
        <span className="text-[#8BA395]">PORT 443</span>
      </div>
      <div className="rounded-xl border border-cyber/25 bg-[#040805] p-3 font-mono text-[10px]">
        <div className="flex items-center justify-between rounded bg-cyber/10 px-2.5 py-1.5 text-cyber">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="h-3 w-3" aria-hidden="true" />
            IDS MONITOR ACTIVE
          </span>
          <span>0 ANOMALIES</span>
        </div>
        <div className="mt-2.5 flex items-end gap-1.5">
          {[35, 62, 90, 48, 76, 95, 58, 82, 66, 92].map((h, idx) => (
            <span
              key={idx}
              style={{ height: `${Math.round(h * 0.24)}px` }}
              className="flex-1 rounded-t bg-gradient-to-t from-cyber/30 to-cyber"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface DisciplineHoverPreviewProps {
  discipline: DisciplineItem | null;
  x: number;
  y: number;
}

export function DisciplineHoverPreview({
  discipline,
  x,
  y,
}: DisciplineHoverPreviewProps) {
  if (!discipline) return null;

  const cardWidth = 316;
  const cardHeight = 250;
  const offset = 22;

  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;

  const left =
    x + offset + cardWidth > viewportW - 16
      ? Math.max(16, x - cardWidth - offset)
      : x + offset;
  const top = Math.min(
    Math.max(16, y - cardHeight / 2),
    Math.max(16, viewportH - cardHeight - 16),
  );

  return (
    <div
      aria-hidden="true"
      style={{
        transform: `translate3d(${left}px, ${top}px, 0)`,
        width: `${cardWidth}px`,
      }}
      className="pointer-events-none fixed left-0 top-0 z-50 hidden overflow-hidden rounded-2xl border border-cyber/50 bg-[#060B08]/95 p-4 shadow-[0_24px_60px_-12px_rgba(0,255,136,0.38)] backdrop-blur-xl transition-transform duration-150 ease-out lg:block"
    >
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-cyber/20 pb-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyber">
            {discipline.id} · {discipline.category}
          </p>
          <p className="font-display text-sm font-semibold tracking-wide text-white">
            {discipline.title}
          </p>
        </div>
        <span className="rounded-md border border-cyber/45 bg-cyber/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-cyber">
          PREVIEW
        </span>
      </div>

      <DisciplinePreviewArtwork discipline={discipline} />

      <p className="mt-3 line-clamp-2 font-sans text-[11px] leading-relaxed text-[#8BA395]">
        {discipline.focusDetail || discipline.lead}
      </p>
    </div>
  );
}
