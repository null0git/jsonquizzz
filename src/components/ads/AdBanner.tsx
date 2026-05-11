import { useEffect, useRef } from 'react';

/**
 * Native banner ad (responsive container).
 */
export function NativeBannerAd() {
  const ref = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current || !ref.current) return;
    loaded.current = true;
    const s = document.createElement('script');
    s.async = true;
    s.setAttribute('data-cfasync', 'false');
    s.src =
      'https://pl29409583.profitablecpmratenetwork.com/621b2f6ed09ec798829009cd8e8cf0fc/invoke.js';
    ref.current.appendChild(s);
  }, []);

  return (
    <div className="w-full flex justify-center my-6 px-3" ref={ref}>
      <div
        id="container-621b2f6ed09ec798829009cd8e8cf0fc"
        className="max-w-full overflow-hidden"
      />
    </div>
  );
}

/**
 * 468x60 iframe banner ad.
 */
export function IframeBannerAd() {
  const ref = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current || !ref.current) return;
    loaded.current = true;

    const conf = document.createElement('script');
    conf.type = 'text/javascript';
    conf.innerHTML = `
      atOptions = {
        'key' : '393fe036cd2582819657e237a1b8b973',
        'format' : 'iframe',
        'height' : 60,
        'width' : 468,
        'params' : {}
      };
    `;
    const invoke = document.createElement('script');
    invoke.type = 'text/javascript';
    invoke.src =
      'https://www.highperformanceformat.com/393fe036cd2582819657e237a1b8b973/invoke.js';
    ref.current.appendChild(conf);
    ref.current.appendChild(invoke);
  }, []);

  return (
    <div className="w-full flex justify-center my-6 px-3">
      <div
        ref={ref}
        className="max-w-full overflow-x-auto"
        style={{ minHeight: 60 }}
        aria-label="Advertisement"
      />
    </div>
  );
}

/**
 * Sponsored direct-link hyperlink (text link ad).
 */
export function SponsoredLink() {
  return (
    <div className="w-full flex justify-center my-4 px-3">
      <a
        href="https://www.profitablecpmratenetwork.com/a7kuks3bu?key=80dfa0a20a4dbbe4952045146c1f14cc"
        target="_blank"
        rel="nofollow sponsored noopener"
        className="text-xs sm:text-sm text-muted-foreground hover:text-primary underline underline-offset-4"
      >
        Sponsored: Discover featured offers from our partners
      </a>
    </div>
  );
}

/**
 * Second sponsored direct-link hyperlink (text link ad).
 */
export function SponsoredLink2() {
  return (
    <div className="w-full flex justify-center my-4 px-3">
      <a
        href="https://www.profitablecpmratenetwork.com/zv1jwexvh?key=b63ca26028ea852b9aeb870a0d7a2a28"
        target="_blank"
        rel="nofollow sponsored noopener"
        className="text-xs sm:text-sm text-muted-foreground hover:text-primary underline underline-offset-4"
      >
        Sponsored: Explore exclusive deals and promotions
      </a>
    </div>
  );
}
