/** نماد اعتماد الکترونیکی — HTML اینماد را دست‌نخورده نگه می‌داریم (referrerPolicy + code). */
const ENAMAD_HREF =
  'https://trustseal.enamad.ir/?id=5783126&Code=PCYhGCuI6Lkkou6YIvvhXbhcDCRIj2up';
const ENAMAD_IMG =
  'https://trustseal.enamad.ir/logo.aspx?id=5783126&Code=PCYhGCuI6Lkkou6YIvvhXbhcDCRIj2up';
const ENAMAD_CODE = 'PCYhGCuI6Lkkou6YIvvhXbhcDCRIj2up';

type EnamadTrustSealProps = {
  className?: string;
};

export function EnamadTrustSeal({ className }: EnamadTrustSealProps) {
  return (
    <a
      referrerPolicy="origin"
      target="_blank"
      rel="noopener noreferrer"
      href={ENAMAD_HREF}
      className={className}
      title="نماد اعتماد الکترونیکی"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- اینماد: img خام + attribute code الزامی است */}
      <img
        referrerPolicy="origin"
        src={ENAMAD_IMG}
        alt="نماد اعتماد الکترونیکی"
        className="h-16 w-auto cursor-pointer"
        {...{ code: ENAMAD_CODE }}
      />
    </a>
  );
}
